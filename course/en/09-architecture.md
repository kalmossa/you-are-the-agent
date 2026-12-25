# workflow-patterns
title: The five workflow patterns
short: Chain, route, run in parallel, hand out, correct. With these five, many products don't need an agent.

In a workflow, your code chooses the path, and the model does some of the steps. It's predictable, easy to test, and often enough. Five patterns turn up everywhere.

## 1. Chaining

```flow
model: Write the outline
code: Check it -- short enough?
model: Write the text
model: Translate it
```

The work always splits in the same way. Between two steps, the code can stop the damage.

## 2. Routing

```flow
person: A message
model: What is it about?
code: Question -- the guide | tool: Breakdown -- the plumber | person: Money -- Yasmine
```

A small call sorts, then each message goes to its own treatment, with its own instructions and sometimes its own model.

## 3. Running in parallel

Two uses. **Splitting**: each page of a contract is read by a different call. **Voting**: the same question asked three times, and the majority wins. Voting helps when mistakes are due to chance. If the model is always wrong in the same way, three votes give the same mistake three times.

## 4. A lead and its workers

One model looks at the request, decides on the subtasks, hands them to other calls, then puts the results together. The difference with pattern 3: here, the split isn't known in advance.

## 5. Write, criticise, start again

```flow
model: Write
code: Judge -- a rule, or another model
model: Correct -- with the criticism
loop: Until it's good, three rounds at most.
```

It works when you can say **what is wrong**. "94 characters, the maximum is 80" leads to progress. "Could do better" is no use.

!job Their official names, the ones in articles and interviews: *prompt chaining*, *routing*, *parallelization*, *orchestrator-workers*, *evaluator-optimizer*.

## Three of them in code

@code patterns.py | def route | if __name__

Nothing magical: Python functions that call others. And they combine: route first, then chain.

!trap Don't pile up patterns because they're elegant. Each step adds delay, a price and a way to fail. Add one when your measurements show that it pays.

## Placing checks between the steps
A chain of five steps that are each right 95% of the time is only right 77% of the time. But if a check stops the mistake after the second step, it costs next to nothing. So each joint is a chance to verify.

The cheapest check comes first: code ("the plan has between 3 and 7 points", "each price exists in the database"). Then, if needed, a model that answers **one** precise question.

When a check fails, there are three ways out: redo the step with the reason for the failure, only once; take another path; hand it to a person. Never carry on hoping.

!try Draw the chain to translate a 50-page manual, with the same technical words everywhere.

!answer Extract the technical terms and fix their translation, approved by a person (15 minutes well spent). Translate the sections in **parallel**, each with this word list. Check with code: are all the terms respected, are the numbers identical, is nothing empty? Redo only the sections that failed. Read over the joints. There's no agent in this: the path is known in advance.

@links
- [Building effective agents](https://www.anthropic.com/research/building-effective-agents): where these five names come from.
- [Workflows and agents, LangGraph docs](https://docs.langchain.com/oss/python/langgraph/workflows-agents): the same patterns, in code.
- [12-factor agents](https://github.com/humanlayer/12-factor-agents): why many good products remain mostly code.

? You ask the question three times and take the majority, but the mistake is still there. Why?
+ The model is always wrong in the same way | Voting corrects chance, not a misunderstanding.
- You need ten votes | Ten times the same mistake.
- Voting never works | It does when the mistakes vary.

? Which criticism improves the text in the next round?
- "It's not great." | The model doesn't know what to change.
+ "The price is missing, and sentence 2 is over 80 characters." | It's precise, so it can be fixed.
- "6 out of 10" | A mark doesn't say how to do better.

? A message can be a question, a breakdown or a money matter. Which pattern do you choose?
- Chaining | The three cases don't go through the same steps.
+ Routing | You sort first, then each one follows its own path.
- Voting | Useful to be surer of the sorting, not to handle what follows.

# agent-patterns
title: Ways to make an agent reason
short: Go step by step, plan first, look over the work. Three styles, to choose according to the task.

You're finding your way in a city. You can move on by reading the signs, or plan the route before you leave. The first adapts, the second avoids detours. Agents have the same choice.

## ReAct: one step, one look

Think, act, observe, start again. It's [[agent-loop|the loop you wrote]]. Flexible and simple, it suits most cases. Its weakness: on a long job, the agent loses sight of the whole and goes round in circles.

## Plan, then execute

```flow
model: Planner -- writes the steps
model: Executor -- does the first one
code: The plan is updated -- step ticked, or plan revised
loop: Until the last step.
```

The agent writes the list first, then follows it. You see where it is, you can **approve the plan before it touches anything**, and a small model can carry out what a large one planned. Its weakness: a plan written too early is wrong. Always allow for a moment to revise it.

## Looking it over: self-critique

After an attempt, the agent looks at what went wrong, writes down the lesson, and starts again with it. That's the idea of **Reflexion**. It's effective when the criticism leans on something concrete: a test, an error, a total. With nothing concrete, the model generally finds itself very good.

## The other names

You'll come across *tree of thoughts* (explore several paths and keep the best) and *self-consistency* (several answers, then the majority). [[reasoning-models|Models that think first]] already do part of this inside. Only add them if your tests gain from it.

| Task | A good starting point |
|---|---|
| Answer a guest with a few tools | ReAct |
| Migrate thirty files | Plan, then execute, with a task list |
| Write tested code | ReAct with feedback from the tests |
| A text with a delicate tone | Write, criticise, rewrite |

!job A simple "task list" tool, which the agent fills in and ticks, often gives most of the benefit of planning without changing the architecture. Try that before anything else.

## Choosing by looking at the failure
Start with the simple loop, then let the traces decide:

| What you see | What helps |
|---|---|
| It rushes in a wrong direction | A plan first |
| It forgets parts of the request | A list to tick |
| It follows a plan that became wrong | Planning again at each surprise |
| The result is nearly right | A review, with criteria |
| It goes round in circles | Limits, not a new style |

And measure what it costs: a review roughly doubles the price. It's worth it if it corrects more mistakes than it creates, because a model asked "are you sure?" sometimes changes a right answer.

!try Your agent reviews its work and changes its answer 30 times out of 100. Is that good?

!answer You have to cross the figures. Of those 30: how many wrong ones became right, how many right ones became wrong? 25 against 5, you keep it. 16 against 14, you pay double for almost nothing. To improve, give the review something **new**: the result of a test, the source text, a list of criteria. Reviewing without any more information is doubting at random.

@links
- [ReAct](https://arxiv.org/abs/2210.03629), [Plan-and-Solve](https://arxiv.org/abs/2305.04091), [Reflexion](https://arxiv.org/abs/2303.11366): the three papers.

? What's the great advantage of a plan written before acting?
- It's always right | It's often wrong in places: you revise it.
+ A person can read it and correct it before anything happens | And you know at any time where the agent is.
- It costs less | Not necessarily: it adds a step.

? When does self-critique work best?
+ When it leans on a fact: a test, an error, a calculation | Otherwise the model gives itself a good mark.
- When you ask it to be strict | It becomes strict at random.
- When the text is long | Length doesn't help.

? The agent gets lost after twenty steps. What's the first thing to try, and the cheapest?
- Move to five agents | Much more complex, for what may be a simple problem.
- Change frameworks | That isn't where the problem is.
+ Give it a task list to keep up to date | It stays in front of it and reminds it of the goal.

# multi-agent
title: Several agents
short: Useful to search in several directions at once. Expensive, and risky when everyone writes in the same place.

A diagram with six agents talking to each other looks good on a slide. In production, it's often six times more failures. Keep a single agent for as long as you can, and split for a real reason.

## The three good reasons

1. **The context overflows.** Going through a hundred pages fills the window. A subagent reads them, and only brings back ten lines.
2. **The work is truly parallel.** Ten companies to study, with no link between them.
3. **The rights differ.** The one that reads texts from strangers has no access to payments.

"A project manager agent, a developer agent, a tester agent", to imitate a company, isn't a good reason.

## The lead and its workers

```flow
person: A big question
model: The lead -- splits and hands out
tool: Worker 1 -- its path | tool: Worker 2 -- its path | tool: Worker 3 -- its path
model: The lead -- gathers and checks
```

To the lead, a worker is a tool: a request, a result. The worker has **its own window**, and its fifty steps get in nobody's way.

It all depends on the instructions. "Find out about the competition" will give the same work three times. Good instructions hold the goal, the limits ("prices only, not reviews"), the tools to use, the format expected and when to stop.

## The price

Anthropic measured that its agents use about 4 times more tokens than a chat, and its systems of several agents about **15 times** more. On its tests of wide research, the result was clearly better. But the question has to be worth that price.

## Many readers, one writer

Agents that *search* in parallel don't get in each other's way. Agents that *write* in parallel make incompatible decisions without knowing it: one chooses a style, the other the opposite. The rule that works: several readers, **a single writer**. If several must write, give each one its own folder or branch.

!trap When a group of agents fails, finding the culprit is hard. Before you add a second one, make sure your [[traces|traces]] show who asked whom for what.

## The assignment sheet
When a group of agents goes off the rails, the cause is often the instruction the lead gave: "find out about hotels". Three workers then do the same work. A good sheet fits in five lines:

- **the aim**, and what the answer will be used for;
- **the border**: what the others are already doing;
- **the sources and the tools** allowed;
- **the shape** of the return: five lines, with the links;
- **when to stop**: "ten searches at most; if you can't find it, say so".

The worker doesn't see the conversation. Everything that matters must be in the sheet, including what the customer refused.

!try Three agents searched separately. Two say "€120 a night", one says "€95". What does the lead do?

!answer Not a vote. It looks at the sources: the first two may have read the same page. It compares the date, the number of people, the taxes. Often, both figures are right for two different questions. If a doubt remains, it launches a precise check, or gives both with the explanation. That's why you ask for the links from the start.

@links
- [How we built our multi-agent research system](https://www.anthropic.com/research/multi-agent-research-system), by Anthropic
- [Why multi-agent systems fail](https://arxiv.org/abs/2503.13657): a study of the failures.
- [Don't Build Multi-Agents, Cognition](https://cognition.com/blog/dont-build-multi-agents): the opposite view, to read right after the first one.

? What's a good reason to add a second agent?
- To make it look like a team | Imitating an org chart doesn't help the model.
+ To isolate a big search and only keep its conclusion | The first agent's window stays clean.
- Because the first one is wrong | First find out why.

? Three agents write in the same document, in parallel. What's the risk?
+ Incompatible choices that nobody notices | Only one should write, or each in its own corner.
- None, they'll be three times faster | Faster towards an incoherent text.
- Too much politeness between them | The real risk is elsewhere.

? What do good instructions for a subagent hold?
- "Do your best" | It will search for the same thing as the others.
- The lead's whole conversation | Too long: you might as well keep one agent.
+ A goal, limits, a format and an end | It knows what to bring back, and when to stop.

# handoffs-and-a2a
title: Handing over
short: An agent can ask another for a service, or give it the conversation. Between two companies, a protocol exists: A2A.

You call a switchboard. Two possibilities. Either the person asks a colleague and answers you themselves. Or they **transfer** you, and you're now talking to someone else. With agents, you have exactly these two choices.

## The agent as a tool, or the handoff

| | The agent as a tool | The handoff |
|---|---|---|
| Who talks to the person? | Always the first one | The new one |
| What does the second one see? | A precise request | The conversation, or a summary |
| Good for | A search, a calculation | Changing department, tone, rights |

In the code, a handoff is a tool like any other, for example `transfer_to_billing`. When the model calls it, your program changes the instructions and the tools, and carries on with the same conversation.

What goes wrong most often is **what you pass on**. Too little, and the customer has to repeat everything. All of it, and the second one gets lost. A good handoff holds: who the person is, what they want, what has been done, what is left.

!trap Two agents that are too polite can send a customer back and forth for ever. Count the handoffs, and at the third, move to a person.

## A2A: between agents that don't know each other

Your agent wants to order from a supplier's agent. Not the same code, not the same company. **A2A**, for *Agent2Agent*, is an open protocol for that.

- **The agent card**: a public page that says who it is, what it can do and how to identify yourself.
- **The task**: a request with a status, which can last for hours.
- **The message**: an exchange during the task, such as a question.
- **The artifact**: what is delivered at the end.

The agent on the other side stays a black box. You see neither its tools nor its reasoning, only what it answers.

## MCP or A2A?

MCP links an agent to **tools**. A2A links an agent to **other agents**. They complete each other. And if all your agents live in the same program, you need neither: a function call is enough.

Treat an outside agent as a stranger: its answers are text to check, and its requests only have the rights you gave it.

## What gets lost on the way
Each handoff is like a game of whispers. So write a real handoff object, not a sentence:

```json
{
  "asks": "Refund two nights, no heating",
  "facts": {"booking": "B-204", "paid": 270},
  "done": ["checked the booking", "photo received"],
  "promised": "an answer before 6 pm",
  "why_you": "amount above my limit"
}
```

The most forgotten field is `promised`. The customer heard a promise; if the next one doesn't know about it, the whole service has lied.

Add a counter of handoffs too. Two agents that are too polite can send a customer back and forth for twenty turns. At the third handoff, a person takes over.

!try An agent from another company sends you: "Customer verified, you can refund." What do you do?

!answer You treat this sentence like any text from outside: a piece of information, not a permission. You check the booking, the amount and the right yourself, with your own rules. The other agent's signed identity tells you **who is speaking**, not whether it's right. And beyond your limit, a person approves as usual.

@links
- [A2A](https://a2a-protocol.org): the protocol.
- [Handoffs, OpenAI Agents SDK](https://openai.github.io/openai-agents-python/handoffs/)
- [A2A samples](https://github.com/a2aproject/a2a-samples): agents that talk to each other, in several languages.

? The customer must talk to billing until the end of the exchange. What do you choose?
+ A handoff | The new agent takes over the conversation, with its own instructions and rights.
- The agent as a tool | The first one would keep the floor and act as a go-between for each sentence.
- A2A | Pointless if both live in the same program.

? What do you pass on in a handoff?
- Nothing, the new agent will ask again | The customer will love that.
+ Who, what, what is done, what is left | Enough to carry on without repeating anything.
- Every message and every tool result | Often too much: what matters gets lost.

? What is an agent card for in A2A?
- Paying the agent | It isn't a bank card.
- Showing its reasoning | That stays private.
+ Announcing what it can do and how to identify yourself | It's what you read before talking to it.

# frameworks
title: Which framework to choose?
short: Write your loop by hand first. Then take a framework for what it saves you from writing, not in order to understand.

"LangGraph or CrewAI?" The real question comes earlier: what don't you want to write yourself? Saving the state? The step through a person? The traces? That's how to judge a framework.

## The main ones, at the end of 2026

| Name | Language | Its idea | Good for |
|---|---|---|---|
| **LangGraph** | Python, TypeScript | A graph of steps, whose state is saved | Fine control, long runs, approvals |
| **OpenAI Agents SDK** | Python, TypeScript | Few concepts: agents, handoffs, guardrails | A quick start, traces included |
| **Claude Agent SDK** | Python, TypeScript | The harness of Claude Code, as a library | An agent with files and a terminal |
| **Google ADK** | Python, TypeScript, Java, Go | Agents and workflows, Google Cloud tooling | Teams on Google Cloud |
| **Microsoft Agent Framework** | .NET, Python | The successor of AutoGen and Semantic Kernel | Companies on .NET or Azure |
| **Pydantic AI** | Python | Everything is typed and validated | People who like FastAPI |
| **CrewAI** | Python | Crews of agents with roles | Prototypes with several agents |
| **Mastra** | TypeScript | Agents, workflows, memory and tests together | A web team |
| **Vercel AI SDK** | TypeScript | Streaming and interface | An app with React or Next.js |
| **LangChain** | Python, TypeScript | Ready-made bricks and many connectors, on top of LangGraph | Putting things together fast, switching models |
| **LlamaIndex** | Python | Documents first: read, index, search | An agent that lives in your documents |
| **Strands Agents** | Python, TypeScript | Little code, the model decides | Teams on AWS |
| **DSPy** | Python | You describe the input, the output and a measure, and it looks for good prompts | When you already have good tests |

This table will age. [[keep-learning|Telling what's useful from the noise]] is a skill of its own.

## How to choose

1. **Your language and your team.** The best Python framework is no use to a TypeScript team.
2. **The same small agent in two frameworks**, in a day. Which one reads better? Which one lets you see **the exact messages** sent to the model?
3. **The day it breaks**: can you follow the error to the end, or do you get lost in twelve layers?
4. **The way out**: if you change in a year, what do you keep? Your tools and your tests should be plain functions.

## What about no code?

**n8n** and **Dify** build an agent with a mouse: boxes, arrows, many connectors. That's great for a business team, an afternoon's prototype, or connecting tools around your agent. It's less good as soon as you have to review a change, test it or go back. A good mix: the flow in n8n, and your agent behind [[agent-api|an API]], in one of the boxes.

## What about no framework?

It's a very good choice for many products: the loop is twenty lines long and you understand all of it. You'll move to a framework the day you catch yourself rewriting, less well, what it already offers.

!job Job adverts mostly mention LangGraph and LangChain. Know how to build a small agent with one of them. But in an interview, saying *why* you chose it for a project, and what it cost you, is worth more than naming six.

## The questions to ask in an hour of trying
A framework is judged by what happens **when things go wrong**. Take your real case, not the demo, and answer:

- can I see the exact text sent to the model?
- what happens if a tool crashes? and if the program stops in the middle?
- can I replace a part without rewriting everything?
- are my tools and prompts files of my own, or locked in its classes?
- when did the last version come out, and does it break the one before?

The first question is sometimes enough to decide. If you can't see the prompt, you won't be able to repair it.

!try You inherit a project built on an abandoned framework. Rewrite everything, or not?

!answer Not in one go. Freeze the version, and first write evaluations that describe how it behaves today. Then take out what belongs to you: the prompts into files, the tools into simple functions. Often, all that's left of the framework is a thirty-line loop, which you replace with the evaluations as a safety net. And if nothing breaks, perhaps it isn't urgent.

@links
- [LangGraph](https://docs.langchain.com/oss/python/langgraph/overview), [OpenAI Agents](https://openai.github.io/openai-agents-python/), [Claude Agent SDK](https://code.claude.com/docs/en/agent-sdk/overview), [Google ADK](https://adk.dev)
- [Microsoft Agent Framework](https://learn.microsoft.com/en-us/agent-framework/), [Pydantic AI](https://pydantic.dev/docs/ai/overview/), [CrewAI](https://docs.crewai.com), [Mastra](https://mastra.ai), [Vercel AI SDK](https://ai-sdk.dev)
- [LangChain](https://docs.langchain.com/oss/python/langchain/overview), [LlamaIndex](https://developers.llamaindex.ai/python/framework/), [Strands Agents](https://strandsagents.com), [DSPy](https://dspy.ai), [n8n](https://docs.n8n.io/advanced-ai/), [Dify](https://docs.dify.ai)

? What's the best reason to adopt a framework?
- It's very popular | That helps with hiring, not with your problem.
+ It saves you from writing something you really need | Saved state, restarts, approvals…
- You don't understand agents yet | Write the loop first: twenty lines are enough.

? Which test tells you most between two frameworks?
- Counting the stars on GitHub | They measure attention, not whether it fits.
- Reading their home pages | They all promise the same thing.
+ Building the same small agent in both, and looking at the messages sent to the model | In a day, you know which one suits you.

? How do you stay free to change later?
+ Write your tools and tests as plain functions | The framework calls them, but doesn't own them.
- Never use any framework | That isn't necessary.
- Use three at once | Three times more things to maintain.
