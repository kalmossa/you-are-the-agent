"""The only file that talks to the model. All the others use it."""
import json
import os
import urllib.request

URL = os.environ.get("LLM_URL", "http://127.0.0.1:11434")
MODEL = os.environ.get("MODEL", "qwen3.5:9b")


def chat(messages, tools=None, schema=None, temperature=0):
    """Sends the whole conversation, returns the message of the model."""
    body = {
        "model": MODEL,
        "messages": messages,
        "stream": False,
        "think": False,
        "options": {"temperature": temperature, "num_ctx": 8192},
    }
    if tools:
        body["tools"] = tools
    if schema:
        body["format"] = schema
    request = urllib.request.Request(
        f"{URL}/api/chat", json.dumps(body).encode(), {"Content-Type": "application/json"}
    )
    with urllib.request.urlopen(request, timeout=120) as response:
        answer = json.load(response)
    # What it cost, counted by the server. ~ Ce que ça a coûté, compté par le serveur.
    chat.tokens = (answer.get("prompt_eval_count", 0), answer["eval_count"])
    return answer["message"]
