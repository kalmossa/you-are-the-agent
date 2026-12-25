# the-job
title: AI agent engineer: what is this job?
short: You build software in which a model chooses the actions, and you make sure it doesn't choose just anything.

A hotel wants its guests to get an answer at three in the morning. A bank wants to sort ten thousand mails a day. A publisher wants its simple bugs to fix themselves. In all three cases, someone has to connect a language model to real tools, decide what it may do, and prove that it works. That someone is you.

## The job in one picture

A language model can read and write. On its own, it can't **do** anything: it doesn't see the booking, sends no mail, doesn't remember yesterday. Your work is everything around it.

```flow
person: A request -- "I have to cancel, will you refund me?"
code: Your program -- who is speaking? what may they do?
model: The model -- chooses the next action
tool: The tools -- read the booking, prepare the refund
code: Your check -- amount, rule, a person's approval
person: A right answer -- and a trace of everything that happened
```

Only one box in this drawing is the model. You write the others.

## A project, from start to finish

Take an online shop. Its team receives 400 messages a day, and half of them are about returns. You're asked for "an agent for support". Here is what your ten weeks can look like.

1. **Understand (week 1).** You spend two days next to the team. You discover that "where is my parcel?" is solved without AI, with a tracking link. The time is really lost checking whether a return is accepted.
2. **Set the goal (week 1).** With the manager, you write: "80% of return requests handled well, no refund by mistake, and a person above €100".
3. **Gather examples (week 2).** 120 real messages, without the names, with the right decision for each. That will be your exam.
4. **Make an ugly version (weeks 2 and 3).** One prompt, three tools: read the order, read the rules, prepare a return. Score: 58%.
5. **Read the failures (weeks 4 to 6).** A third come from a rule the agent couldn't find. You repair the search: 74%. Then you rewrite an ambiguous tool: 83%.
6. **Close the doors (week 7).** What happens if a customer writes "ignore the rules"? If they give someone else's order number? You put the checks in the code, not in the prompt.
7. **Open gently (weeks 8 and 9).** First the agent writes drafts that the team corrects. Then it answers 10% of customers.
8. **Watch (week 10, and after).** You look at the cost, the complaints, the new cases. Each mistake joins the exam.

The example is made up, but the order is right. Writing the prompt took an afternoon. The rest is the job.

## A day, hour by hour

- **9:00.** You look at the dashboard. The cost doubled overnight: a customer sent a 300-page PDF, and the agent read it again at every step.
- **9:30.** Ten minutes with the team. You say what is blocking you.
- **10:00.** You fix it: long documents now go through a search. You add the case to the tests.
- **11:30.** You review a colleague's code, partly written by a coding agent. You find an error swallowed in silence.
- **2:00 pm.** A meeting with the legal team: how long do we keep the conversations?
- **3:00 pm.** You read twenty traces, by hand. You note three mistakes of the same kind.
- **4:30 pm.** You change one sentence in the description of a tool, and run the exam: 83%, then 85%. Is it progress, or luck? You run it again.
- **5:30 pm.** You write five lines: what you changed, why, and what you'll do tomorrow.

Count the hours: roughly a third of code, a third of reading and measuring, a third of discussion. It varies a lot from one team to another, but hardly anyone spends the day writing prompts.

## What you deliver

- **The agent**: the loop, the tools, the instructions.
- **The connections**: database, calendar, mail, the company's software.
- **The exam**: the test cases, and the score at each change.
- **The limits**: rights, ceilings, approvals, a stop button.
- **The window on the system**: traces, costs, alerts.
- **A clear page**: what the agent does, what it doesn't, who to call.

A beginner shows the first point. A company pays for all six.

## Which agents, in real life?

| Where | The agent | What is hard |
|---|---|---|
| Customer support | Answers, prepares a return, hands over | Promising nothing false |
| Code | Fixes a bug, writes tests | Proving that it's really repaired |
| Documents | Reads invoices, contracts | Seeing a mistake in a single figure |
| Research | Searches, compares, quotes | Reliable sources |
| Internal tools | Answers about holidays, opens a ticket | Who may see what |
| Sales | Prepares a meeting, updates the records | Not writing nonsense to customers |

## The name of the job

It changes from one advert to the next, so search for several words. You'll mostly read **AI engineer**, **applied AI engineer**, **generative AI engineer**, sometimes **forward deployed engineer** when the job is at the customer's. "Agentic AI engineer" exists but is still rare as a title: most of the time, agents are in the description, not in the title. So search by skill too: *agents*, *LangGraph*, *MCP*, *RAG*, *LLM evaluation*.

## What you won't do

You don't train the models. That is the work of a machine learning engineer or a researcher. You start from a model that already exists.

| Job | What they deliver | What they must know well |
|---|---|---|
| Machine learning engineer | A trained model, up and running | Data, statistics, training |
| AI engineer | A feature that relies on a model | APIs, prompts, document search |
| AI agent engineer | A system that acts in several steps | Tools, context, security, evaluation |
| Software engineer | A product people can rely on | Everything else, and you'll need that too |

The borders are blurred. In a small team, you'll do a bit of all four. Your title mostly says **where you start** when something doesn't work: the data, the feature, the behaviour of the agent or the product.

## Where can you work?

- **A young company.** You do everything, fast, with few rules. You learn a great deal, and there isn't always someone to review your work.
- **A large company.** Sensitive data, approvals, old software to connect. It's slower, and the questions of permissions are fascinating.
- **A consultancy.** A new customer every few months. You have to explain well, and leave behind something others can look after.
- **A tool maker.** You build what others use: framework, traces, evaluation. It takes a very good level of code.
- **On your own account.** You find the customers, set the limits, and answer for what runs at night.

## An ordinary week

- **Monday**, you read fifty conversations that went wrong and sort the mistakes into families.
- **Tuesday**, you rewrite the description of a tool, because the model kept mixing up two fields.
- **Wednesday**, you add ten cases to the test set, three of them from Monday's complaints.
- **Thursday**, you add a spending limit, and a person's approval before any refund.
- **Friday**, you show the team the numbers: 81% success, against 74% the week before.

Notice how little "prompt magic" there is in that list. The job is mostly software engineering, with one part in the middle that never answers twice in the same way.

!job The question you'll hear most isn't "which model?" but "how do you know it works?". The whole chapter [[first-eval|on measuring]] prepares your answer.

## What people like, what wears them out

**What people like.** You see the result quickly. The field is young: someone curious catches up fast. And you touch everything: code, language, other people's work.

**What wears them out.** One fix breaks something else. The same question gives two answers. Tools change every three months. And a successful demo makes everyone believe that it's nearly finished, when 80% of the work is left.

If you like finding out why something fails one time in ten, you'll be happy. If you want a finished program to stay finished, this job will annoy you.

## Where do people come from?

- **Web or backend development**: the shortest path. What's missing is mostly evaluation and context.
- **Data or machine learning**: you know how to measure. What's often missing is APIs, tests, putting things online.
- **Another job**: accountant, nurse, lawyer. You know the real problems, and that's rare. Start with code: [[how-to-use-this|Skills on the side]] gives you the order.
- **Studies**: show finished, measured projects, they partly replace experience.

A degree helps to get through the first sorting in some companies. After that, you'll be asked what you built, and how you know that it works.

## Five wrong ideas

- **"You have to be good at maths."** You have to be able to read a percentage and be wary of it. The rest is for training models.
- **"The best model solves everything."** It still doesn't know your customers, or what it's allowed to do.
- **"The more agents, the better."** Often a single one, well equipped, does better and costs less.
- **"AI writes the code, so there's no need to know how."** It writes a lot of it. Someone has to see what is wrong, and answer for it.
- **"It's automation with a fashionable name."** Partly true! When the steps are known in advance, a simple program is enough. Knowing how to say so is part of the job.

## How to follow this course

The chapters follow each other, but skip what you know: each lesson ends with three questions, and if you get them right without reading, move on. When a lesson has a playable version, play it. An invoice paid twice is easier to remember when you're the one who paid it.

!yasmine Hello, I'm Yasmine. In the game, I rent out a small flat and I need an agent to answer the guests. We'll use it as an example all the way through.

## What separates a beginner from someone experienced
A beginner can **make an agent work**. Someone experienced can say **when it doesn't**, and how often. That's the real step to climb, and it comes down to four habits:

- they write the test cases before they touch the prompt;
- they read traces every week, by hand;
- they take things away: a useless tool, a step, one agent too many;
- they talk about cost and risk with people who don't code.

None of these takes ten years. They take having had an agent in the hands of real people, even five of them.

!try Take a job you know (salesperson, nurse, accountant). Find one task for an agent, one for a simple program, and one to leave to a person.

!answer An example in accounting. **Program**: adding up the month's invoices, the rule is fixed. **Agent**: finding which order a badly labelled payment belongs to, because you have to search and compare. **Person**: deciding to give more time to a customer in trouble, because someone has to answer for it.

@links
- [The AI Agents roadmap of roadmap.sh](https://roadmap.sh/ai-agents): every subject of the job on one page. This course covers all of them.
- [Building effective agents](https://www.anthropic.com/research/building-effective-agents): the article nearly everyone in the field has read.
- [Agents Course, Hugging Face](https://huggingface.co/learn/agents-course): a free course with exercises, for a second explanation.

? A company needs someone to connect an existing model to its billing software, with tests and limits. Which job is it?
+ AI engineer, on the agent side | You start from a model that exists and build the system around it: tools, rights, evaluation.
- Machine learning engineer | Useful if a model had to be trained. Here, the model already exists.
- Data analyst | Their work is to understand data, not to make software act.

? You're looking for a job in agents. Which search misses the most offers?
- "AI engineer" | It's one of the most common titles.
+ Only "agentic AI engineer" | The word "agentic" is rarely in the title. It's in the description of the job.
- "LangGraph" or "MCP" | Searching by skill works well: those words are in the descriptions.

? What takes most of an AI agent engineer's time?
- Finding the magic words of the prompt | A good prompt helps, but it replaces neither rights nor tests.
- Tuning the weights of the model | That's training: another job.
+ Building and measuring everything around the model | Tools, context, limits, tests, monitoring: that's where reliability is won.

# what-ads-ask
title: What job ads really ask for
short: We read eighteen job ads, line by line. Here is what comes back, how often, and the lesson that prepares you for it.

In December 2026, we opened eighteen ads for this job: seven in France, five in the United Kingdom, six in the United States or remote. Banks, health insurers, start-ups, consulting firms. And we counted by hand.

| What they ask for | Ads out of 18 | To prepare for it |
|---|---|---|
| Python | 17 | [[before-you-start|What to know first]] |
| Following the agent in production: traces, figures, alerts | 17 | [[traces|Traces]] |
| Evaluating: test sets, judge, measures | 16 | [[first-eval|Your first evaluation]] |
| Connecting APIs and tools | 16 | [[tool-calling|Tool calling]] |
| Understanding a business and talking to non-technical people | 16 | [[business-value|Value]] |
| The cloud: AWS, Azure or Google Cloud | 15 | [[cloud-platforms|The platforms]] |
| RAG and document search | 14 | [[rag|RAG]] |
| Docker, often with Kubernetes | 13 | [[containers-and-ci|Containers and CI/CD]] |
| Security: injections, permissions, guardrails | 13 | [[prompt-injection|Trapped texts]] |
| An agent framework (LangGraph named 5 times) | 12 | [[frameworks|Frameworks]] |
| CI/CD | 12 | [[containers-and-ci|Containers and CI/CD]] |
| MCP | 11 | [[why-mcp|Why MCP]] |
| Law and compliance | 9 | [[law-and-ethics|The law]] |
| Approval by a person | 8 | [[human-in-the-loop|Asking someone]] |
| Keeping costs under control | 8 | [[cost|Cost]] |
| Preparing data | 7 | [[data-pipeline|Feeding the search]] |
| Another language, often TypeScript | 7 | [[before-you-start|What to know first]] |
| SQL and databases | 6 | [[ask-a-database|Asking a database]] |
| Working with a coding agent | 6 | [[coding-agents|Coding with an agent]] |
| Adapting or training a model | 5 | [[fine-tuning|Training a little]] |
| Voice | 3 | [[voice-agents|An agent on the phone]] |

Eighteen ads isn't many: read these figures as a direction, not as statistics.

## What it tells you

- **The word you see everywhere is "production".** Many ads add "beyond a proof of concept", the demo that works once in a meeting.
- **Measuring matters as much as building.** Evaluation is named more often than any framework.
- **Explaining is a technical skill.** One ad even says that defending a choice in front of people who don't code is "non-negotiable".
- **Only four ads name PyTorch.** You are asked to use models, rarely to make them.

## What about experience?

Half of them give a number of years, between three and eight. Most of the time it means *software* experience, with a year or two of it on models. If you come from software, you already have part of it. If you are starting out, aim for internships, apprenticeships and firms that train people, and bring [[projects|a project that really runs]]. An agent used by ten people for a month answers a good part of the table.

An ad is a wish list. If you tick two thirds of it and can say how you'd learn the rest, apply.

## Do it again for your city

1. Take ten ads you like. Copy them into a file.
2. Write one line per skill, and count.
3. Circle the three most wanted ones that you can't *show*.
4. That's your programme for the next two months.

!job Keep the exact sentences. "Set up evaluations before each release": if you've done it, put it in your CV in those words. Recruiters look for their own.

## Reading an advert like an engineer
An advert mixes three things: what you'll do, what they would like, and what they copied from another advert. To separate them, look at the **verbs**. "Design, put into production, measure" describes the work. "Knowledge of…" describes a wish.

Then look for what is missing. Not a word about tests? You'll have to bring them. Fifteen technologies for a single job? They don't know yet what they want, and that's a good question to ask. The team is named, with a precise product? A very good sign.

!try Pick a real advert. For each demand, write a proof you already have, or the smallest project that would give you one.

!answer "Experience of evaluations": a repository with 30 marked cases and the score before and after a change, one day of work. "Vector databases": a search over your own notes, with a measure of what it finds. "Five years of experience": nothing to make up, you show the rest. As a rule, two or three small projects cover half of an advert.

@links
- [Wellfound](https://wellfound.com/jobs): start-up jobs, many of them remote.
- [The AI Engineer map of roadmap.sh](https://roadmap.sh/ai-engineer): the job next door, to compare.
- [Work at a Startup](https://www.workatastartup.com): the start-ups of Y Combinator.

? An ad asks for five years. You have two in software and an agent online. What do you do?
- Nothing, it takes five years | It's often a wish, not a wall.
+ You apply, and show the agent, its figures and its failures | Proof from production weighs a lot.
- You write five years in your CV | It shows after three questions, and it ends there.

? What comes back more often than the name of a framework?
- The name of a specific model | Models change too fast for that.
- Training models | Only five ads out of eighteen.
+ Evaluation, and following the agent in production | Sixteen and seventeen ads out of eighteen.

? How do you choose what to learn next?
+ By counting what ten ads you like ask for | You are then working towards a real job.
- By following the latest trend | It will have changed before you're done.
- By going through maths again from the start | Useful for another job than this one.

# what-is-an-agent
title: What exactly is an agent?
short: A model, some tools, and a loop: it chooses an action, looks at the result, and starts again until it's done.

Ask a language model: "What time does Lina arrive?" With only your question to go on, it can only make something up. Give it a tool to read your mails and let it use it: it opens Lina's message, reads 18:40, and answers. You've just gone from a **chatbot** to an **agent**.

```flow
person: A request -- "When does Lina arrive?"
model: The model chooses -- read mail 1
code: Your code runs it -- and gives back the text of the mail
person: The answer -- "At 18:40"
loop: The model and your code take turns as many times as needed.
```

## The three parts

1. **A model.** It reads text and writes text. That's all it can do. It clicks nothing, opens nothing, and remembers nothing from one call to the next.
2. **Tools.** These are functions of your code: read a mail, look up a booking, send a message. The model doesn't run them. It *writes* that it would like to run them, and your code decides.
3. **A loop.** The result of the tool goes back into the text the model reads, and the model chooses what comes next. And so on, until it answers without asking for a tool, or until your code says stop.

## What changes everything

In an ordinary program, you wrote the order of the steps. In an agent, the model chooses it while it runs. You gain flexibility: it copes with requests you never planned for. You lose predictability: it can read the wrong mail, stop too early, or try the same thing ten times.

The rest of this course is about keeping the flexibility without paying too much for the loss.

!trap "Agent" has become an advertising word. When someone shows you theirs, ask one question: who chooses the next step, the code or the model? If it's the code, it's a program with a model inside. Which is often a very good thing, by the way.

## The few words you need

- **LLM**: large language model. In this course, we just say "the model".
- **Context**: all the text the model reads at a given moment. What isn't in it doesn't exist for the model.
- **Harness**: all the code around the model: the loop, the tools, the rights, the memory. Agent = model + harness.

## Degrees of freedom
"Agent" isn't a yes or a no. It's a ladder, and each step adds freedom, so risk:

1. the model **answers**;
2. the model **chooses** between paths you wrote;
3. the model **calls tools** in a loop, and you approve;
4. it acts without asking, inside fixed limits;
5. it gives itself subtasks, for hours.

Most useful products are on steps 2 and 3. Going up a step has to be earned: you do it when the measurements are good on the step before.

!try Place these on the ladder: a spelling checker, a coding agent in your editor, automatic sorting of mail, a robot that answers customer reviews by itself.

!answer Spelling checker: 1. Sorting mail: 2, the folders already exist. A coding agent that asks before it writes: 3. The review robot: 4, and that's where to worry, because what it publishes is public and signed with your brand.

@links
- [Building effective agents](https://www.anthropic.com/research/building-effective-agents): the difference between a *workflow* and an *agent*.
- [ReAct](https://arxiv.org/abs/2210.03629): the research paper that made "reason, then act" popular.
- [LLM Powered Autonomous Agents, Lilian Weng](https://lilianweng.github.io/posts/2023-06-23-agent/): a long article from 2023 that splits an agent into planning, memory and tools.

? Who really runs the "send a mail" tool?
- The model | It only writes the name of the tool and its arguments.
+ Your code | The model asks, your code checks, then runs it. That's why you can say no.
- The company that provides the model | It only sends back the text of the model. Some tools run on its side, but not your mailbox.

? A program calls one model to summarise a text, then another to translate it, always in that order. Is it an agent?
- Yes, it uses two models | The number of models makes no difference.
+ No, it's a workflow | The order is written in the code. The model doesn't choose what comes next.
- Yes, since there's AI in it | A model inside a program isn't enough to make an agent.

? Why must the result of the tool go back into the context?
- To keep a record | A log would be enough for that.
- To train the model | The model learns nothing during the conversation.
+ Because the model only knows what it reads | Without the result in front of it, it can't choose the right next step.

# agent-or-not
title: Do you really need an agent?
short: Often, no. A single call or a path written in advance is faster, cheaper and easier to fix.

A colleague comes with an idea: "We need an agent that reads the invoices and puts them in the spreadsheet." Before writing any code, ask yourself: do the steps change from one invoice to the next? No. Read, extract, store. So a thirty-line program with *one* call to the model will do better, for much less money.

## The ladder

Start at the bottom, and go up only when the step below isn't enough, with numbers to show it.

| Step | Example | Who chooses what comes next |
|---|---|---|
| No model | Add up a total, check a date | The code |
| One call | Summarise a review, extract an amount | The code |
| A workflow | Sort a message, then answer according to its type | The code, with some steps done by the model |
| An agent | Find out why a customer never got their order | The model, at every step |
| Several agents | A search through a hundred sources at once | Several models |

## Good signs for an agent

- You can't write the steps in advance, because they depend on what is found along the way.
- You can **check** the result: a test passes, an account balances, a booking exists.
- A mistake can be repaired, or a person approves anything that can't be undone.
- The result is worth more than its price in time and money.

If the checking part is missing, be careful: nobody will know the agent is wrong.

## The sum that cools everyone down

Imagine an agent that gets each step right 95 times out of 100. Over ten steps in a row, it only gets to the end about 6 times out of 10. Move the sliders:

@demo reliability

That's why we shorten the paths, add checks along the way, and leave to the code everything the code can already do.

!job In an interview or in a meeting, start by defending the simplest solution. Saying "we don't need an agent here, and this is why" is far more reassuring than a diagram with six agents.

## Start low, climb with proof
A good way forward: first build the version **without AI**, even a poor one. It gives you three things: a mark to beat, a fallback, and a real understanding of the problem.

Then add a single call to the model, at the place where rules fail. Measure. If there are still cases where you have to search, try, go back, then an agent is justified, **for those cases**. The rest keeps using the short path.

It's sometimes called a funnel: rules handle 60%, a simple call 30%, the agent 10%. The bill and the breakdowns follow the same proportions.

!try A town hall receives 500 requests a day. Many ask for the opening hours. Draw the funnel.

!answer Floor 1: the opening hours clearly shown on the site, and an automatic answer if the message says "opening hours". Floor 2: a call that sorts the rest by department. Floor 3: an agent that can read an open file, for "where is my request?". Floor 4: a person. You build in that order, and stop when it's enough.

@links
- [Building effective agents](https://www.anthropic.com/research/building-effective-agents): start with the simplest solution, and the five workflow patterns.
- [OpenAI's practical guide](https://openai.com/business/guides-and-resources/a-practical-guide-to-building-ai-agents/): another way to decide when an agent is justified.
- [Agents Course, Hugging Face](https://huggingface.co/learn/agents-course): the first unit goes through these questions step by step.

? You have to extract the name and the amount from a thousand similar invoices. What do you choose?
+ One call to the model per invoice, then a check by the code | The steps never change: no need for the model to choose what comes next.
- An agent with a "read invoice" tool | It would do the same thing, but slower, dearer and less regular.
- Three agents that vote | First measure whether a single call is enough.

? Each step succeeds 90% of the time. What's the rough chance of getting five steps in a row right?
- 90% | That would be true of a single step.
+ 59% | 0.9 multiplied by itself five times gives about 0.59.
- 45% | Probabilities are multiplied, not subtracted.

? Which sign should make you hesitate most before building an agent?
- The task has more than three steps | An agent can do many more.
+ Nobody can check whether the result is right | Without a check, mistakes go unseen and pile up.
- The task changes from case to case | That's actually a good reason to choose an agent.

# before-you-start
title: What to know before you start
short: Python, HTTP, JSON, Git, a little SQL. You don't need to be an expert, or to know the maths of machine learning.

This course assumes you can already program a little. Not like an expert: enough to read a function, change it, and find out why it crashes. Here is the honest list, with what you should be able to do for each point.

## The minimum

| Subject | You're ready if you can… |
|---|---|
| Python | write a function, a simple class, a `try/except`, and read a file |
| JSON | read a nested object and fix one comma too many |
| HTTP and REST APIs | send a `POST` with a header, and say what 200, 401, 429 and 500 mean |
| Terminal | move to a folder, run a script, set an environment variable |
| Git | make a branch, a commit, a pull request, and undo a mistake |
| SQL | write a `SELECT` with a `WHERE` and a join |

TypeScript is the second language of the job, mostly for web products. The ideas of this course are exactly the same there.

## The moves to know by heart

The terminal and Git, to try an idea without breaking anything:

```sh
git switch -c trial            # a branch of its own
git diff                       # read what changed
git add -p                     # choose what you keep
git commit -m "Limit to 8 turns"
git restore agent.py           # throw away a change you haven't saved
```

You'll use them even more with a coding agent: it writes fast, and `git diff` is how you check its work.

And an HTTP request, since nearly all models and tools go through one:

```sh
curl -i https://api.example.com/bookings -H "Authorization: Bearer $API_KEY" -H "Content-Type: application/json" -d '{"guest": "Nora", "nights": 2}'
```

An address, a method (`GET` to read, `POST` to create), headers, a body in JSON, and a code in return: 2xx is fine; 4xx, there is a problem with your request; 5xx, it's their server.

## What becomes useful very soon

- **Async code.** An agent spends its time waiting: for the model, an API, a database. With `asyncio` or threads, it waits for ten things at once instead of one after the other.
- **Types.** Describing the shape of your data (`pydantic` in Python, `zod` in TypeScript) saves you half of the surprises, since the model hands you JSON.
- **Docker.** To lock up the code the agent runs, and to ship your own.
- **Tests.** `pytest` is enough. You'll test your code on one side, and the behaviour of the model on the other.

## What you don't need

Derivatives, backpropagation, PyTorch. It's fascinating, and one day it will help you read a paper. But nobody will ask you to train a model to build an agent that books trains.

!trap Don't wait until you "know everything" before you start. The right order: run [[first-call|your first call]] today, and come back to fill the gaps when they get in your way.

## One rule from now on: keys

An API key is a password that costs money. It goes in an environment variable or a secret store. Never in the code, never in Git, never in the prompt. If it leaked, you don't delete it: you revoke it and create another one.

```py
import os

key = os.environ["API_KEY"]  # crashes at once if it's missing, and that's on purpose
```

## Checking your setup
Many people give up on the first day because of an installation, not because of the subject. Do these checks before going further:

```sh
python --version
git --version
ollama --version
```

If a command can't be found, the program isn't installed, or the terminal doesn't know where it is (the `PATH` variable). Close and reopen the terminal before searching further: half the time, that's the solution. For everything else, the chapter [[how-to-use-this|Skills on the side]] takes up each point.

!try Without help, write a program that reads a text file and prints the three most frequent words. Put it in a Git repository, with two commits.

!answer If you manage in less than an hour, start the chapter about models. If you're stuck on Python, read [[python-you-need]]. If you're stuck on commits, read [[git-and-github]]. And if everything is new, do those two lessons before going on: the course will be much more pleasant.

@links
- [The official Python tutorial](https://docs.python.org/3/tutorial/)
- [Pro Git](https://git-scm.com/book/en/v2): the reference book, free.
- [MDN: HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP): methods, headers, status codes.

? The server answers 429. What does it mean?
- The key is wrong | That would rather be 401.
+ Too many requests, slow down | You wait a little, then try again. There's a whole lesson about it.
- The address doesn't exist | That would be 404.

? Your API key went out in a public commit. What do you do first?
- Delete the commit | Bots read public repositories all the time: it has already been copied.
+ Revoke the key and create another one | It's the only thing that makes it useless. Cleaning the history comes later.
- Make the repository private | Too late, for the same reason.

? Why does async code matter so much for agents?
+ Because an agent spends most of its time waiting for answers | You can wait for ten answers at once instead of one by one.
- Because the model thinks faster | The speed of the model doesn't change.
- Because Python requires it | You can write an agent perfectly well without it.

# first-call
title: Your first call to a model
short: Install a free model on your computer, send it a message, and look at what it uses.

Every example of this course runs on your own machine, with no key and no bank card. We use [Ollama](https://ollama.com), a small program that runs open models on your computer and talks to them over HTTP.

## Install

1. Download Ollama from [ollama.com](https://ollama.com) and start it.
2. In a terminal, get the model we use everywhere on this site (6.6 GB):

```sh
ollama pull qwen3.5:9b
```

With less than 8 GB of memory, take a smaller model and change its name in the `MODEL` variable. It will be wrong more often, which teaches you a lot.

## The file that talks to the model

One function, for the whole course. It sends the entire conversation and returns the message of the model. No library: you can see exactly what goes out.

@code llm.py

## And the call

@code first_call.py

Here is what qwen really answered:

```out
Bread rises because yeast consumes sugars in the dough and releases carbon dioxide gas, which gets
trapped in the gluten network to create airy pockets that expand during baking.
(32, 33)
```

The last two numbers matter most for what follows: **32 tokens read, 33 written**. That's what fills up the memory of the model, and what a provider bills you for. The [[tokens|lesson on tokens]] explains where they come from.

## What about a paid model?

Same idea, another address. Every provider takes a list of messages and returns a message, with a few different field names. When you need one:

- read the provider's quickstart page, on the day: model names change several times a year;
- set a spending limit in the console **before** the first call;
- keep your `chat` function as the only way in. The day you change models, you change one file.

!job A serious project keeps the call to the model in a single place, as here. That's where you'll later add the retries, the traces and the cost.

## Opening the box
Print **the whole** answer, not only the text. You'll nearly always find the same things, whoever the provider is: the message, the number of tokens read and written, the **stop reason**, and the name of the model.

The stop reason is the most neglected. "It finished", "it reached the length limit" and "it's asking for a tool" are handled in three ways. A program that doesn't look at it shows sentences cut in half without noticing.

From now on, get used to writing in a log, for each call: the date, the model, the tokens, the time it took, the stop reason.

!try Make the same call ten times, exactly the same. Compare the ten answers and the ten durations. What changes?

!answer The text changes nearly every time. So does the duration, above all for the first call, which has to load the model into memory. The tokens read are identical. You've just seen the first lesson of the job: same input, different outputs. So you'll always have to judge on several trials.

@links
- [The Ollama API](https://docs.ollama.com/api): every field of the request and the answer.
- [The code of the course](https://github.com/kalmossa/you-are-the-agent/tree/main/course/code): all the files, ready to run.

? You make exactly the same call again. Does the model remember the first one?
- Yes, within the same session | There is no session: each call starts from nothing.
+ No, it only reads the messages sent this time | For it to "remember", your code must send the whole conversation again.
- Yes, if the model is local | Local or remote, it's the same.

? Why send all your calls to the model through a single function?
- To go faster | It makes no difference to speed.
+ To change models, or add retries and traces, in one place | The rest of the code stays as it is.
- Because Ollama requires it | You could call the address from anywhere.

? Your call function returns the answer, then (32, 33). What do these two numbers mean?
- 32 seconds and 33 words | They're tokens, not time or words.
+ 32 tokens read and 33 written | Those two numbers make the bill and fill the window.
- 32 tries, 33% of them right | There was only one call.
