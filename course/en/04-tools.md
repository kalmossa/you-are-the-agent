# agent-loop
title: Build the loop yourself
short: Twenty lines of Python, no framework. Once you've written them, no tool of the trade will look like magic again.

Many people use agents for months without ever seeing the loop. Write it once. It fits on one screen.

@code agent.py | # 3. | if __name__

## What happens, in order

1. **Reason.** You send the messages and the list of tools. The model answers with text, or with a request for a tool.
2. **Act.** Your code runs the request.
3. **Observe.** The result is added to the list, and it starts again.

This rhythm is called *reason, act, observe*, or **ReAct**. The loop has two ways out: the model answers without asking for anything, or `max_steps` is reached.

## Watch it run

Here is a real run, played by qwen3.5:9b with the full file. Go step by step and watch the list of messages grow:

@demo loop

Look at the number of tokens read: 461, then 525, 603, 714. The model **reads everything again** at each turn. That's why one agent of forty steps costs far more than four agents of ten.

## Three details that matter

- **You keep the answer of the model as it is**, with its requests for tools, before adding the results. Otherwise it sees results without knowing who asked for them.
- **An error doesn't crash the loop.** It becomes a result, which the model reads and corrects.
- **The step limit is in the code**, not in the prompt.

The whole file is 70 lines long: [agent.py](https://github.com/kalmossa/you-are-the-agent/blob/main/course/code/agent.py). Run it, then break it: remove a tool, set `max_steps=2`, write a bad description. You'll learn more in ten minutes than from three tutorials.

!job "Write me an agent loop on the board, without a library" is a real interview question. Practise writing it again from memory.

@links
- [ReAct](https://arxiv.org/abs/2210.03629): the original paper.
- [Tool calling with Ollama](https://docs.ollama.com/capabilities/tool-calling)

? What are the two normal ways out of an agent's loop?
+ The model answers without asking for a tool, or the step limit is reached | The first is the normal end, the second protects your bill.
- The model says "I'm done", or the tool fails | A failure is a result like any other: the model can try again.
- The user closes the page, or the server restarts | Those are accidents, not a way to design the loop.

? A tool raises an exception. What does a good loop do?
- It stops and shows the error | The agent gets no chance to correct itself.
+ It gives the error back to the model, as a result | It can fix an argument or try another way.
- It skips the call and goes on | The model would wait for a result that never comes.

? Why does the number of tokens read go up at each step?
- The model is learning | It learns nothing during a conversation.
- The tools get longer | Their descriptions don't change.
+ The whole conversation is read again, with one more result each time | That's what makes a long agent expensive.

# tool-calling
title: How a model calls a tool
short: It doesn't. It writes a request in JSON, and your code decides what to do with it.

The words "tool call" fool everyone at first. You picture the model logging in to your mailbox. In truth, it writes a small, tidy text: "I would like `read_mail` with `number = 1`". The rest is up to you.

```flow
code: You send -- the messages and the list of tools
model: It writes a request -- a name and some arguments
code: You check, you run it -- or you refuse
tool: You return the result -- with the number of the call
```

## What you send

Each tool has a name, a description and the shape of its arguments, in JSON Schema:

```json
{
  "name": "read_mail",
  "description": "Reads one mail.",
  "parameters": {
    "type": "object",
    "properties": {
      "number": {"type": "string", "description": "Number of the mail, given by list_mails"}
    },
    "required": ["number"]
  }
}
```

## What you receive

```json
{"id": "call_a8dqedlu", "function": {"name": "read_mail", "arguments": {"number": "1"}}}
```

The `id` links the result to the right request. Depending on the API, the arguments arrive as an object or as JSON text to decode.

## The choices you have

A setting, often called `tool_choice`, tells the model what it may do:

- **auto**: it decides. That's the normal case.
- **none**: no tool this time. Useful to force a conclusion.
- **required** or **any**: it must call one, whichever it likes.
- **a given tool**: it must call that one. It's another way to get a structured output.

!trap The arguments come from a model, so treat them like a form filled in by a stranger. Is the amount positive? Is this file really in the allowed folder? Does this booking belong to the person who is talking? The answer to the last question must **never** come from the model: take the identity from the session, not from the arguments.

@links
- [Using tools, Claude docs](https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview)
- [Function calling, OpenAI docs](https://developers.openai.com/api/docs/guides/function-calling)
- [Understanding JSON Schema](https://json-schema.org/understanding-json-schema)

? The model asks for `delete_file("/etc/passwd")`. What happens?
- The file is deleted | Nothing happens until your code does something.
+ Nothing, unless your code accepts it and runs it | This is the moment to check the path and refuse.
- The provider blocks the request | It doesn't know your files. That's your job.

? What is the `id` of a call for?
- Billing | The bill counts tokens.
+ Linking each result to the request that caused it | Essential as soon as there are two calls at once.
- Identifying the user | You know the user from their session.

? The `my_bookings` tool has a `user_id` argument that the model fills in. What's the problem?
+ The model can ask for someone else's bookings | Take the identity from the session, and remove this argument.
- It should be a number, not text | The type isn't the real danger.
- None, the model knows who is talking | It believes what it's told: "I'm customer 42".

# tool-design
title: Designing good tools
short: A tool is an interface for someone who only has its name and its description. Look after both, and make few of them.

You've spent hours making a screen clear for people. The model sees no screen: it has a name, two lines of description and some fields. If they're vague, it will call the wrong tool, and you'll blame the model.

## Before and after

```text
Name: get_data
Description: Gets the data.
Arguments: q (text)
```

```text
Name: search_bookings
Description: Finds bookings by the guest's name or by date.
  Use it when the guest hasn't given their number. If they have, use get_booking.
  Returns 10 results at most: number, name, dates. Doesn't return the door code.
Arguments:
  name (text, optional): family name, even incomplete. Example: "Mart"
  arrival (date, optional): day of arrival, YYYY-MM-DD. Example: "2027-03-14"
```

The second says **what it does, when to use it, when not to, what it returns**, and shows an example for each field.

## Rules that work

1. **One tool per intention, not per API route.** Your API may have `GET /users`, `GET /bookings` and `GET /payments`. The agent wants "everything I need to know about this guest". Make a single `get_guest` that brings the three together: fewer steps, fewer mistakes.
2. **Few tools.** Beyond thirty to fifty, the Claude docs warn that the choice gets worse. Two tools that look alike do more harm than ten very different ones.
3. **Names that speak.** `verb_object`, the same logic everywhere. With several services, a prefix: `calendar_search`, `mail_search`.
4. **Arguments that are hard to get wrong.** A closed list rather than free text. `check_in_date` rather than `date`. A full path rather than a relative one.
5. **Nothing useless in the answer.** "Nora Martin" helps the model, `usr_8f3a9c21` doesn't, unless it has to use it again.
6. **The effect in the description.** "Sends a real message, which can't be taken back."

!trap When you can't say in one sentence which of two tools to use, the model won't know either. Merge them, or rewrite both descriptions together.

!job To improve a tool, read ten runs where it was badly used, then ask the model itself: "here are the description and the mistakes, what is confusing?" It's surprisingly good at this. Then keep the version that raises your tests.

@links
- [Writing effective tools for agents](https://www.anthropic.com/research/writing-tools-for-agents)
- [Defining tools, Claude docs](https://platform.claude.com/docs/en/agents-and-tools/tool-use/define-tools)
- [Tools, MCP specification](https://modelcontextprotocol.io/specification/latest/server/tools): what a tool has to declare to work everywhere.

? Your API has twenty routes. How many tools do you give the agent?
- Twenty, one per route | It will need five calls in a row for a simple question.
+ A few, one for each thing the agent has to get done | Group what is always done together.
- Just one, `call_api(url)` | Too powerful, and the model will have to guess the addresses.

? The agent calls `search` when it should call `get_booking`. What do you fix first?
- The model, by taking a bigger one | Try what is free first.
+ Both descriptions: when to use one, when to use the other | The confusion nearly always comes from there.
- The temperature | It's probably low already.

? Which tool answer helps the model most?
+ "Nora Martin, arrives Saturday 14 March at 3 pm, has paid" | Useful words, nothing else.
- All 80 fields of the database, just in case | It will read them again at every step, and what matters gets lost.
- `{"uid":"8f3a9c21","st":3}` | It doesn't know what `st: 3` means.

# tool-results
title: Results and errors: what the tool answers
short: A good error says what happened and what to do next. A vague answer leads to a bad decision.

This is the trap that caught qwen ten times out of ten in our game. The agent pays an invoice. The bank doesn't answer. The tool returns… nothing. The agent thinks it didn't work, and pays a second time.

It isn't the model's fault. The tool didn't tell the truth, which was: "I don't know whether it went through".

## Three answers, not two

| Situation | Bad answer | Good answer |
|---|---|---|
| It worked | `ok` | Payment 7731 sent: €480 to Dupont, on 14 March |
| It didn't work | `Error 422` | Refused: the IBAN has 26 characters, it needs 27. Ask the supplier for it |
| Nobody knows | *(empty)* | No answer from the bank. The payment may have gone through: check with `list_payments` before trying again |

The third line is the one people forget, and it's the most dangerous.

## An error is a set of instructions

Compare:

```py
return "KeyError: 'B204'"
```

```py
return "No booking B204. Numbers have a dash, for example B-204. " \
       "If the guest doesn't know theirs, use search_bookings with their name."
```

With the second one, the model corrects itself at the next step. You've just avoided a wasted step, and probably an invented answer.

## Keep it short

A tool that returns 20,000 lines drowns the agent. Plan for:

- **a limit**, with the rest announced: "10 results out of 312. Add a date to narrow it down";
- **pages** or a filter;
- **a choice of detail**: a summary by default, everything on request;
- for very large results, **a file**: return the path and the first lines, and the agent will read what it needs.

## Don't hide what you don't know

"No results" can mean that it doesn't exist, or that the search failed. Say which. The same goes for a list that was cut: if you don't say so, the agent will think it has seen everything.

!trap An empty list returned instead of an error is behind many "the agent made it up" stories. It didn't make anything up: it was told there was nothing.

@links
- [Writing effective tools for agents](https://www.anthropic.com/research/writing-tools-for-agents): the part about answers and errors.
- [Handling tool calls, Claude docs](https://platform.claude.com/docs/en/agents-and-tools/tool-use/handle-tool-calls)
- [Tools, MCP specification](https://modelcontextprotocol.io/specification/latest/server/tools): how MCP returns a result, and how it reports an error.

? The payment service didn't answer. What should the tool return?
- Nothing | The agent will think it failed, and pay a second time.
- "Payment failed" | It may be false: the money may have left.
+ "Result unknown, check the list of payments before trying again" | The truth, and the next thing to do.

? The search finds 312 bookings. What does the tool return?
- All 312 | You fill the window with useless lines.
+ The first 10, saying there are 312 and how to narrow it down | The agent knows it hasn't seen everything.
- The first 10, without a word | It will think there are only ten.

? Which error helps the agent most to correct itself?
- "An error occurred" | It knows neither what nor why.
- The full Python traceback | Long, and mostly useful to you.
+ "The date must be YYYY-MM-DD. Received: 14/03" | It knows exactly what to change.

# parallel-calls
title: Several tools at once
short: When the calls don't depend on each other, run them together. Be careful with the ones that change something.

"What's the weather in Paris, Lyon and Lille?" Three calls of one second each. One after the other: three seconds, and three round trips to the model. Together: one second, and a single trip.

Most models can ask for several tools in the same answer. It's up to your code to run them in parallel.

@code parallel.py

```out
[{'role': 'tool', 'tool_call_id': 'c1', 'content': 'Paris: 12 °C'}, …]
1.0 s
```

## The rules

- **Return every result**, even those of the calls that failed, before you call the model again. Many APIs refuse to go on if one is missing.
- **Link each result to its `id`.** The quickest isn't always the first one asked for.
- **One failure mustn't stop everything.** Two cities out of three is already an answer.
- **Limit the number of calls at the same time**, or you'll be the one causing 429s.

## Read in parallel, write in turn

Reading ten files at once is no problem. But two actions that change the same thing can trip over each other: booking the last table twice, writing to the same file. A good habit: mark each tool "read" or "write", and only run the writes one by one.

!trap If call B needs the result of A, they aren't parallel. A hurried model will sometimes ask for both together, with an invented argument for B. Check the arguments, and return a clear error: "I first need the number returned by A".

## Helping the model do it

One sentence in the prompt is often enough: "when several reads are independent, ask for them in the same answer". And if a tool is nearly always called three times in a row, let it take a list: `weather(cities)`.

@links
- [Parallel calls, Claude docs](https://platform.claude.com/docs/en/agents-and-tools/tool-use/parallel-tool-use)
- [concurrent.futures](https://docs.python.org/3/library/concurrent.futures.html): simple threads in Python.
- [Function calling, Gemini docs](https://aistudio.google.com/docs/function-calling): parallel calls and calls in a row, with examples.

? Three independent searches take two seconds each. How long in parallel?
+ About two seconds | You wait for the slowest, not for the sum.
- Six seconds | That's one after the other.
- None, the model guesses them | It needs the real results.

? Out of three calls, one fails. What do you give back to the model?
- The two that worked | The third would have no answer, and many APIs refuse that.
+ Two results and one error, each with its `id` | The model decides whether to retry or do without.
- Nothing, start everything again | You lose two perfectly good results.

? Which calls do you avoid running together?
- Reading ten different files | No risk: nothing changes.
- Getting the weather of three cities | Three independent reads, that's perfect.
+ Two writes to the same file | One can wipe out the work of the other.

# kinds-of-tools
title: The toolbox of an agent
short: Search, code, databases, messages, files, a browser: what each family allows, and what it can break.

Nearly all the tools of an agent fall into seven families. For each one, a question is worth asking before you plug it in: what's the worst that could happen?

| Family | What it's for | The worst | The precaution |
|---|---|---|---|
| Web search | What is recent, with sources | A page holds hidden orders | Treat pages as text from strangers |
| API calls | Your services: calendar, payment, stock | An action done twice | Idempotency key, reduced rights |
| Database | Exact figures | `DELETE` with no `WHERE`, or a leak | Read-only account, limited queries |
| Code and terminal | Calculate, sort, test, automate anything | Anything at all | [[sandbox|A sandbox]] |
| Files | Read, write, keep notes | Overwriting the only copy | An allowed folder, backups |
| Mail, Slack, SMS | Warn people, answer them | A message to the wrong person | A draft, then approval |
| Computer and browser | Software with no API | A click in the wrong place | A separate session, allowed sites |

## Web search

Two moves: search, then open the interesting pages. Providers offer ready-made tools that run on their side. Ask for sources, and prefer official sites to copies.

## API calls

This is the most common family: a `create_invoice` tool that sends a request to your billing software. Four things to do in the code of the tool:

- **a time limit**, or a silent API blocks the whole agent;
- **a sorted answer**: the API returns 200 fields, the model needs five of them;
- **an error it can read**: "this invoice is already paid", not "409";
- **an address you set yourself**. A tool that accepts any address can read your internal network, or send your data elsewhere.

## The database

The model writes very good SQL. Give it the part of the schema it needs, not all two hundred tables. And above all, protect things **in the database**, not in the prompt:

```sql
CREATE ROLE agent LOGIN;
GRANT SELECT ON bookings, guests_public TO agent;
ALTER ROLE agent SET statement_timeout = '5s';
```

For questions that keep coming back, a precise tool (`revenue_by_month`) is safer than free SQL.

## Code and the terminal

It's the most powerful tool, because it replaces all the others. A model that has to add up 3,000 lines will get it wrong by reading them. If it writes three lines of Python, it will be right. It's also the riskiest family: never on your real machine without a sandbox.

For an agent, the terminal (often a tool called *Bash*) opens up everything that is installed: `grep`, `git`, `npm test`. Plan a time limit, an output that is cut when it's too long, and a list of allowed commands. Blocking "dangerous commands" one by one isn't enough: there is always another way to write the same thing.

## Files

Read, search, change, create. To change a file, ask for **the exact passage to replace** rather than the whole file: it's shorter, and a mistake shows. And check the path in the code, or `../../secrets.txt` gets out of the allowed folder.

```py
from pathlib import Path
ROOT = Path("work").resolve()

def safe(path):
    full = (ROOT / path).resolve()  # follows every ".." and shortcut
    if not full.is_relative_to(ROOT):
        raise PermissionError("This file is outside the work folder.")
    return full
```

## Mail, Slack, SMS

A message that is sent can't be taken back. So split it into two tools: `draft_message`, free to use, and `send_message`, which asks for approval or only accepts known recipients. Add a limit per hour. And remember that every message you **receive** was written by someone else: it can hold [[prompt-injection|a hidden order]].

## The computer and the browser

The agent looks at a screenshot, then clicks and types. It's slow, and less reliable than an API. Keep it for software that offers nothing else. In a browser, reading the structure of the page rather than a picture is often faster and more exact.

!job In order of preference: an API, then a command-line tool, then the browser, then the screen. The further down you go, the slower and more fragile it gets.

@links
- [Computer use, Claude docs](https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool)
- [Playwright MCP](https://github.com/microsoft/playwright-mcp): a browser for agents, which reads the structure of pages.
- [Tools offered by OpenAI](https://developers.openai.com/api/docs/guides/tools)
- [Bash tool, Claude docs](https://platform.claude.com/docs/en/agents-and-tools/tool-use/bash-tool): giving an agent a terminal, and the precautions.
- [Slack, developer docs](https://docs.slack.dev): to write to a team where it already is.

? An agent has to answer questions about sales, in SQL. What's the best protection?
- Writing "delete nothing" in the prompt | An instruction isn't a barrier.
+ A read-only database account | Even if it wanted to, it couldn't delete anything.
- Reading each query by hand | Impossible to keep up with a hundred questions a day.

? The agent has to work out the average of 3,000 amounts. What do you give it?
- The 3,000 lines in the context | Expensive, and the result will be approximate.
+ A way to run code | Three lines, an exact result.
- A bigger model | It's still worse at this than an addition done by a machine.

? An old program has no API and no command line. What's left?
- Nothing, it's impossible | There's still one way, a slower one.
+ The browser or the screen, in a separate session | That's exactly what it's for.
- Guessing what it contains | An agent that guesses makes things up.

# computer-use
title: Using a screen like a person
short: When software has no API, the agent can look at the screen, click and type. It's powerful, slow, and needs watching closely.

The town hall has an old program for booking rooms. No API, no export, and the company that made it is gone. Karim copies forty requests into it every week. An agent can do it instead, using the screen the way he does.

## A loop, with eyes

```flow
code: A picture of the screen, or the structure of the page
model: Chooses an action -- click, type, scroll
tool: The browser does it
loop: The screen has changed: start again, until the task is done
```

It's the [[agent-loop|loop you know]]. Only the tools change.

## Two ways of seeing

| | The structure of the page | The picture |
|---|---|---|
| What the model reads | The list of buttons and fields | A screenshot |
| Works on | Well-made websites | Everything, even an old program |
| Strengths | Fast, precise, cheaper | Sees charts and maps |
| Weaknesses | Blind if the page is badly built | Clicks beside the button, slower |

Start with the structure. It's the one screen readers use: a site that blind people can use is one your agent can use too. Playwright MCP works that way.

## Making it reliable

- **Check after each action**, not at the end. Did it really click "Save"? Read the page again, look for the new line.
- **Give the direct address** when there is one, rather than "go to the menu, then…".
- **Limit the steps and the time.** One unexpected window, and it can go round in circles for an hour.
- **Keep the screenshots.** They're your only way to understand a mistake.
- **Turn what repeats into a script.** If the path is always the same, the agent helps you *write* the Playwright script, then you run the script. The agent only comes back when the page has changed.

## Keeping it under control

A browser open with your session is your whole digital life one click away. And every page it reads is [[prompt-injection|text from a stranger]].

1. A separate machine, an empty profile, never your own browser.
2. A list of allowed sites.
3. An account made for it, with few permissions.
4. A person for purchases, messages and deletions.
5. Passwords typed by your program, not given to the model.

And respect the sites: read their terms, don't try to get around a CAPTCHA, don't go faster than a person. If they offer an API, use that.

!trap The demo works nine times out of ten, and everyone claps. With forty requests a week, that's four rooms booked wrong. Ask yourself who will notice, and how.

@links
- [Playwright MCP](https://github.com/microsoft/playwright-mcp): a browser for your agent, through the structure of the page.
- [Computer use, Claude docs](https://platform.claude.com/docs/en/agents-and-tools/tool-use/computer-use-tool): the whole screen, and the precautions.
- [Computer use, OpenAI docs](https://developers.openai.com/api/docs/guides/tools-computer-use)
- [Browser Use](https://docs.browser-use.com): an open source Python library.

? The same form has to be filled in a thousand times, always the same way. What do you suggest?
- An agent that looks at the screen a thousand times | Slow, expensive, and a thousand chances to get it wrong.
+ A script, written with the agent's help | Fast and repeatable. The agent comes back if the page changes.
- Nothing, it can't be done without an API | A script can drive a browser very well.

? Why read the structure of the page rather than a picture, when you can?
- It looks nicer | The agent doesn't care.
- Sites forbid pictures | That's not the reason.
+ It's faster, more precise and cheaper | The picture is still useful for what has no structure.

? Where should the agent browse?
+ In an empty profile, on a separate machine, with its own account | If it gets tricked, it has almost nothing to give away.
- In your browser, to use your sessions | A trapped page would then reach everything.
- It doesn't matter, it only reads | It reads, it clicks, and it's logged in.

# loop-limits
title: Knowing when to stop
short: A loop with no limit ends up costing a lot or going round in circles. Set ceilings in the code, and plan a clean ending.

Three in the morning. The agent is looking for a file that doesn't exist. It tries one name, then another, then the first one again. Nobody is watching. By breakfast: 900 calls and a hefty bill.

## The ceilings to set

| Limit | Against what | Example |
|---|---|---|
| Number of steps | Going round in circles | 30 |
| Money or tokens | The bill | €0.50 per task, €50 per day |
| Time | A task that blocks the others | 10 minutes |
| Errors in a row | A service that's down | 3 |
| Same call repeated | Stubbornness | 3 times the same tool with the same arguments |

They add up, and they're all **in the code**. A model that goes round in circles doesn't read the instruction "don't go round in circles".

```py
from collections import Counter

seen = Counter()

def check(name, args, spent, limit=0.50):
    seen[name, str(args)] += 1
    if seen[name, str(args)] >= 3:
        return "You've already made this call 3 times, with the same result. Try another way or explain what is blocking you."
    if spent > limit:
        raise RuntimeError("Over budget")
```

Notice the first limit: instead of cutting everything off, it **talks to the model**. That's often enough to get it moving again.

## Ending cleanly

Cutting off halfway leaves a half-finished job and a user with no news. Better:

1. Two steps before the end, warn the model: "you have two steps left, conclude with what you have".
2. At the limit, make one last call **without tools** to get a summary: what is done, what is missing, what is blocking.
3. Give this summary to the person, with a clear status: *finished*, *partial* or *failed*.

## Too tight is bad as well

In our experiment, we gave qwen careful rules such as "check before you act". It caused fewer accidents (22 instead of 30), but ran out of steps 19 times instead of 9. Checking costs steps. If you ask for care, leave room for it.

!job To choose your limit, look at your successful runs. If they usually take 12 steps and 20 at worst, set 30. Then watch how many tasks hit the ceiling: it's a very good alarm signal.

@links
- [Building effective agents](https://www.anthropic.com/research/building-effective-agents): stopping conditions.
- [Our full experiment](https://github.com/kalmossa/you-are-the-agent#how-a-real-ai-did): 60 games, with and without the rules.
- [12-factor agents](https://github.com/humanlayer/12-factor-agents): principles to keep control of the loop in your code.

? Where do you set the spending limit?
- In the prompt: "don't spend more than €0.50" | The model doesn't even know its price.
+ In the code, before each call | An addition and an `if`: it works every time.
- Nowhere, we look at the bill at the end of the month | That's how people make nasty discoveries.

? The agent makes the same call three times with the same result. What's the best first reaction?
- Let it carry on | There's no reason for the fourth time to be different.
- Stop everything without a word | You lose the work already done.
+ Tell it that it's repeating itself and ask it to try another way | That often gets it moving. If not, you stop.

? The agent reaches its step limit. What does the user get?
- An error page | They won't know what has been done.
+ A summary: done, not done, what is blocking | Ask for it with one last call without tools.
- "All done!" | It's false, and it's the worst answer.
