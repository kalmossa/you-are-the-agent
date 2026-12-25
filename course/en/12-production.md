# traces
title: Seeing what the agent did
short: One line per call, per tool, per decision. Without traces, you guess. With them, you read.

A guest complains: "Your assistant told me the dog wasn't allowed." It was on Tuesday, around noon. If you logged nothing, all you can do is apologise. With a trace, you find the exchange, you see that the agent read the page of *another* flat, and you repair it in ten minutes.

## Traces and spans

A **trace** tells the story of one request, from start to finish. It's made of **spans**: a step, with its start, its duration, its details. Spans fit inside each other.

@code trace.py

```out
{"name": "chat qwen3.5:9b", "ms": 50, "attributes": {"gen_ai.usage.input_tokens": 812, …}}
{"name": "execute_tool get_booking", "ms": 20, …}
{"name": "invoke_agent flat", "ms": 70, …}
```

In each span, keep: the exact model, the version of the prompt, the tokens (including those from the cache), the reason it stopped, the arguments and results of tools, the error if there is one, and a conversation number. Mask [[private-data|personal data]] before you write.

Being able to answer "what happened?" without running the program again is called **observability**.

## Shared names

**OpenTelemetry** is the standard for traces of every kind of software. It has a part for AI: `gen_ai.request.model`, `gen_ai.usage.input_tokens`, `gen_ai.tool.name`… These names still move a little, but if you follow them, you can change tools without rewriting everything.

## The tools

| Name | In short |
|---|---|
| **LangSmith** | Traces, tests and annotations, closely linked to LangGraph |
| **Langfuse** | Open source, run it yourself or hosted |
| **Arize Phoenix** | Open source, built on OpenTelemetry, handy locally |
| **DeepEval** | Evaluations written like pytest tests |
| **Grafana, Datadog** | What your company probably already has |

## What to watch

- **Quality**: requests solved, handovers to a person, the judge's mark on a sample.
- **Cost**: per request *solved*, not per call.
- **Speed**: the usual case (p50) and the slowest 5% (p95).
- **Health**: tool errors, loops stopped by the limit, steps per request.

A figure matters by its **change**. Raise an alert on what moves suddenly: three times more steps since this morning is often an API that changed its answers.

!trap "No errors" doesn't mean "all is well". An agent that politely makes up an answer returns a lovely code 200. Mark a sample of *real* answers every day.

## Reading a trace in three minutes
Don't read from beginning to end. First the **request** and the **last answer**: what's wrong? Then go back up and look for **the first thing that is false**. Everything after it is only a consequence.

At that place, a single question: did it have what it needed to do well? If not, the problem comes earlier: search, tool, context. If it did, it's the instruction or the model.

Finally, look at the shape. A step far longer than the others. A series of identical calls. A huge result. A gap of forty seconds. You quickly learn to see them at a glance.

!try You have 100,000 traces a day. Which ones do you keep?

!answer All those with an error, a bad review, a handover to a person, an unusual cost or duration. Plus a small sample **at random**, 1% for example: without it, you'd only see the problems you already know how to look for. The decision is made at the end of the request, when you know how it finished. And everything is erased after a written delay.

@links
- [OpenTelemetry for generative AI](https://github.com/open-telemetry/semantic-conventions-genai)
- [Langfuse](https://langfuse.com/docs), [Phoenix](https://arize.com/docs/phoenix), [LangSmith](https://docs.langchain.com/langsmith/home), [DeepEval](https://deepeval.com)
- [Observability primer, OpenTelemetry](https://opentelemetry.io/docs/concepts/observability-primer/): traces, metrics and logs, explained simply.

? What's the difference between a trace and a span?
+ The trace tells the whole request, the span a single step | Spans fit together to make up the trace.
- The trace is only for errors | You also keep what succeeded, to compare.
- None | One contains the others.

? Zero errors on the dashboard this morning. Are you reassured?
- Yes, the agent works | It answers. Nothing says it's right.
+ Not yet: I also look at the quality of a sample | A made-up answer raises no error.
- No, there should always be errors | Not necessarily.

? Which cost should you follow?
- The cost per token | That's the provider's price, not your service's.
- The cost per call | Ten cheap calls that fail are expensive.
+ The cost per request solved | It counts failures and retries too.

# cost
title: What it costs
short: The agent reads everything again at each step. So the price climbs much faster than the number of steps. The cache and limits change everything.

A demo costs 2 cents. You multiply by a thousand customers, and announce €20. The bill arrives: €340. What happened? Some requests took forty steps, and at each step, the agent **read everything again**.

@code cost.py

```out
 1 steps: 0.004   with a cache: 0.004
10 steps: 0.073   with a cache: 0.026
20 steps: 0.227   with a cache: 0.057
40 steps: 0.774   with a cache: 0.144
```

From 10 to 40 steps, the work is multiplied by 4, the price by 10. With a cache, by 5.5. The prices in the example are round figures: put in those of your model.

## What to act on, from most to least worthwhile

1. **Fewer steps.** A better tool, a clearer result, independent calls run together.
2. **The [[prompt-caching|cache]].** A stable beginning, nothing that changes in the middle.
3. **Short results.** A tool that returns 20,000 tokens is paid for at each following step.
4. **The right model at the right step.** A small one to sort, a large one to decide.
5. **Batch processing**, when it isn't urgent: often half the price.
6. **Short answers.** Tokens written cost more than tokens read.

After each change, run your evaluations again. Halving the price while failing twice as often isn't a saving.

## Setting ceilings

- **Per request**: steps, tokens and euros.
- **Per person and per day**, against abuse.
- **Per day, in total**, with an alert at half.

The ceiling must be in *your* code. An alert from the provider that arrives the next day will only tell you how much you lost.

## Is it worth it?

Compare with what it replaces. An answer at 8 cents that saves Yasmine five minutes is a very good deal. The same answer on a free site with a million visitors isn't. **The economics of the product** are part of the job.

!job Know how to do this calculation in your head, out loud: "5,000 requests a day, 6 steps, 5,000 tokens read per step on average, so 150 million tokens a day…" You'll be asked for it in design interviews.

## The sum on the back of an envelope
Before you build, estimate. 2,000 conversations a day, 6 steps each, 5,000 tokens read per step, 300 written. Example prices: €1 per million read, €5 per million written.

- read: 2,000 × 6 × 5,000 = 60 million, so €60;
- written: 2,000 × 6 × 300 = 3.6 million, so €18;
- **€78 a day**, about €2,300 a month.

This sum takes three minutes and changes projects. It also shows where to act: reading makes up three quarters. A cache that divides by ten 4,000 of the 5,000 tokens read brings those €60 down to 17.

!try In this example, your boss suggests forcing answers to be half as long. How much is saved?

!answer €9 a day out of 78, or 12%, at the risk of less useful answers. Going from 6 to 5 steps saves €13, and speeds everything up. Caching saves €43. Always calculate before you choose: the most obvious idea is rarely the most profitable. And count per **successful** request: a customer who has to come back costs twice.

@links
- [Prompt caching, Claude docs](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)
- [LiteLLM, budgets](https://docs.litellm.ai/docs/proxy/users)
- [The models of OpenRouter](https://openrouter.ai/models): the prices of hundreds of models in one place.

? Why do 40 steps cost far more than four times 10 steps?
- The provider raises its prices | They don't change along the way.
+ At each step, the agent reads the whole conversation again, and it keeps growing | So the total climbs much faster than the number of steps.
- The last steps are harder | The price doesn't depend on difficulty.

? Where do you put the spending ceiling?
+ In my program, checked before each call | It cuts off at once.
- In the prompt: "don't spend too much" | The model doesn't see the bill.
- In an alert by mail | You'll read it afterwards.

? You move to a model that's half the price. What do you look at?
- The bill for the month | Half of the story is missing.
- Nothing, it's bound to be a gain | It may need twice as many steps.
+ The cost per request solved, and the quality | It's the only figure that says whether you gained.

# latency
title: Waiting time
short: A person is waiting. Find where the time goes, take fewer steps, run things in parallel, and show what's happening.

Nora asks whether her dog is allowed. Twelve seconds of silence. She has already closed the page. The agent was right, but too late.

## Where does the time go?

```flow
person: The question
model: Call 1 -- 1.8 s
tool: Search -- 0.4 s
model: Call 2 -- 2.1 s
tool: Calendar -- 3.0 s, well well!
model: Call 3 -- 2.4 s
```

Look at your [[traces|traces]] before you optimise. Here, everyone would have blamed the model, and the calendar takes three seconds all by itself.

Two figures for a call: the **time to first token** (*TTFT*), which depends on what the model reads, and the **writing speed**, which depends on what it writes.

## Really going faster

1. **One step fewer.** Nothing beats a call you don't make.
2. **Tools in parallel**, when one doesn't need the other.
3. **Less to write**: a short answer arrives sooner.
4. **A cached beginning**: less text to read again.
5. **A smaller model** for the easy steps.
6. **Less thinking** when the question is simple.

## Looking faster

- **Show it as it comes**: the first word in half a second changes everything.
- **Say what's happening**: "I'm looking at the calendar…" beats a spinning wheel.
- **Don't make people wait**: if it's long, "I'm on it, I'll write to you in ten minutes", and a [[long-tasks|background job]].

## The slow ones count

The average lies. With a median of 3 seconds and a p95 of 25 seconds, one person in twenty waits for ages, and that's the one who writes the review. Set a maximum time for each call and each tool, and plan what to answer when it's exceeded.

!trap An automatic retry doubles the wait. With three tries of 30 seconds, your real limit is 90 seconds. Give a time limit to the **whole request**, not only to each call.

## A budget of seconds
Decide on the total time, then share it out like money:

| Step | Budget |
|---|---|
| Network and queue | 0.3 s |
| Search | 0.4 s |
| First word of the model | 0.8 s |
| Rest of the answer | 3 s |

Each step now has an owner and a limit. When the total slips, you know which one overflowed, instead of arguing.

Measure two things for the model: the time before the **first** word, which mostly depends on what you make it read, and the speed of the next ones, which depends on the length of the answer. The remedies are different: shorten the input or cache on one side, write less on the other.

!try The agent takes 12 seconds: 4 steps of 3 seconds, one after the other. Suggest three ideas, with what they gain.

!answer Two of the four steps are independent reads: in parallel, you gain 3 s. The first step always chooses the same tool: do it directly in code, 3 s less. That leaves 6 s, with the text shown as it comes: the person starts reading by the fourth second. Changing models wasn't even necessary.

@links
- [Reducing latency, Claude docs](https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-latency)
- [Latency optimisation, OpenAI docs](https://developers.openai.com/api/docs/guides/latency-optimization)
- [Server-sent events, MDN](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events): to show the first words without waiting for the end.

? The agent is slow. What do you do first?
- I take a faster model | What if it was the calendar?
+ I look in the traces to see where the time goes | You optimise what is slow, not what you suspect.
- I add a waiting message | Useful, but later.

? What's the point of showing the answer word by word?
- Finishing sooner | The last word arrives at the same moment.
- Spending less | The price is the same.
+ A shorter wait before the first word | The person can see that it's moving.

? Median at 3 seconds, p95 at 25 seconds. What does that mean?
+ One request in twenty takes at least 25 seconds | The median hides the worst cases: go and read those traces.
- The service is fast | For half of the people, yes.
- The average is 14 seconds | You can't work it out from these two figures.

# routing-and-gateways
title: The right model, through the right door
short: Send simple questions to a small model, keep a plan B, and make every call go through a single place.

"Hello" doesn't need the most expensive model in the world. And the day your provider goes down, you don't want to edit forty files. Two ideas settle this: routing and the gateway.

## Routing

- **By task**: sort with a small model, write with a medium one, decide with a large one. It's the simplest and most reliable, because your code chooses.
- **By difficulty**: a small classifier reads the question and chooses. It's wrong sometimes, so measure it.
- **As a cascade**: you try the cheapest, **check** the answer, and move up a notch if it doesn't pass.

@code fallback.py

```out
('Until 1 pm.', ['small: refused by the check', 'large: no answer', 'other provider: ok'])
```

The small one answered "maybe": refused. The large one was down. The other provider saved the day. And if they all fail, the function answers honestly.

A cascade is only worth its check. With no way to judge the answer, you keep the bad answers of the cheapest model.

## The gateway

A **gateway** (*LLM gateway*, *AI gateway*) is a single door between your programs and all the models.

| What it brings | Why |
|---|---|
| A single way to call | You change models in a setting |
| The keys in a single place | No key in the applications |
| Budgets per team | You know who spends what |
| Retries and fallbacks | A failure goes unnoticed |
| The traces | Everything goes through it, so everything is logged |

- **LiteLLM**: open source, to install at home. A Python library or a server.
- **OpenRouter**: an online service, one account for hundreds of models. Very handy for comparing.
- The big clouds and companies such as Cloudflare or Kong have their own.

!trap A fallback model isn't a twin. A prompt tuned for one can fail with the other, and the cache starts from zero. Run your evaluations on the fallback **before** you need it.

And note this: the gateway sees everything go by, keys and data included. Choose it and protect it like a bank.

## Tuning the router
A router can be wrong in two directions. An easy question sent to the large model costs a few cents. A **hard** question sent to the small one gives a bad answer. The two mistakes don't have the same price: when in doubt, go up.

To tune it, take 200 real requests and give **all** of them to both models. You then know which ones the small one gets right. Compare three lines: all to the small one, all to the large one, with routing. If routing isn't clearly better than one of the other two, remove it: that's one part less to look after.

Another method: the **cascade**. The small one answers, a check verifies, and you only go up if it fails. Very good when the check is reliable, such as a test or a schema.

!try The small model gets 80% of requests right for 1 cent. The large one, 97% for 10 cents. How much does the cascade cost, with a perfect check?

!answer Everyone pays 1 cent, and 20% pay 10 more: 1 + 0.2 × 10 = **3 cents** on average, three times less than the large one. The success rate comes close to the large model's. The hidden price: those 20% wait for two answers. And a check that lets half of the mistakes through would ruin the whole point.

@links
- [LiteLLM](https://docs.litellm.ai), [OpenRouter](https://openrouter.ai/docs)
- [FrugalGPT](https://arxiv.org/abs/2305.05176): the paper that launched the idea of cascades.

? A small model first, a big one if needed: when does this cascade work?
+ When you can check the small model's answer | Otherwise its mistakes go through unseen.
- Always, since the small one is cheaper | Not if it often fails: you pay for two calls.
- When both models come from the same provider | That isn't the question.

? What is a gateway between your code and the models for?
- Making the model smarter | It stays the same.
+ Sending every call through a place that handles keys, budgets and fallbacks | You change a setting instead of forty files.
- Avoiding paying the providers | Sadly, no.

? Your fallback model has never been tested. What's the risk?
- None, it's just as good | Perhaps, but not with your prompt.
- It will be too expensive | Possible, but that isn't the worst.
+ On the day of the failure, you replace silence with mistakes | Test it beforehand, with the same cases.

# agent-api
title: Putting your agent behind an API
short: The website, the app and the phone will all talk to your agent through a web address. Here is a small API that stands up, and the traps you find in it.

Your agent works in a terminal. The website team asks: "How do we call it?" You need an **API**: an address, a shape for the request, a shape for the answer. You may already know how to make one. With an agent, three things change: it's **long**, it **costs**, and it **tells you** what happens on the way.

## Answer now, work later

```flow
person: POST /tasks -- the request
code: 202 -- “noted, here is the number”
data: The queue
model: A worker -- runs the agent
person: GET /tasks/number/events -- the steps, live
```

Code **202** means "accepted, not done yet". If the browser closes, the work goes on, and you find the steps later with the number.

@code agent_api.py | async def worker | @asynccontextmanager

@code agent_api.py | class Ask

```out
event: step
data: "reads the guide"

event: step
data: "checks the price"

event: done
data: "ok"
```

It fits in sixty lines with **FastAPI**, the Python framework named most often in this job. Four details are there on purpose:

- `max_length=4000`: nobody sends you a novel at your expense;
- `timeout(60)`: a request doesn't hold a worker all night;
- `idempotency-key`: the same request sent twice gives the same number;
- four workers, so four agents at once, not four hundred.

In production, the list and the queue leave the program's memory: a database for the state, and Redis, SQS or Pub/Sub for the queue.

## Three ways to tell the story

| Way | When |
|---|---|
| **SSE** (*server-sent events*) | Showing text as it comes. Simple, one direction |
| **WebSocket** | Both sides talk at once: voice, working together |
| **Webhook** | Telling another program when it's done |

For a webhook, sign your messages, and accept that they may arrive twice or out of order.

## Waiting without blocking

An agent spends its time waiting. In Python, `async` lets one program wait for a hundred answers at once. On one condition: never slip in a call that blocks, such as `requests.get` or a heavy sum. It freezes *everyone*, and nothing tells you, except the complaints.

!trap While writing this page, we asked for a number that doesn't exist. The API answered 200, then stopped dead. Once the first byte has left, it's too late to say 404. Check everything **before** you open the stream: that's what `Depends(find)` does.

## Thinking about disconnection
The phone goes into a tunnel in the middle of the answer. What happens? Three common bad answers: everything is lost; everything starts again and the action is done twice; the agent carries on for nobody and no one sees the result.

The right one: the work belongs to the **server**, not to the connection. Each event has a number and is written to the database. When the phone comes back, it says "I was at 41", and receives the rest. The SSE protocol plans for exactly that, with the `Last-Event-ID` header.

The same goes for the "stop" button: it's a real request sent to the server, not just a closed window. The agent looks at it between two steps and stops cleanly.

!try The user double-clicks on "Send". How do you avoid two agents?

!answer Disabling the button helps, but isn't enough: the network can repeat a request too. The browser creates a unique identifier **before** sending, and adds it to the request. The server has a uniqueness constraint on it: the second request receives the number of the job already started, instead of creating another. Both clicks then follow the same agent.

@links
- [FastAPI](https://fastapi.tiangolo.com): its tutorial is excellent.
- [SSE streams in FastAPI](https://fastapi.tiangolo.com/tutorial/server-sent-events/)
- [asyncio](https://docs.python.org/3/library/asyncio.html): waiting, in Python.
- [Standard Webhooks](https://www.standardwebhooks.com): signing and checking a webhook.

? A request takes three minutes. What does your API answer right away?
- Nothing, it keeps the connection open | The browser or a relay will cut it.
- 200, with an empty answer | People would think it's done.
+ 202, with a number to follow | The work goes on, even if the page closes.

? An `async` function contains a ten-second `requests.get`. What happens?
+ The whole program waits, for everyone | It takes an asynchronous call, or another thread.
- Nothing, `async` handles it | `async` only helps if the call knows how to give way.
- Only this request waits | That's what we were hoping for.

? Why ask the client for an idempotency key?
- To know who they are | That's the job of the login.
+ So that sending twice doesn't start two agents | Lost network, double click: it happens every day.
- To encrypt the request | That's the job of HTTPS.

# deployment
title: Going live
short: A simple function, a server, a queue or a ready-made service: the choice depends mostly on how long a request lasts.

On your computer, everything works. Online, the function stops after thirty seconds, two messages arrive at once, and the noon restart cuts a conversation in half. Deploying an agent is mostly about handling **duration** and **state**.

## Four shapes

| Shape | Good for | Watch out for |
|---|---|---|
| A *serverless* function | Short answers, irregular traffic | A maximum duration |
| A web server | A conversation shown as it's written | Long connections |
| A queue and *workers* | Jobs of several minutes | Telling people when it's done |
| A managed agent platform | Going fast: state, sandbox, traces included | The price and the dependence |

When in doubt: a web server for talking, a queue for working. The code for both is in [[agent-api|the lesson before this one]].

```flow
person: A request
code: The server -- answers "got it"
data: The queue
model: A worker -- runs the agent, logs each step
person: A message when it's done
```

## Nothing in the server's memory

The state of the conversation lives in a **database**, not in a variable. That way, any copy of the server can carry on, and a restart loses nothing. It's the same idea as [[resume-and-replay|starting again after a crash]].

And if Nora sends two messages one after the other? Decide: make the second one wait, add it to the current turn, or start again. But never let two agents answer at the same time in the same conversation.

## The list before you open

- A time limit and a spending ceiling per request.
- A limit per person.
- The keys in a secrets manager, not in the code.
- Traces, an alert, and someone who receives it.
- Evaluations run before each release.
- A decent answer when the model is down.
- **A stop button**, tested.
- A simple way to reach a person.

## A model at home?

[[run-an-open-model|Running an open model]] on your own machines, with vLLM for example, makes sense for data that mustn't leave or a very large, steady volume. Otherwise, an API almost always works out cheaper, once you count the graphics cards that sit waiting and the team's time.

!job Know how to tell the story of a deployment from start to finish, even a small one: the address, the traffic, the price per day, the last failure and what you changed afterwards. It's what separates "I followed a tutorial" from "I ran it".

## Dying cleanly
A server is restarted all the time: update, breakdown, savings. If an agent is working at that moment, its step is lost.

The system warns first, with a signal, and leaves some time, often 30 seconds. Your program then has to: take no new work, finish the current step or give it back to the queue, write down where it is, then switch off. It's called a **graceful shutdown**.

Add two addresses for checks. "Am I alive?" is used to restart a stuck program. "Am I ready?" is used not to send it customers while it's loading. Don't put the model provider in the first: if it goes down, all your servers would restart in a loop, for nothing.

!try You update while an agent has been waiting two days for a person's approval. What becomes of it?

!answer Nothing should be running while it waits: its state is in the database, with the version of the program that created it. When the answer arrives, a new server takes over. The trap is the **format**: if the new version reads the state differently, the old one can't be read. Keep reading the old form for a while, and test resuming from one version to the next.

@links
- [12-Factor Agents](https://github.com/humanlayer/12-factor-agents): principles for reliable agents in production.
- [vLLM](https://docs.vllm.ai): serving an open model.
- [Managed Agents, at Claude](https://platform.claude.com/docs/en/managed-agents/overview): one example of a managed platform.

? A request takes eight minutes. Which shape do you choose?
- An ordinary serverless function | It will often be cut off before the end.
+ A queue and a worker | The person is told when it's ready.
- A page that loads for eight minutes | Nobody will wait.

? Where does the state of a conversation live?
+ In a database | The server can restart, or be copied ten times.
- In a variable of the server | It vanishes at the first restart.
- In the model | It keeps nothing.

? When should you host an open model yourself?
- Always, it's free | The graphics cards and the team's time aren't.
- Never | There are real reasons to do it.
+ When the data can't leave, or the volume is huge and steady | In other cases, an API is often cheaper.

# containers-and-ci
title: Containers and CI/CD
short: A box that runs the same everywhere, and a chain that checks everything before it ships. Two ads out of three ask for it, and you can learn it in a weekend.

"It works on my machine." On Karim's, Python is 3.14. On the server, 3.11. The agent starts, then crashes at the first tool. A container solves that problem for good. CI/CD solves the next one: someone shipped without running the tests.

## The box: Docker

An **image** holds your program and everything it needs. A **container** is an image that is running. The recipe is called a `Dockerfile`:

```text
FROM python:3.14-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
USER 1000
CMD ["uvicorn", "agent_api:app", "--host", "0.0.0.0", "--port", "8000"]
```

Two lines to notice. `requirements.txt` is copied *before* the code, so that not everything is installed again when one line changes. And `USER 1000`: the program isn't the administrator of its box. No key in the image, ever: you give them when it starts.

## Many boxes: Kubernetes

With one or two machines, you don't need it. With fifty containers, someone has to restart them when they fall, add some at noon and update them without a break. That's what **Kubernetes** does. Five words are enough to follow a conversation:

| Word | What it is |
|---|---|
| **Pod** | One or a few containers that live together |
| **Deployment** | "I always want four pods of this version" |
| **Service** | A fixed address in front of pods that change |
| **Secret** | The keys, given to the pod when it starts |
| **Probe** | The question "are you ready?", asked every few seconds |

One thing is special for an agent: an update stops the old pods after thirty seconds by default. An eight-minute task gets cut off. Make that delay longer, or make the agent able to [[resume-and-replay|pick up where it stopped]].

## The chain: CI/CD

**CI** checks every change. **CD** ships what passed. For an agent, you add a step the others don't have:

```yaml
name: checks
on: pull_request
jobs:
  checks:
    runs-on: ubuntu-latest
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-python@v7
        with:
          python-version: "3.14"
      - run: pip install -r requirements.txt
      - run: pytest                       # the tools, without a model
      - run: python evals.py --min 0.85   # the behaviour, with the real model
        env:
          API_KEY: ${{ secrets.API_KEY }}
```

Twenty quick cases at each change, the full set at night. And since the model varies, don't block for one failed case: block if the rate *really* drops, or if a **serious** case fails even once.

## Infrastructure in a file

Servers, database, permissions: if you create them with a mouse, nobody can make them again. With **Terraform**, they are described in files and reviewed like code. You don't have to be an expert: know how to read a file, run `plan` before `apply`, and understand what is about to be destroyed.

!trap A pull request from a stranger can contain a test that prints your keys. GitHub doesn't give secrets to outside copies of a repository, unless you force it to. Don't.

## A small, repeatable image
Your first image will weigh 1.5 GB and take five minutes at each change. Three ideas are enough:

- **the order of the lines**: first copy the list of libraries, install, then copy your code. Docker keeps the steps that haven't changed, so a change of code reinstalls nothing;
- **two stages**: one to build, one to run, which only keeps the result;
- **a `.dockerignore`**: without it, your `.env` files and your Git history go into the image.

And don't run the program as `root`: one line, `USER app`, is enough.

Keep the same object from the test to production. You don't build again for production, you **promote** the image that was tested.

!try The evaluations take 40 minutes and cost €6. Should they run at each commit?

!answer No, in stages. At each commit: the tests without a model, under two minutes, free. On each pull request that touches a prompt, a tool or the model: twenty important cases. Every night and before a release: everything. A check that is too slow always ends up being bypassed, so keep the first stage very fast.

@links
- [Docker, getting started](https://docs.docker.com/get-started/): an afternoon is enough.
- [Kubernetes basics](https://kubernetes.io/docs/tutorials/kubernetes-basics/): with a small cluster at home.
- [GitHub Actions](https://docs.github.com/en/actions): the most common CI, free for a public repository.
- [Terraform](https://developer.hashicorp.com/terraform/intro): describing your infrastructure.

? Why copy `requirements.txt` before the rest of the code?
- Python requires it | It doesn't look at the order of the Dockerfile.
- It's safer | It has nothing to do with security.
+ So that libraries aren't installed again at each change of code | Docker reuses the steps that haven't moved.

? In CI, one evaluation case out of sixty fails. Do you block?
+ It depends: yes if it's serious, otherwise see whether the rate drops | The model varies, and not everything matters equally.
- Always | You'd block every other release, for nothing.
- Never | Then what is the step for?

? Your team has one API and ten users. Kubernetes?
- Yes, all the ads mention it | That's no reason to run one.
+ No, a container on a managed service is enough | You'll get there when there are many boxes to watch.
- Yes, otherwise it isn't production | Many real products do without it.

# cloud-platforms
title: AWS, Azure, Google: the agent platforms
short: Three big clouds offer the same thing under different names: models, a place to run the agent, a memory, an identity, traces.

Fifteen ads out of eighteen ask for a cloud. Rarely all three: the one the company uses. So you don't choose much. But if you understand **the bricks**, you move from one to the other by changing words.

## The same box, three labels

| The brick | AWS | Azure | Google Cloud |
|---|---|---|---|
| Models from several makers | Bedrock | Foundry | Gemini platform (was Vertex AI) |
| Running the agent | AgentCore Runtime | Hosted agents | Agent Runtime |
| Tools and MCP | AgentCore Gateway | Toolbox | Agent Gateway |
| Memory | AgentCore Memory | Session state, memory | Memory Bank |
| The agent's identity | AgentCore Identity | Entra Agent ID | Agent Identity |
| Their own framework | Strands | Agent Framework | ADK |

All three also accept LangGraph and your own code. The names change often: remember the left column.

## Why a company goes this way

- **The contract is already signed.** Purchasing, security and the lawyers have approved this supplier. A new one takes six months.
- **Data stays in the chosen region**, on a private network.
- **Permissions already exist**: the agent gets an identity in the same directory as the employees.
- **One bill.**

The price: some models or features arrive there later than at their maker's, and the more of their own bricks you use, the harder it is to leave.

## Managed, or do it yourself?

```flow
model: Managed -- you describe the agent, the platform runs the loop
code: Hosted -- your loop, your framework, their servers
tool: Yours -- a container, a database, a queue
```

Go up to ship fast, down to control everything. A good middle way: your loop and your tools in **an ordinary container**, and the platform for the tedious parts, such as identity, isolation and traces. The day you leave, your agent comes with you.

## Learning without going broke

All three offer credits or a free tier to begin with, but often ask for a bank card. Before you start anything:

1. **A budget alert** at five euros. First.
2. A separate project, which you can delete in one go.
3. Never an administrator key in your code.
4. Switch off in the evening what you switched on in the morning.

And if you'd rather not give a card: this whole course runs on your computer, and Docker at home already shows the main ideas.

!job "Do you know Azure?" "I've deployed on AWS: a container, a queue, an identity with few permissions, traces. On Azure, I'd look for the same bricks." That's an engineer's answer. A certificate can help you through the first sorting, above all at consulting firms. It doesn't replace a project.

## Reading a price page
The price of the model is shown in large type. The bill often comes from elsewhere:

- what runs **even with no customers**: a vector database, a reserved machine;
- the **logs**: keeping every complete trace sometimes costs more than the calls;
- data that **leaves** the cloud, or changes region;
- forgotten test environments.

On the first day, do three things: a budget alert, a label per project on each resource, and an end date for anything temporary. Careful, with many providers an alert **warns** but cuts nothing.

!try Your demo only gets ten visits a day. You have a server switched on all the time and a managed vector database. What do you change?

!answer A service that goes down to zero when nobody comes, accepting a few seconds to wake up. And a small PostgreSQL database, or even a file, instead of the vector database: with a few thousand pieces, exact search is enough. The bill goes from tens of euros to almost nothing. Keep the large architecture for the day you have a crowd, and explain this choice in your README.

@links
- [Bedrock AgentCore](https://docs.aws.amazon.com/bedrock-agentcore/latest/devguide/what-is-bedrock-agentcore.html): at AWS.
- [Foundry Agent Service](https://learn.microsoft.com/en-us/azure/foundry/agents/overview): at Microsoft.
- [The Gemini platform](https://docs.cloud.google.com/gemini/platform/overview): at Google.
- [Cloudflare Agents](https://developers.cloudflare.com/agents/) and [Modal](https://modal.com/docs): two lighter ways.

? An ad asks for Azure, you know AWS. What do you say?
- That you know Azure | Two questions are enough to check.
+ You describe the bricks you've used, and their equivalent | The words change, the set-up stays.
- That it's not for you | The basics travel very well.

? How do you keep the option of changing cloud?
- Use all three at once | Three times the work, every day.
+ Keep your loop and your tools in an ordinary container | Only the bricks around them change.
- Write everything with their own framework | That's exactly what holds you back.

? What do you do first on a new cloud account?
+ A budget alert | A forgotten machine runs at weekends too.
- The largest model available | Start small, and measure.
- An administrator key, to go fast | That's the leak that costs the most.

# versions-and-releases
title: Changing without breaking
short: A prompt is code: a version, a test, a gradual release, and a way to go back.

Friday, 5 pm. Someone "just improves one sentence" of the prompt, directly online. On Saturday, the agent answers everybody in English, even in Lyon. What was the sentence before? Nobody wrote it down.

## What has a version

The version of an agent isn't only its code. It's **everything that changes its behaviour**:

- the prompt and the examples;
- the model, with its dated name when there is one;
- the descriptions of the tools;
- the settings: thinking, limits, temperature;
- the documents and the skills.

Give the whole lot a single number, and write it in each trace. "It's been worse since yesterday" then becomes "since version 41".

## Where to keep prompts?

- **In Git, next to the code**: reviewed, tested, easy to undo. The right choice by default.
- **In a prompt registry** (Langfuse, LangSmith…): useful when people who don't code must change them. Then keep the same checks: a version, a test, an approval.

## The release

```flow
code: The evaluations -- better, or at least the same
code: In the shadow -- the new version runs without answering
person: 5% of people -- you compare
person: Everyone -- and you keep the old one at hand
```

In the shadow (*shadow mode*), the new version receives the real questions but its answers only go to the traces. Its tools must change **nothing**: simulate them.

For the 5%, the same person must always get the same version. Otherwise they'll see the agent change character from one day to the next. A small calculation is enough, with nothing to write down. Here, with ten thousand people:

@code rollout.py | def version | if __name__

```out
on the new version at 5%: 482
still on it at 25%: True
wait
give it to more people
go back
```

Three words you'll hear:

- **Canary**: the small group that tries first.
- **Feature flag**: the switch that chooses the version, without deploying again.
- **A/B test**: both versions are acceptable, and you're looking for the better one. For a small difference, it often takes thousands of people.

Going back should take a minute and a single action. Try it on a quiet day.

## When the model changes

Providers retire old models, on a given date. Subscribe to the announcements. A newer model isn't necessarily better *with your prompt*, which probably holds crutches for the old one. Run your evaluations again, remove the crutches, start again. With a good test set, it's a day. Without one, it's a month of worry.

!trap Conversations in progress. If you change the tools while a guest is chatting, the history talks about tools that no longer exist. Let old conversations finish with the old version.

## How many people for a trial?
Giving the new version to 5% of people is careful, provided you know **what you expect**. Write it beforehand: "I stop if handovers to a person go over 12%, or if the cost doubles".

Then count. If 100 people a day try it and the problem affects one in a hundred, you'll see one a day: one morning proves nothing. For major damage, a few hours are enough; for a small drop in quality, it takes days.

Keep each person in the **same** version. A customer who changes version in the middle of a conversation sees an agent that contradicts itself.

!try The new version gets better marks, but people ask more questions afterwards. Good news or bad?

!answer You can't tell without reading. Perhaps they trust it and ask for more: very good. Perhaps the answer is pleasant but incomplete, and they have to insist: bad. Read thirty conversations on each side. And before the trial, choose a measure close to the real aim: "problem solved without coming back within 24 hours".

@links
- [Managing prompts, Langfuse docs](https://langfuse.com/docs/prompt-management/overview)
- [Models soon to be retired, at Claude](https://platform.claude.com/docs/en/about-claude/model-deprecations)
- [OpenFeature](https://openfeature.dev/docs/reference/intro/): one common way to plug in feature flags, whatever the tool.

? What does the version of an agent hold?
- Its code | A changed prompt changes everything without touching the code.
+ Code, prompt, model, tools and settings | Everything that changes its behaviour.
- The name of the model | That's one part among others.

? What's the point of running the new version "in the shadow"?
- Saving money | You pay for both, in fact.
- Hiding it from competitors | That isn't the aim.
+ Seeing it face real questions, with no risk for customers | Its answers are logged, never sent.

? A new model comes out, ranked higher everywhere. What do you do?
+ I run my evaluations, and try to lighten the prompt | The old crutches may get in the way of the new one.
- I switch straight away | It may react badly to your current prompt.
- I never change what works | The old one will be retired one day, so be ready for it.

# incidents
title: When it breaks
short: A threshold decided with a cool head, an alert that wakes the right person, a stop button, and a report without a culprit.

Saturday, 9:10 pm. The booking agent confirms stays in a flat that is no longer for rent. No technical error, everything is green. You find out at 11 pm, from a family in front of a locked door. How many others? How do you stop it? Who calls them back?

## Deciding what is serious with a cool head

| Word | In plain words | Example |
|---|---|---|
| **SLI** | What you measure | The share of requests solved without help |
| **SLO** | What you aim for | 80% over the week |
| **SLA** | What you promise in a contract | "An answer within 24 hours, or your money back" |
| **Error budget** | What you accept to get wrong | The 20% that remain |

The error budget saves many arguments. Some left? You ship new things. Used up? You repair first.

But an average isn't enough for an agent. Add a short list of **nevers**: never another customer's data, never a refund without approval, never medical advice. A single case is an alert.

## Failures that only agents have

- **The provider slows down or goes down**: another model takes over, tested beforehand. That's the [[routing-and-gateways|job of the gateway]].
- **A tool changes its answers**: the agent gets no error, it understands something else.
- **The loop runs away**: the cost per hour climbs before anything else. It's often your best alert.
- **It answers nicely, and wrongly**: no machine sees it. You need a sample that people read, and a "that's not right" button for customers.

## During

```flow
code: Stop the damage -- cut the tool, or the agent, don't look for the cause
person: Tell people -- the team, then those affected
data: Keep the traces -- before they are erased
code: Go back -- yesterday's version worked
person: Repair -- call back, refund, then understand
```

The order matters. The temptation is to start by understanding, while the agent carries on.

Plan stops of several sizes: cut **one tool** (it still answers, it no longer books), cut **the actions**, cut **everything** and show a phone number. Write the procedure on one page, a *runbook*, and try it on a Tuesday morning.

## After

A **report** within the week: what happened, minute by minute, the effect on people, why nobody saw it sooner, and two or three actions with a name and a date. **No culprit.** "Karim forgot" teaches nothing. "Nothing checked that the flat was still for rent" can be repaired.

Then the most important part: the failure becomes a [[test-data|test case]].

!job "Tell me about an incident." They are looking for someone who has lived through one and talks about it calmly. No incident? Cause one: cut your model while your project is running, and write down what happens.

## The report, on an example
> **Summary.** On 3 March, from 2:05 pm to 3:20 pm, the agent gave 11 guests a wrong door code.
> **What happened.** An update of the guide mixed up two flats. The agent read the wrong one.
> **How we found out.** A guest called. No alert.
> **Why it was possible.** Nothing checks that the code matches the flat on the booking.
> **What we're changing.** 1. The code comes from the booking, no longer from the guide (Sam, 5 March). 2. An alert if a code is refused twice (Lina, 8 March). 3. This case joins the evaluations (done).

No culprit, but names on the **actions**. And the most useful question is "why didn't we see it ourselves?".

!try During the incident, you find the cause and you have a ten-line fix. Do you put it online at once?

!answer No, first stop the damage: go back to the previous version, or switch the feature off, and give the eleven guests the right code. A fix written under pressure often creates the second incident. Once people are out of trouble, you fix it calmly, with a test that fails before and passes after.

@links
- [Service level objectives, Google's SRE book](https://sre.google/sre-book/service-level-objectives/): free online.
- [The report without a culprit](https://sre.google/sre-book/postmortem-culture/): the same book.
- [Claude's status](https://status.claude.com) and [OpenAI's](https://status.openai.com): subscribe to those you use.

? The agent has been sending wrong codes for ten minutes. First move?
- Read the traces to find the cause | Meanwhile, it carries on.
- Correct the prompt live | One more change, untested, in the middle of a failure.
+ Cut the tool that sends the codes | You stop the damage, then you look.

? Which sentence belongs in a report?
- "Karim should have checked" | Karim will be more careful, and the failure will come back.
+ "No check compared the agent with the schedule" | It can be repaired, and it protects everyone.
- "It won't happen again" | A promise isn't an action.

? Which signal shows a runaway loop fastest?
+ The cost per hour | It climbs at once, without any error.
- The number of 500 errors | There may not be a single one.
- Customer reviews | They arrive hours later.
