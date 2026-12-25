# business-value
title: Is it worth it?
short: Choosing the right problem, counting what it brings, explaining it without jargon, and making sure people use it. That's what separates a project from a demo.

"We'd like an AI agent." What for? "For innovation." Three months later, the agent is beautiful and nobody opens it. Sixteen ads out of eighteen want someone who can talk to the business. That's why.

## Choosing the problem

Spend half a day next to the people who do the work. Watch, suggest nothing. Then ask four questions:

1. **Does it happen often?** Ten times a day, not ten times a year.
2. **Is it annoying?** People will help you if they want to be rid of it.
3. **Can a mistake be repaired?** Start where a mistake costs an apology, not a lawsuit.
4. **Can you tell whether it worked?** If not, you won't be able to prove anything.

And the fifth, the most honest: **would a form, a rule or a good filter be enough?** If so, [[agent-or-not|do that]]. People will remember you as the person who saved three months.

## Counting

@demo value

The trap in this sum is the success rate. A request handled badly costs *more* than before: someone has to fix it, and apologise. And count what remains after going online: watching, updating, a day a week of someone's time.

"Time saved" isn't money yet. What will people do with those hours? Ask them, and write the answer down.

## Explaining

| Don't say | Say |
|---|---|
| "We have a hybrid RAG with reranking" | "It searches your procedures and shows the page" |
| "Recall is 0.92" | "Out of a hundred questions, it finds the right page 92 times" |
| "The model sometimes hallucinates" | "Twice in a hundred, it's wrong. Here is how we see it" |
| "It's probabilistic" | "Ask twice, get two different sentences, same answer" |

Give the error rate **before** they ask. That's what makes them believe you about the rest.

## Writing your choices down

One page per important decision: the context, what you chose, **what you ruled out and why**, what would change your mind. It's called an **ADR** (*architecture decision record*). In six months, someone will ask "why not LangGraph?". It may be you.

## From pilot to habit

```flow
code: A mock-up -- one week, ten real cases
person: A pilot -- five volunteers, one month
code: Production -- traces, tests, permissions, stop button
person: A habit -- training, feedback, someone to talk to
```

Many projects die between the first box and the third, because the mock-up worked too well and nobody had counted the rest. **Before** the pilot, decide on the figure that will mean yes, and the one that will mean no.

!job The **forward deployed engineer** role is exactly this: at the customer's, from a vague need all the way to production. If you like listening as much as coding, look for those ads.

## The honest sum
"The agent saves 10 minutes per request, 2,000 requests a month, so 333 hours." This figure is nearly always wrong. Take away:

- the requests where it fails, and the time to **make up for it**;
- the time spent reviewing;
- the requests that already sorted themselves out;
- the cost of the calls and of the upkeep.

With 70% success, 2 minutes of review on all of them, and 5 minutes to make up for a failure: 14,000 − 4,000 − 3,000 = 7,000 minutes, or 117 hours. It's three times less, and still very good. Above all, nobody will be able to pull your figure apart.

Finally, ask what becomes of that time. If it isn't used for anything precise, the gain will stay on paper.

!try In this example, what pays more: going from 70 to 80% success, or reviewing in 1 minute instead of 2?

!answer 200 more successes: 2,000 minutes saved, and 200 repairs avoided, so 1,000 more: **3,000**. Faster review: 2,000 × 1 = **2,000**. Quality wins here, but improving the review screen may take two days, against two months for those ten points. Always compare the gain with the effort.

@links
- [Architecture decision records](https://adr.github.io/): one-page templates.
- [Building effective agents](https://www.anthropic.com/research/building-effective-agents): start simple, and only add what is justified.
- [Google PAIR Guidebook](https://pair.withgoogle.com/guidebook/): designing AI products for real people.

? "We want an agent for innovation." Your first answer?
- "Great, LangGraph or CrewAI?" | The framework question comes much later.
+ "Which part of your work weighs on you most at the moment?" | You start from a problem, and it will have a figure.
- "Impossible without your data" | True later on, but you don't have a problem yet.

? The agent handles 1,000 requests a month. What must you take away from the time saved?
+ The time spent fixing its mistakes and watching it | Without that, the sum always looks good.
- Nothing, it's time saved | There is always something left to pay.
- The time spent building it, every month | That one is only paid once.

? When do you set the figure that decides whether the pilot succeeded?
- At the end, depending on the results | You then always find a figure that suits you.
- No need, we'll see | And you'll argue for months.
+ Before starting, with the people who do the work | Everyone then knows what yes and no mean.

# projects
title: Six projects that prove something
short: A good project solves a real problem, measures its result and shows its failures. One finished project beats eight you've started.

"I made a chatbot with LangChain." The recruiter has seen thirty of those this week. "I made an agent that files my club's invoices. It files 91 out of 100, and here are the 9 it gets wrong." Now they ask a question.

## What makes the difference

1. **A real problem**, even a small one, with a real person who uses it.
2. **A figure**, with the number of trials.
3. **The failures**, told honestly.
4. **Something to try** in less than a minute.

Notice that the framework isn't on the list.

## Six ideas, in order

Each adds a brick to the one before. Take a subject you know: your sport, your club, a relative's job.

| | Project | What it proves | It's finished when |
|---|---|---|---|
| 1 | An agent loop with no framework, with three tools | You understand what goes on underneath | It handles a tool error and always stops |
| 2 | An assistant that answers from fifty pages, with its sources | Search, citations, "I don't know" | Thirty questions marked, ten of them with no answer |
| 3 | An MCP server for a service you use | Tool design, the protocol | Someone else has installed it |
| 4 | An agent that acts, with human approval | Rights, restarts, security | It survives a sudden stop, and ten attacks fail |
| 5 | A test bench: the same agent, three models | Measuring and statistics | A table with success, price, duration and ranges |
| 6 | One of the above, online for a month | Production | You can tell the story of a failure and its repair |

You don't need all six. Numbers 2 and 4, properly finished, cover most interviews.

## The method that keeps you from giving up

- **A version online on the first weekend**, even a ridiculous one.
- **Ten test cases on the second day**, before you improve anything.
- **One thing a week.**
- **Write down what you learn as you go.** It will be your README.

!trap The oversized project. "An assistant that runs my whole life" will never be finished. "An agent that makes my shopping list from what's in the fridge" will be done on Sunday.

## Cutting until you can finish
A project dies because it's too big. Describe it in one sentence, then cut: **one** kind of user, **one** task, **one** source of data. No accounts, no payment, no beautiful page at the start.

In the first week, aim for a result that is ugly, but complete: a real input, a real output, ten measured cases. Everything else is added to something that already works. Also write a "not now" list. Good ideas go there, instead of entering the project.

What speaks most to a recruiter is the story. "58% at the start. I read the failures, the search was missing tables. 81% after. Here is what still fails."

!try Cut this project: "An assistant that handles all of a family's paperwork."

!answer "It reads a photo of a bill and says when to pay it." One person, one task, one source. Thirty bills of your own, masked, as test cases. Three measured fields: amount, date, company. In two weeks, you have a tool you really use. And "handling all the paperwork" stays the last line of the README, under "what's next".

@links
- [AI Engineering Hub](https://github.com/patchy631/ai-engineering-hub): dozens of examples to read for ideas.
- [12-Factor Agents](https://github.com/humanlayer/12-factor-agents)
- [Hugging Face Spaces](https://huggingface.co/spaces): a place to put your demo online, and to see others.

? Which of these projects gets the most attention?
- A general chatbot, with six frameworks | You see them everywhere, and nobody knows whether they work.
+ A small agent, with a real user, a figure and the list of its failures | It shows how you work.
- A brilliant idea, not started yet | You can't test an idea.

? What do you do before improving your project?
+ I write about ten test cases | Without them, you can't tell improving from breaking.
- I redo the logo | Tempting, but no.
- I add a second agent | You complicate things before you know what's missing.

? Your project fails 9 cases out of 100. Do you mention it?
- No, it looks bad | You'll be asked, and silence will look worse.
- I write "about 100%" | No.
+ Yes, with the explanation | Knowing where a system fails is exactly what they're looking for.

# show-your-work
title: Showing your work
short: A README people understand in thirty seconds, a demo that works, and a CV that says what it changed.

Someone opens your repository between two meetings. They have a minute. They must understand what it does, see that it works, and find a figure. They'll read the rest if those three things are there.

## The order of a good README

1. **One sentence**: what it does, for whom.
2. **A picture or a short video.**
3. **A link to try it**, with nothing to install if possible.
4. **The measured result**: how many cases, how many passed, with which model.
5. **How it works**: a diagram, ten lines.
6. **What doesn't work yet.**
7. **How to run it**, in three commands tested on a clean machine.

No keys in the repository, nor in its history. Check before you publish: deleting a file doesn't delete it from Git.

## The CV

| Before | After |
|---|---|
| "Developed an AI chatbot with LangChain" | "Welcome agent for a guest house: 84% of questions handled without help over 200 chats, the rest passed on to the owner" |
| "Mastery of prompt engineering" | "A set of 60 test cases run at every change" |
| "Passionate about AI" | *(delete)* |

Only write figures that are true, and that you can explain. A modest, solid figure beats a superb one whose origin you can't tell.

Use the words of the advert too, when they're true: *RAG*, *MCP*, *evaluation*, *LangGraph*. Many CVs are first sorted by searching for words.

## Writing in public

An article that tells the story of **one** problem and its solution is worth ten posts about "the future of AI". "My agent paid twice, here's why": that's a good title. It serves you three times: you understand better, people find you, and you have a story ready for the interview.

Contributing to an open source project works very well too. Start by correcting wrong documentation or reproducing a reported bug.

!job Prepare three two-minute stories: a difficult bug, a choice you regret, a time when the figures proved you wrong. Almost every question about your experience can be answered with one of the three.

## The three-minute demo
People will say: "Show me." Always prepare the same series:

1. **the problem**, in one sentence and one person: "Yasmine answers the same question forty times";
2. **a simple case** that works, for real;
3. **a trap**: the agent refuses, or asks;
4. **the figures**, and how you got them;
5. **what still fails**, and what you would do next.

Points 3 and 5 make the difference: almost nobody shows them. Keep a video in reserve, because the network will fail that day. And practise with someone outside the field: where they frown, simplify.

!try Rewrite this line of a CV: "Development of an AI chatbot with LangChain, RAG, Pinecone and Docker."

!answer "Assistant that answers the guests of a rental flat: 86% right answers on 120 real questions, handover to a person otherwise. Hybrid search, evaluations at every change." What it does, a figure with its measurement, then two technical choices. Only write numbers you can explain: it's the first thing you'll be asked.

@links
- [Oh Shit, Git!?!](https://ohshitgit.com): to repair a repository without crying.
- [Removing a secret from Git, GitHub docs](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository)
- [Make a README](https://www.makeareadme.com): what a good README holds, with a template.

? What goes at the very top of a README?
+ One sentence that says what it does and for whom | People decide in a few seconds whether to go on.
- The list of technologies | It comes later: people first want to know what it's for.
- The history of the project | Very nice, but further down.

? You published an API key, then deleted the file. Is it settled?
- Yes, the file is gone | It's still in the history.
- Yes, if nobody saw it | Robots look for those keys all the time.
+ No: I revoke the key, then clean the history | Revoking it is the only thing that really protects you.

? Which line do you choose for your CV?
- "Expert in generative AI" | It can't be checked.
+ "84% of questions handled without help, over 200 chats" | It's precise, and it starts the conversation.
- "100% satisfaction" | Nobody believes it.

# design-interview
title: The design interview
short: You're given a vague problem and forty-five minutes. What they look at is how you think. Here's an order that works.

"Design a support agent for a train company." Silence. The temptation is to draw five agents and a vector database at once. Resist. Good candidates start by asking questions.

## A plan in eight steps

1. **Clarify** (5 min). Who uses it? How many requests? What counts as a success? What's the worst possible mistake?
2. **Does it need an agent?** (2 min). Say out loud what can remain plain code.
3. **The path of a request** (10 min). From the message to the answer, on the board, for the most common case.
4. **Tools and rights** (5 min). Three to six tools, with their arguments. Which ones change something? Which ones need approval?
5. **Context and data** (5 min). What the model sees, where it comes from, what is kept.
6. **Measuring** (7 min). The first test cases, the graders, the monitoring.
7. **What can break** (6 min). Injection, failure, loop, wrong answer, angry customer.
8. **Price and speed** (5 min). A quick calculation, out loud.

Steps 6 and 7 are the ones most people forget. They're also the ones that get remembered.

## Sentences that help

- "Before I draw anything, I'd like to know what happens if the agent is wrong."
- "I'll start with the simplest version, then tell you what would make me complicate it."
- "This goes in the code, not in the prompt, because it has to be true every time."
- "I don't know. Here's how I'd find out."

The last one is among the best answers there are.

## The other tests

- **Code**: often writing an agent loop, a tool call, a small grader. Practise doing it again without help.
- **A take-home exercise**: hand in fewer features, with tests and a paragraph on what you'd do next.
- **Reading a broken agent**: read the trace in order, find the *first* mistake.
- **Your projects**: they'll dig until you say "I don't know". That's normal, that's the point.

!job The [Interview](../interview/) page has dozens of questions with what's expected, five design cases with answers, and bugs to find. Answer **out loud**, before you read. It's unpleasant, and it's what works.

## A question, worked through
"Design an agent for the support of an online shop." A good answer starts with questions, with an assumption for each:

- how many requests? *let's say 3,000 a day*;
- which ones? *half of them: "where is my parcel?"*;
- the worst? *refunding by mistake, showing someone else's order*.

Then you can decide. Parcel tracking: code and one call, no agent. Returns and disputes: an agent with four tools, the identity taken from the sign-in, a refund limit, a person beyond it. Measurement: 100 real requests, with the final state checked. Release: first as drafts reviewed by the team.

Say out loud what you're **not** doing, and why. That's what people remember.

!try They interrupt you: "And if the model goes down?" Answer in thirty seconds.

!answer "Parcel tracking carries on, it can do without the model. For the rest, we switch to a second provider, tested on the same cases. If it goes down too, the request goes to the team's queue, and the customer gets an honest delay. A circuit breaker avoids waiting every time. And we rehearse this failure once a quarter, or we'll find out that the fallback doesn't work."

@links
- [AI Engineering](https://www.oreilly.com/library/view/ai-engineering/9781098166298/), the book by Chip Huyen: the best overview to prepare for an interview.
- [Designing Data-Intensive Applications](https://dataintensive.net), by Martin Kleppmann: for everything that isn't AI.
- [The System Design Primer](https://github.com/donnemartin/system-design-primer): the basics of the design interview, outside AI.

? "Design a support agent." What's your first sentence?
- "I'd use LangGraph and a vector database" | You're answering before you know the problem.
+ "Who uses it, how often, and what's the worst mistake?" | Everything that follows depends on those answers.
- "I'll start with the orchestrator agent" | Perhaps none is needed.

? You're asked something you don't know. What do you say?
+ "I don't know, here's how I'd find out" | It's what you'd do at work.
- I make something up with confidence | That's exactly what people blame models for.
- I change the subject | It always shows.

? In a design interview, which steps do people forget most often?
- The drawing and the tools | That's where everyone rushes.
- The name of the project | You can do very well without.
+ Measuring, and what can break | Bringing them up without being asked sets you apart.

# keep-learning
title: Keeping up without burning out
short: Tools change every month, ideas much less. Learn the ideas, and filter the tools.

On Monday, a new framework "changes everything". On Wednesday, a model "crushes the competition". On Friday, a protocol is "dead". If you follow it all, you learn nothing. You need a filter.

## What doesn't move

The loop. Limited context. Rights. Repeated trials. Traces. Reading your failures. A developer who masters these picks up any new tool in two days. This whole course is built on them.

## Four questions about anything new

1. **What problem does it solve?** Do I have it?
2. **Who says so?** Someone who sells it, or someone who uses it?
3. **Does it work on my twenty cases?** An hour is enough to find out.
4. **Will it be here in six months?** If not, wait.

## A routine you can keep up

- **Ten minutes a day**: one or two sources, not twenty.
- **An hour a week**: try *one* thing, with your own cases.
- **An afternoon a month**: read the release notes of the tools you really use.

## Sources worth the time

| Source | For |
|---|---|
| [Simon Willison](https://simonwillison.net) | Honest trials, almost every day |
| [Anthropic Engineering](https://www.anthropic.com/engineering) | Real agents, mistakes included |
| [Hamel Husain](https://hamel.dev) | Measuring and improving |
| [Latent Space](https://latent.space) | The job, by the people who do it |
| [The MCP docs](https://modelcontextprotocol.io) | The protocol, at the source |
| [Hugging Face, agents course](https://huggingface.co/learn/agents-course) | Another free course, with exercises |

And the best one of all: the traces of your own agent.

## What now?

You've read the course. That's the easy half. Choose **one** annoying problem around you, and put a first version online this weekend. It will be wobbly. You'll write ten test cases, read its mistakes, repair it. By the third repair, you're doing this job.

!yasmine Thank you for coming this far with me. My flat is running, the saucepans are in their place, and I sleep at night. Now it's your turn to build something. And if this course helped you, a star on GitHub helps others find it.

## Reading a research paper in twenty minutes
Not from the first line to the last:

1. **abstract and conclusion**: what do they claim?
2. **figures and tables**: by how much, and compared with what?
3. **the method, skimmed**: could I explain it with a drawing?
4. **the limits**: often the most honest part;
5. **the code**: does it exist? has someone else found the same result?

Then write three lines: the idea, the proof, "does it change anything for me?". Most of the time, the answer is no, and that's fine. You'll have spent twenty minutes, not a week.

!try A paper announces "30% fewer errors" with a new memory method. Which questions before you try it?

!answer 30% of what: from 40 to 28 errors out of 100, or from 10 to 7? Compared with what: a real current solution, or a deliberately weak version? On how many cases, with how many trials? At what cost, in tokens and seconds? And does your agent even have a memory problem? If your traces show none, put the paper away and move on.

@links
- [The code of this course](https://github.com/kalmossa/you-are-the-agent): a mistake, an idea? Open an issue.
- [The AI Agents roadmap on roadmap.sh](https://roadmap.sh/ai-agents): to check what you already know.

? A new framework is all the rage. What's your first question?
- How many stars does it have? | They measure curiosity.
+ What problem does it solve, and do I have it? | Most of the time, you can go on with your day.
- How do I rewrite my project with it? | Wait until you have a reason.

? What will stay true the longest?
+ Limited context, reduced rights, repeated trials | Tools come and go, these ideas stay.
- The syntax of a framework | It will probably change before the summer.
- The ranking of the models | It changes almost every month.

? You've finished the course. What's the best next step?
- Reading it a second time | Rereading gives the impression of knowing.
- Waiting for the next version of the models | There will always be another one.
+ Building one small useful thing, and putting it online | You learn the rest by repairing its mistakes.
