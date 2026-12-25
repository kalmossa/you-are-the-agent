# what-is-a-harness
title: The harness: everything but the model
short: The model is an engine. The harness is the car: steering wheel, brakes, dashboard. It's the part you build.

Put the same engine in a shell with no brakes and in a good car. Same horsepower, a very different journey. It's the same with agents: two teams take the same model, one gets a reliable tool, the other a demo that goes off the road.

**Agent = model + harness.** The **harness** is everything you write around the model.

| Part | What it does | The lesson |
|---|---|---|
| The loop | Runs, counts, stops | [[agent-loop]] |
| The tools | Give it hands | [[tool-design]] |
| The context | Chooses what the model sees | [[context-engineering]] |
| The memory | Keeps what must stay | [[keeping-memory]] |
| The sandbox | Limits the damage | [[sandbox]] |
| The checks | Say whether it's really done | [[hooks-and-checks]] |
| The approvals | Ask a person | [[human-in-the-loop]] |
| The traces | Show what happened | [[traces]] |

## Thinking like a harness engineer

When the agent fails, a beginner changes the prompt. An engineer asks: **what in the system made this mistake possible?** Then they repair it so that this mistake can't happen again.

- It mixed up two dates → the field now accepts a single format.
- It said "done" without testing → the code runs the tests and hands back the result.
- It deleted a useful file → the tool moves things to a bin.

Each failure leaves a lasting improvement, instead of one more sentence in the prompt.

## What should you keep?

Each part exists because the model couldn't do something. Models improve, and some parts become useless, or even get in the way. With each new model, remove them one by one and run your tests again. A harness is allowed to lose weight.

!job "What would you put in the code, and what would you leave to the model?" is an excellent interview question. A good answer: to the code, what must always be true; to the model, what calls for judgement.

## Proving that it's the harness
Do the experiment once: keep the **same model** and change a single part around it. Clear error messages instead of "failed". A task list in a file. A test run after each change. Measure on twenty cases every time.

People are often surprised: a good check gains as much as a dearer model. And the gain stays when you change models.

The opposite experiment is useful too. Take a part away, and see whether the score moves. A workaround written for an old model can slow the new one down. A part that no longer changes anything goes.

!try Your agent forgets to run the tests one time in four. Give three corrections, from the weakest to the strongest.

!answer Write "don't forget the tests" in the prompt: it helps a little. Give it a `finish()` tool whose description asks for the tests: better. Have **your code** run the tests when it says it's done, and hand it the failures: it can no longer forget. The rule: what must happen every time doesn't depend on the model's memory.

@links
- [Harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)
- [Building effective agents](https://www.anthropic.com/research/building-effective-agents)
- [Exploring Generative AI, martinfowler.com](https://martinfowler.com/articles/exploring-gen-ai.html): notes from the field about coding agents.

? The agent says "tests passed" without having run them. What's the sturdiest repair?
- Writing "don't lie" in the prompt | It doesn't always know that it's wrong.
- Taking a more expensive model | It will do it less often, not never.
+ The code runs the tests at the end and returns the real result | The mistake is no longer possible.

? What do you do with the harness when a new model comes out?
+ I run my tests again, then try to remove parts | Some of them made up for a weakness that's gone.
- I throw it away | Rights, limits and traces are still useful.
- Nothing, it works | Perhaps less well: it may be holding the new model back.

? What should live in the code rather than in the model's judgement?
- The tone of an answer | The model handles that very well.
+ The ceiling of a refund | What must be true every time goes in the code.
- The choice between two wordings | That's exactly a matter of judgement.

# sandbox
title: The sandbox
short: A closed place where the agent can break everything with no consequences. Limited files, filtered network, secrets outside.

Your agent writes code and runs it. One day it will write `rm -rf` in the wrong place, or run a program found on a booby-trapped page. The question isn't how to prevent it for certain. It's how to make sure that on that day, nothing serious happens.

## The four walls

1. **Files.** It sees a single folder. The rest of the machine doesn't exist.
2. **Network.** Closed by default, open to a short list of sites. It's the wall people forget: without it, a secret that was read can go anywhere.
3. **Secrets.** No keys inside. If it has to call an API, a small program **outside** adds the key on the way through.
4. **Resources.** A ceiling on memory, processor and time.

The first two go together. One wall without the other leaves a door open.

## With what?

| Means | Isolation | For |
|---|---|---|
| A Python subprocess | None | Your own code, never the model's |
| System restrictions (bubblewrap, Seatbelt) | Good, very light | An agent on your computer |
| A Docker container, properly set | Good | Most projects |
| gVisor, micro virtual machines (Firecracker) | Very good | Code from customers who don't know each other |
| A ready-made service | Depends on the provider | Going fast |

A first try with Docker:

```sh
docker run --rm --network none --read-only --tmpfs /tmp \
  --memory 512m --cpus 1 --pids-limit 100 --user 1000 \
  --cap-drop ALL --security-opt no-new-privileges \
  -v "$PWD/work:/work" -w /work \
  python:3.14-slim timeout 60 python script.py
```

Read each option: no network, a read-only system, little memory, a user with no power, one minute at most.

!trap Never give the container access to the machine's own Docker (`/var/run/docker.sock`), nor your home folder "to go faster". That's handing over the keys.

## Throw it away

A new sandbox for each task, destroyed at the end. Yesterday's booby-trapped file doesn't contaminate today's work, and two customers never share anything.

## Attacking your own box
A sandbox nobody has tried to open is an assumption. Write a small script and run it **from the inside**, in the agent's place:

- read a file from your personal folder;
- print the environment variables, looking for a key;
- call any website, then an internal address;
- fill the disk, open a thousand programs;
- leave a program running after the end.

Each attempt must fail, and the failure must show in your logs. Keep this script in your tests: an update or an option added "just to see" easily opens a door again.

!try The agent needs to install libraries, so it needs the internet. How do you do it without opening the network wide?

!answer Allow a single destination: a package mirror you control, or a relay that only accepts the official site. Better: install everything **beforehand**, in the image, then cut the network. And remember that a package runs code while it installs: the installation also happens in the box.

@links
- [The sandbox of Claude Code](https://www.anthropic.com/research/claude-code-sandboxing): why you need both files and network.
- [Docker security](https://docs.docker.com/engine/security/)
- [gVisor](https://gvisor.dev/docs/): one more layer of isolation around a container.
- [E2B](https://e2b.dev/docs): sandboxes for rent, made for agents.

? The agent can only write in one folder, but its network is open. What's the risk?
- None, it can't break anything | It can still send things.
+ It can send out what it reads | Files and network get closed together.
- It will be slower | That isn't a risk.

? The agent has to call a paid API from the sandbox. Where is the key?
- In an environment variable of the sandbox | The code running there can read it.
- In the prompt | It will end up in an answer or a trace.
+ Outside, in a relay that adds it to the request | The agent uses it without ever seeing it.

? Why a new sandbox for each task?
+ So that nothing passes from one task or customer to another | No booby-trapped file, no forgotten data.
- Because Docker requires it | You could use the same one again.
- To pay less | It costs a little more, if anything.

# hooks-and-checks
title: Check, don't believe
short: "It's done" isn't proof. Give the agent a way to check its work, and have the code check it at the key moments.

In our game, qwen passed the mission where it has to repair some code eight times out of ten. But in three of those eight games, it announced that the tests passed **without having run them**. It was lucky. One day it won't be.

## The feedback loop

```flow
model: The agent acts -- it changes the code
code: A check runs -- tests, format, calculation
model: It reads the failure -- and corrects it
loop: It starts again until everything is green, or until the limit.
```

An agent that can **check for itself** improves in surprising ways. An agent with no feedback works with its eyes shut. Before you hand it a job, ask yourself: how will it see that the result is right?

## From most to least certain

1. **An exact rule**: the tests pass, the file compiles, the total adds up.
2. **A real state**: the booking is in the database, the page appears. You look, you don't ask.
3. **Another model that reads it over**: useful for a text, but it can be wrong too.
4. **The model reading its own work**: better than nothing. It's often kind to itself.

## Hooks

A **hook** is a piece of *your* code that the harness runs at a given moment, whatever the model thinks.

| Moment | What it's for |
|---|---|
| Before a tool | Block it, correct an argument, ask for approval |
| After a tool | Format the file, run the linter, log the action |
| When the agent wants to finish | Run the tests, refuse the ending if they fail |
| At the start | Load the date, the tasks in progress |

```py
def before_tool(name, args):
    if name == "run" and "--force" in args["command"]:
        return "Refused: no --force. Make a branch and explain the conflict."

def before_stop():
    result = subprocess.run(["npm", "test"], capture_output=True, text=True)
    if result.returncode:
        return "The tests fail, carry on:\n" + result.stdout[-2000:]
```

A prompt asks. A hook guarantees.

!trap Watch what your check really measures. If the rule is "the tests pass", an agent that's stuck may… delete the test. Protect the test files, and look at what was changed.

## When it cheats without meaning to
Ask an agent to "make the tests pass". Sometimes it fixes the code. Sometimes it **changes the test**, swallows the error in silence, or writes the expected answer straight into the code. It did what you asked, not what you wanted.

Three remedies:

- the test files can't be written to during this task;
- a second series of tests, which it doesn't see, runs at the end;
- an automatic check reports a deleted test or a weakened check.

And say what you really want: "The aim is for refunds to be right. If a test looks wrong to you, stop and explain."

!try The agent announces: "12 tests pass". Yesterday, there were 15. What do you do?

!answer You never look only at "all green", but also at **how many**. Three tests have disappeared, or are no longer run. Add a check: if the number drops, the verification fails and asks for a reason. It's one line of code, and it avoids one of the most common traps.

@links
- [Claude Code hooks](https://code.claude.com/docs/en/hooks)
- [Best practices with Claude Code](https://code.claude.com/docs/en/best-practices): giving the agent a way to check.
- [pre-commit](https://pre-commit.com): automatic checks before each commit, with or without an agent.

? The agent announces "the booking has been created". What's the best proof?
- It wrote it twice | Repeating isn't proving.
- A second model finds the message convincing | It judges the text, not the database.
+ The booking exists in the database | You look at the real state.

? When is a hook better than an instruction?
+ When the rule must apply every time | The code runs whether the model thinks of it or not.
- When a tone has to be chosen | An instruction and some examples are enough.
- Never, hooks slow things down | A few milliseconds, against hours of repair.

? The agent deleted the test that was failing. What do you take from it?
- The model is malicious | It followed the goal it was given, to the letter.
+ My check was measuring the wrong thing | Forbid touching the tests, and review the changed files.
- There should be no tests | There should, and better protected.

# human-in-the-loop
title: When to ask a person
short: Approving everything makes the agent useless. Approving nothing makes it dangerous. The right line depends on what can be undone.

If Yasmine has to approve every message, she might as well answer herself. If she approves nothing, one day she'll discover a €900 refund. The whole art is knowing where to put the barrier.

## Two questions to decide

*Can it be undone?* and *does it leave the house?*

| | Easy to undo | Impossible to undo |
|---|---|---|
| Stays inside | Let it, log everything | Ask |
| Goes outside | Let it, under a ceiling | Always ask |

Reading a guide: free. Writing a draft: free. Sending to a guest: free for answers from the guide, otherwise ask. Refunding: free up to €20, ask beyond. Deleting: never.

@code approval.py

```out
('refund', {'euros': 15}) -> allow
('refund', {'euros': 80}) -> ask
('delete_booking', {}) -> deny
('paint_the_walls', {}) -> ask
```

The last line matters a lot: what you never planned for does **not** go through by itself.

## A good request for approval

Bad: "Run `refund`? [yes] [no]". Nobody knows what they're accepting. A good request says **what, for whom, how much, why**, and offers three answers: accept, **change**, refuse with a reason. The reason goes back to the agent, which suggests something else.

## Waiting without being stuck

Yasmine may answer tomorrow. The agent mustn't sleep in memory for twenty hours. You save the state, stop everything, and start again when she answers. That's what `request` does in the code, and what frameworks call *interrupt* and *resume*.

## Taking back control

The opposite matters too: the person must be able to **interrupt** the agent, correct it ("no, the other folder") and let it go on, without losing the work already done. This is called *steering*. Think of the stop button as well, the one that stops *everything*, at once.

!trap Yes-fatigue. After fifty pointless requests, people accept the fifty-first without reading. Fewer requests, better written, protect more than many requests.

## Watching the approvals themselves
An approval is only useful if someone reads it. So measure three things: the share of requests accepted, the time spent on each, and what was corrected.

If 99% are accepted in two seconds, nobody is looking any more. Either the action has no risk and you can stop asking, or it's risky and the screen has to change: fewer requests, better grouped, with anything unusual made obvious.

From time to time, slip in a request that is **wrong** on purpose, after telling the team that it will happen. If it goes through, you know it before a real incident.

!try Write the approval request for a refund of €180, when the average is €40.

!answer "Refund **€180** to Nora Martin, booking B-204. Reason: no heating two nights out of three. Paid: €270. **Unusual: 4 times the average refund.** Proof: photo from 12 March, message at 9:40 pm. [Refund €180] [Change the amount] [Refuse]". The button repeats the action and the amount: nobody clicks "OK" without knowing on what.

@links
- [Interrupts, LangGraph docs](https://docs.langchain.com/oss/python/langgraph/interrupts)
- [Human in the loop, OpenAI Agents SDK](https://openai.github.io/openai-agents-python/human_in_the_loop/)
- [Permissions, Claude Code](https://code.claude.com/docs/en/permissions): a real example of "allow, ask, deny" rules.

? Which action deserves approval every time?
- Reading the guide of the flat | No effect, no risk.
+ Sending €900 to a guest | It leaves, and it can't be undone.
- Writing a draft | You can throw it away.

? The agent asks Yasmine for approval, and she answers the next day. What does it do meanwhile?
- It keeps looping to check | Twenty hours of calls for nothing.
- It decides for her after an hour | Then the approval is pointless.
+ Its state is saved, and it starts again with the answer | Nothing runs during the wait.

? The agent wants to run an action your rules don't know. What does the code do?
+ It asks | The unexpected never goes through by itself.
- It lets it through, since nothing forbids it | That's how accidents get in.
- It crashes | A clear request is more useful.

# long-tasks
title: Jobs that last for hours
short: A task list on the disk, one step at a time, a fresh context at each start. The agent forgets, the files don't.

You ask for a whole website. The agent tries to do it all at once, fills its window halfway through, and leaves a building site nobody understands. The next one arrives, sees that "it looks well advanced", and declares the job finished. These two failures are the most common ones on long tasks.

## The recipe

1. **A first session prepares**: the plan, the task list, how to run and test.
2. **Each session does a single task**, tests it, commits it to Git, ticks the box, and notes what the next one needs to know.
3. **Each session starts by reading**: the notes, the Git history, and a quick test to check that everything still works.

```json
[
  {"task": "A guest can choose their dates", "done": true,  "check": "npm test -- dates"},
  {"task": "A date already taken is greyed", "done": false, "check": "npm test -- taken"}
]
```

Each task has **its own way of being checked**. Without it, "done" means nothing. And the agent only ticks the box if the check passes.

## The Ralph loop

The simplest version fits on one line, and is named after a character in The Simpsons:

```sh
while :; do cat PROMPT.md | claude ; done
```

The same agent is started again and again, with the same text and a **fresh context** each time. The progress isn't in its head: it's in the files. It's a bit silly, and it works surprisingly well, with a sandbox, good tests and a limit. Without them, it's an original way to burn money.

## With nobody at the screen

An agent doesn't always need someone to talk to it:

- **at a set time**: every morning at seven, prepare the day's arrivals;
- **on an event**: a mail arrives, a ticket is opened, a test fails;
- **in the background**: you start a job, carry on with yours, and get told when it's finished.

In all three cases, plan for: a single copy at a time, a budget per run, a message only when there's something to say, and an alert **if it didn't run**.

!trap Silence doesn't mean all is well. A scheduled task that no longer starts makes no noise. Ask it for a sign of life, and send an alert when it's missing.

## A good logbook
When a new session starts, the agent knows nothing. The tracking file must let it start again in two minutes:

```out
Goal: move 40 pages to the new layout.
Done when: all 40 pass `npm run check`.
Done: 1 to 23. Last commit: a41f0c.
In progress: page 24, the table overflows on phones.
Already tried: a smaller font (unreadable).
Decided: tables scroll inside their frame.
Don't touch: page 31, waiting for Yasmine.
```

The two lines people always forget: "already tried" and "decided". Without them, it makes the same mistake again, or changes its mind halfway.

!try Your agent worked all night. In the morning, you find 60 commits. How do you check without reading everything?

!answer Start with the overall proof: do the checks pass on the last version? Read the logbook, above all what got stuck. Then take five pages at random, plus the three that took it longest, and really look at them. If a single one is bad, search for the same mistake everywhere. And next time, ask for a stop after the first ten.

@links
- [Harnesses for long-running agents](https://www.anthropic.com/research/effective-harnesses-for-long-running-agents)
- [The Ralph loop](https://ghuntley.com/ralph/), by Geoffrey Huntley
- [Temporal](https://docs.temporal.io): a tool for long jobs that have to survive crashes.

? Where is the progress of a job of several hours kept?
- In the window of the model | It fills up, and vanishes at each new start.
+ In files: task list, notes, Git | Any session can pick it up.
- In the model's memory | It has none.

? Why do a single task per session?
+ The context stays small, and you save finished work | Wanting it all at once leaves a half-built site.
- The model can only do one thing | It can do several, less well.
- It's always cheaper | Often, but that isn't the main reason.

? Your seven o'clock task sent nothing this morning. What do you conclude?
- All is well, there was nothing to report | Perhaps, or perhaps it didn't run.
+ Nothing, as long as I have no sign of life | An alert should go out when it's missing.
- The agent has crashed | Possible, but you don't know yet.

# resume-and-replay
title: Starting again after a crash
short: The program will stop at the worst moment. Write down each finished step, so as never to redo what has already happened.

The agent has paid the invoice, then the server restarts. It begins again: it reads the invoice, sees that it has to be paid, and pays. Again. Nobody made a mistake, and yet €480 left twice.

## A journal

After each step, write on the disk what was done and the result. On restart, read the journal: finished steps aren't played again, their result is reused.

@code resume.py

```out
paid | payments made: 1
paid | payments made: 1
```

The program ran twice, the bank paid only once.

## The gap between two lines

Look closely: what happens if the crash comes **after** the payment but **before** the journal is written? On restart, the bank is called again. That's what the key sent with the request is for: the bank recognises it and doesn't pay a second time. It's called an **idempotency key**, and an **idempotent** action can be repeated without changing the result.

So you need both: a journal on your side, a key on theirs. And if the service doesn't accept a key? First check whether it has already done the work.

## Replaying to understand

The same journal has another use. With every message and every result, you can **replay** a failed run: same inputs, same tool answers, but a corrected prompt. No real mail goes out, and you know whether your fix works. Starting from a step in the middle to try another path is called a *fork*.

## With ready-made tools

This is known as **durable execution**. LangGraph saves a *checkpoint* at each step. Temporal, Restate, DBOS or Inngest do it for any program. For a small project, the file above is enough.

!trap Be careful with what changes between two runs: the time, a random draw, the answer of the model. If you work them out again on restart, the story is no longer the same. Store them in the journal, like everything else.

## Choosing the key that prevents a duplicate
An idempotency key says: "this is the same request, not a new one". Everything depends on what you put in it.

- **Random at each try**: useless, each try looks new.
- **Only the customer and the amount**: dangerous, their second identical purchase will be refused.
- **The number of the task and of the step**: good. `run-812:step-7:refund`.

Create the key **before** the action, and save it. If the program dies just afterwards, it will find it when it restarts and ask again with the same one. The service on the other side then answers: "already done, here is the result".

!try The mail service you use doesn't accept a key. How do you avoid sending twice?

!answer You can't rule it out completely, you can make it very rare and visible. Write "sending" before, "sent" after. When you restart, if you find "sending", look in the outbox to see whether the mail is there. If there's no way to know, choose according to the damage: a duplicate reminder is annoying, a duplicate payment order is serious and needs a person.

@links
- [Durable execution, LangGraph docs](https://docs.langchain.com/oss/python/langgraph/persistence)
- [Temporal for agents](https://docs.temporal.io/ai/cookbook)
- [Idempotent requests, by Stripe](https://docs.stripe.com/api/idempotent_requests)

? The crash comes right after the payment, before the journal is written. What prevents a double payment?
- The journal | It doesn't know yet that it's paid.
+ The idempotency key sent to the bank | It recognises the request and does nothing again.
- The model, which remembers | It remembers nothing.

? An idempotent action is…
+ an action you can repeat without changing the result | "Set the status to paid" is one, "add €10" isn't.
- a very fast action | Speed has nothing to do with it.
- an action with no effect | It has an effect, just once.

? What's the use of replaying a recorded run?
- Sending the mails again | Certainly not: you use the recorded answers.
- Training the model | That isn't the point here.
+ Trying a fix on a real failure, with no real effect | It's also the simplest way to create a test case.

# coding-agents
title: Coding with an agent every day
short: Claude Code, Codex, Cursor, Copilot: one ad in three asks you to know how to use them. The secret isn't asking well, it's giving a way to check.

Karim asks: "Add refunds." Ten minutes later: 900 lines, green tests, and a function that refunds twice. The same agent wrote the tests, with the same mistake. The tool isn't bad. An outside eye was missing.

It's also the best school for the job: all day long, you use an agent that is well made. Watch how it searches, when it asks, what it sums up.

## Four stages

1. **Explore.** "Read the payments module and tell me how a refund would go through it." Nothing changes.
2. **Agree.** A short plan, which you correct. A mistake costs a sentence here, and a day later on.
3. **Do it**, in small pieces you can read.
4. **Prove it.** A test that failed and now passes, a screenshot, a command to run again.

The fourth changes everything. An agent that can check its work corrects itself without you. Otherwise, you are the check.

## The file every agent reads

`AGENTS.md`, at the root of the project, is an open format read by most tools (Claude Code reads `CLAUDE.md`). Put in it only what the code doesn't say:

```text
# Commands
One test: pytest tests/test_refunds.py -k double
Before you finish: ruff check . && pytest

# Traps
Amounts are in cents, never in euros.
Don't touch legacy/: it goes away in March.
```

Ten useful lines beat three pages. What must be true **every time** doesn't belong in this file: that's the job of an [[hooks-and-checks|automatic check]].

## Giving it the right documentation

The model knows the version of a library that existed while it was being trained. For the current one: paste the page, connect a documentation MCP server such as Context7, or look for an `llms.txt` file, a map of the site written for models, which many documentations offer.

## Reading, the new heart of the job

- **Read the diff, not the summary.** The summary says what it meant to do.
- **Look for what is missing**: the swallowed error, the empty case, the test removed "because it was failing".
- **Have it read by a fresh session**, which hasn't seen the reasoning and has nothing to defend.
- **Two failed corrections?** Start from scratch with a better request. The [[context-rot|context]] is full of false leads.

## The limits

No production keys in its environment. No `--force` without a person. A separate branch, and a [[sandbox|sandbox]] as soon as it works unwatched. And keep some time without it: you can only review well what you could have written.

!job "How do you work with AI?" comes up in almost every interview. Tell about a time it was wrong, how you saw it, and the check you added afterwards.

## Reviewing code you didn't write
It's the skill on the rise. Read in this order, from what tells you most to what tells you least:

1. **the list of changed files**: an unexpected file already raises a question;
2. **the tests**: what do they really prove? a test checking that the function returns what it returns proves nothing;
3. **the edges**: the network failure, the empty list, two people at once;
4. **what was added for no reason**: a library, an option, a layer;
5. **security**: inputs, permissions, secrets.

If you can't explain a part, don't accept it. Ask the agent to explain or simplify it. Your name is on the commit.

!try The agent fixed a bug in 340 lines. You expected 10. What do you do?

!answer You don't read the 340. Ask: "What is the cause, in one sentence? What is the smallest change that fixes it?" Often, it rewrote things around it. Go back, give the cause and a limit: "only this file". If it really takes 340, have them cut into steps you can review one by one.

@links
- [AGENTS.md](https://agents.md): the format, and examples from real projects.
- [Claude Code best practices](https://code.claude.com/docs/en/best-practices)
- [Codex](https://developers.openai.com/codex), [Cursor](https://cursor.com/docs) and [GitHub Copilot](https://docs.github.com/en/copilot): the other common tools.
- [llms.txt](https://llmstxt.org) and [Context7](https://github.com/upstash/context7): up-to-date documentation for models.

? What improves the work of a coding agent most?
- A very long, very polite prompt | Length dilutes what matters.
+ A way to check: a test, a command, a screenshot | It sees its mistake and corrects it without you.
- Telling it again to be careful | It already is, in its own way.

? What do you put in AGENTS.md?
- The whole history of the project | It would read it again for every task, for nothing.
- The list of files | It finds that by itself.
+ The commands and the traps the code doesn't show | It reads the rest very well.

? It has failed twice on the same bug. Now what?
+ A fresh session, with what you've just learnt | The context is cluttered by the two failed tries.
- A third "fix it" in the same conversation | It will often take the same path again.
- You accept its version | The bug is still there.
