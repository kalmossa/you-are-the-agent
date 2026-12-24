import asyncio
from contextlib import asynccontextmanager
from uuid import uuid4

from fastapi import Depends, FastAPI, Header, HTTPException
from fastapi.sse import EventSourceResponse, ServerSentEvent
from pydantic import BaseModel, Field

# In production: a database and a real queue. ~ En production : une base et une vraie file.
tasks, known, queue = {}, {}, asyncio.Queue()


async def agent(text):
    """Put your agent here. It only has to give its steps one by one. ~ Mets ton agent ici. Il doit seulement donner ses étapes une par une."""
    for step in ("reads the guide", "checks the price", "writes the answer"):
        await asyncio.sleep(0.3)
        yield step


async def worker():
    while True:
        task = tasks[await queue.get()]
        try:
            async with asyncio.timeout(60):
                async for step in agent(task["text"]):
                    task["steps"].append(step)
            task["state"] = "done"
        except Exception as problem:  # one bad task must not stop the worker ~ une tâche ratée ne doit pas arrêter le worker
            task.update(state="failed", error=type(problem).__name__)


@asynccontextmanager
async def lifespan(app):
    workers = [asyncio.create_task(worker()) for _ in range(4)]
    yield
    for one in workers:
        one.cancel()


app = FastAPI(lifespan=lifespan)


class Ask(BaseModel):
    text: str = Field(min_length=1, max_length=4000)


@app.post("/tasks", status_code=202)
async def start(ask: Ask, idempotency_key: str = Header()):
    if idempotency_key not in known:
        known[idempotency_key] = number = uuid4().hex
        tasks[number] = {"text": ask.text, "state": "working", "steps": []}
        await queue.put(number)
    return {"id": known[idempotency_key]}


async def find(number: str):
    if number not in tasks:
        raise HTTPException(404)
    return tasks[number]


@app.get("/tasks/{number}/events", response_class=EventSourceResponse)
async def follow(task: dict = Depends(find)):  # checked before the first byte leaves ~ vérifié avant que le premier octet parte
    seen = 0
    while task["state"] == "working" or seen < len(task["steps"]):
        for step in task["steps"][seen:]:
            seen += 1
            yield ServerSentEvent(event="step", data=step, id=str(seen))
        await asyncio.sleep(0.1)
    yield ServerSentEvent(event=task["state"], data=task.get("error", "ok"))
