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

@links
- [OpenTelemetry for generative AI](https://github.com/open-telemetry/semantic-conventions-genai)
- [Langfuse](https://langfuse.com/docs), [Phoenix](https://arize.com/docs/phoenix), [LangSmith](https://docs.langchain.com/langsmith/home), [DeepEval](https://deepeval.com)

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

Compare with what it replaces. An answer at 8 cents that saves Nadia five minutes is a very good deal. The same answer on a free site with a million visitors isn't. **The economics of the product** are part of the job.

!job Know how to do this calculation in your head, out loud: "5,000 requests a day, 6 steps, 5,000 tokens read per step on average, so 150 million tokens a day…" You'll be asked for it in design interviews.

@links
- [Prompt caching, Claude docs](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)
- [LiteLLM, budgets](https://docs.litellm.ai/docs/proxy/users)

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

@links
- [Reducing latency, Claude docs](https://platform.claude.com/docs/en/test-and-evaluate/strengthen-guardrails/reduce-latency)
- [Latency optimisation, OpenAI docs](https://developers.openai.com/api/docs/guides/latency-optimization)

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

Going back should take a minute and a single action. Try it on a quiet day.

## When the model changes

Providers retire old models, on a given date. Subscribe to the announcements. A newer model isn't necessarily better *with your prompt*, which probably holds crutches for the old one. Run your evaluations again, remove the crutches, start again. With a good test set, it's a day. Without one, it's a month of worry.

!trap Conversations in progress. If you change the tools while a guest is chatting, the history talks about tools that no longer exist. Let old conversations finish with the old version.

@links
- [Managing prompts, Langfuse docs](https://langfuse.com/docs/prompt-management/overview)
- [Models soon to be retired, at Claude](https://platform.claude.com/docs/en/about-claude/model-deprecations)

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

When in doubt: a web server for talking, a queue for working.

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

Running an open model on your own machines, with vLLM for example, makes sense for data that mustn't leave or a very large, steady volume. Otherwise, an API almost always works out cheaper, once you count the graphics cards that sit waiting and the team's time.

!job Know how to tell the story of a deployment from start to finish, even a small one: the address, the traffic, the price per day, the last failure and what you changed afterwards. It's what separates "I followed a tutorial" from "I ran it".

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
