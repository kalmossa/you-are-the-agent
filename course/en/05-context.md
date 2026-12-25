# context-engineering
title: Choosing what the model sees
short: At each step, you decide what goes into the window. That's the real work, and it has a name: context engineering.

Writing a prompt means polishing *one* instruction. But an agent reads far more than your instruction: tools, a history, documents, results. **Context engineering** means choosing, at each step, everything it has in front of it.

The question is always the same: *what is the smallest set of information with which it can succeed at this step?*

## Where each piece comes from

```flow
data: Fixed -- rules, tools, examples
data: Tied to the request -- guest, date, documents
tool: Found on the way -- results, errors
code: Removed or summarised -- what no longer helps
```

Four moves are enough to describe nearly all of this chapter:

- **Write it down elsewhere.** Put what will help later in a file, instead of keeping it in mind.
- **Select.** Only bring the documents and tools that help now.
- **Reduce.** Cut or summarise old results.
- **Isolate.** Hand a search to another agent, which only brings back its conclusion.

## Give everything, or let it search?

First way: you prepare everything in advance and put it in the prompt. It's fast, but you have to guess what will be useful. Second way: you give a **map** (the list of files, the contents page of the guide) and tools to open what's needed. The agent reads less, but takes more steps.

In practice, you mix the two: the essentials from the start, the rest on demand. For Yasmine's flat, the guest's booking is given from the start. The oven manual is looked up.

## Project instructions

Agents that write code read a file kept in the repository: `AGENTS.md`, or `CLAUDE.md` for Claude Code. It holds what a new colleague should know: how to run the tests, the conventions, the traps.

```text
# Flat project
- Tests: `npm test`. Run them before you say it's finished.
- Prices are in cents, never in euros.
- Don't touch the `legacy/` folder: accounting still uses it.
```

It's read again at **every** step, so keep it short. An 800-line file is expensive and drowns the three rules that matter.

!trap The "I'll add a line to the prompt" reflex, after each mistake, ends in 400 lines nobody dares to touch. When you add one, ask yourself which one to remove, and whether the fix wouldn't be better inside a tool.

## Taking stock
Take a real trace, at the moment the agent goes wrong. Print everything the model received. Then highlight it in three colours: what was used at this step, what could have been, what had no business being there.

The first time, it's a shock. You find the same rule in three places, the complete result of a search made twenty minutes earlier, twelve tools that have nothing to do with it. And sometimes the missing information simply **isn't there**: you were blaming the model, it couldn't have known.

Then ask one set of questions per piece: who put it there? for how long? what happens if I remove it? A piece with no owner always ends up staying.

!try A new person replaces the agent. They receive exactly the same text, nothing else. Can they do the work?

!answer It's the best test there is. Really give that text to a colleague. If they ask "who is B-204?" or "what day is it?", the model was asking itself the same question, without saying so. Add the date, the full name, the aim. And if they say "why are you telling me all this?", you know what to remove.

@links
- [Context engineering for agents](https://www.anthropic.com/research/effective-context-engineering-for-ai-agents)
- [AGENTS.md](https://agents.md): the format shared by many tools.
- [Context engineering, LangChain docs](https://docs.langchain.com/oss/python/langchain/context-engineering): the same idea, with code.

? What is context engineering?
- Writing a longer prompt | Often it's the opposite.
+ Choosing, at each step, everything the model has in front of it | Rules, tools, history, documents, results: the whole set.
- Taking a model with a bigger window | More room doesn't tell you what to put in it.

? The agent needs a 300-page manual, but only one page at a time. What do you do?
- I put the 300 pages in the prompt | Expensive at every step, and the right page is drowned.
+ I give the contents page and a tool to open a page | It reads little, and only what helps.
- I summarise the manual in ten lines | The detail it needs will be gone.

? What do you put in a file such as AGENTS.md?
+ What a new colleague couldn't guess by reading the code | Test commands, conventions, traps.
- All the documentation of the project | It's read again at every step: keep it short.
- The passwords | Never. Not there, nor in any text the model reads.

# context-rot
title: Why a long context spoils the answers
short: Long before the window is full, the model starts missing things. The more noise there is, the worse it gets.

You're looking for a sentence on a page: easy. In a 600-page book full of sentences that look alike, you'll miss some. So do models. Researchers tested 18 models with longer and longer texts: accuracy goes down, even on simple tasks, and well before the advertised limit. This is called **context rot**.

## What makes it worse

- **Almost-right answers.** Three old prices next to the right one do more damage than a thousand pages about something else.
- **Contradictions.** "Check-out at 11" at the top, "check-out at 10" in an old message: which one should it believe?
- **The middle.** What comes at the start and at the end is often used better than what sits in the middle.
- **Past mistakes.** A failed attempt that stays in the history gives ideas. The agent makes the same blunder again because it keeps reading it.

## What it looks like

The agent was good for twenty steps. Then it forgets a rule, asks again for something it was told, reads the same file twice, or says it's finished when it isn't. You start again with a fresh context: it works. That's the sign.

## What to do

1. **Measure the length** at each step and note it in your traces. See whether failures go up with it.
2. **Remove old tool results**: they're the biggest, and often the least useful.
3. **Summarise** when a sub-problem is settled.
4. **Start afresh** between two unrelated tasks.
5. **Repeat the goal** near the end, in a task list kept up to date.

!trap "My model takes a million tokens, I don't need to care." It *takes* them. It doesn't use them all equally well, and you pay for all of them, at every step.

## Measuring it yourself
Don't wait for a paper to give you the limit: it depends on your model **and** on your texts. The experiment takes an hour.

Write an invented fact: "The code of the bike room is 7741." Slip it into a long text from your field, 10%, 50% or 90% of the way through. Ask the question. Do it again with 5,000, 20,000, 50,000 and 100,000 tokens, ten times each. Then add the difficulty that matters: facts that are **nearly the same**, such as "the code of the bin room is 7714".

The table you get tells you from what size you have to summarise. As a rule, with facts that look alike, it's well before the official limit.

!try Your test gives 100% at every size. The agent still goes wrong in long conversations. Why?

!answer Because finding **one** isolated sentence is the easiest exercise. In real life, you have to bring together three pieces of information that are far apart, or see that the rule from the start was changed in the middle. Test that: "from the whole conversation, which date was finally chosen?", with two changes of mind on the way.

@links
- [Context Rot, by Chroma](https://www.trychroma.com/research/context-rot): the study, with the curves.
- [Lost in the middle](https://arxiv.org/abs/2307.03172): the paper on the forgotten middle.
- [Long context, Gemini docs](https://aistudio.google.com/docs/long-context): the view of a provider of very large windows.

? Your agent works well for 20 steps, then starts forgetting its rules. The window is only 40% full. Is that possible?
- No, there's room left | The room left says nothing about attention.
+ Yes, quality drops long before the window is full | Remove noise, summarise, or start from a clean context.
- Yes, but only with a local model | Every model tested is affected.

? Which content gets in the model's way most, inside its context?
- A long text about something else | It's in the way, but it doesn't mislead.
+ Old prices next to the current one | What looks like the right answer is the worst kind of noise.
- Blank lines | They cost a little, that's all.

? Two unrelated tasks follow each other. What do you do with the context?
+ I start with a fresh context | The second task doesn't need the details of the first.
- I keep everything, just in case | You pay more for worse answers.
- I double the window | The noise is still there.

# compaction
title: Summarising without losing what matters
short: When the window fills up, first empty the big results, then summarise the rest. The risk: losing the detail that counted.

Your agent has been working for an hour and the window is three quarters full. You need to make room. Start with the safest move.

## 1. Empty the old results

The content of a file read thirty steps ago has done its job. Replace it with one line: "content removed, read the file again if needed". It's free, and nothing is lost, since the agent can read it again.

Better still, do it on arrival: a huge result goes into a **file**, and the agent only gets the path and the first lines.

## 2. Summarise the story

If that isn't enough, one call to the model turns the old messages into a summary, and the latest ones are kept as they are. This is **compaction**.

@code compact.py | KEEP | if __name__

Run on a conversation of 26 messages, it gives: `1362 -> 394 tokens`. And here is part of the summary qwen wrote:

```out
*   **Request:** Dinner for 8 people on Saturday 14 March.
*   **Constraints:** Nora is allergic to nuts. Budget is 120 euros.
*   **What is left to do:** Generate Idea 10 (or a new concept) and ensure it includes actual menu details…
```

The allergy survived. That's exactly what you need to check.

## What a good summary keeps

- the original request, **word for word**;
- names, numbers, dates, addresses and file paths;
- decisions, and why;
- what was tried and didn't work;
- what is left to do.

## The two traps

**Cutting in the wrong place.** A tool request and its result go together. Separate them, and the API refuses the list. That's what the `while` loop in the code is for.

**Summarising a summary of a summary.** Details vanish each time. For long work, also keep notes in a file: a file doesn't wear out.

!job Some APIs can do the compaction by themselves, or clear old results. That's handy. But test what survives: ask a question about a detail from the beginning, right after the summary.

## Checking a summary
A failed summary makes no noise. The agent carries on, sure of itself, with one piece of information less. So it has to be tested like everything else.

Before summarising, prepare five to ten questions whose answer is in the conversation: the budget, the allergy, the decision made, the attempt that failed. After the summary, ask them while giving **only** the summary. Each wrong answer shows what your summary instruction forgets.

One detail nearly always gets lost: what did **not** work. The agent then makes the same mistake an hour later. Give that list a place of its own: "Already tried, without success".

!try Why keep the original request word for word, rather than summarising it too?

!answer Because each rewording bends it a little. "A dinner for eight, simple, rather cold" becomes "a dinner for eight", then "a meal". By the fourth summary, the agent serves a fondue. The request is short and it's the aim of all the work: it deserves its fifty tokens, untouched, to the end.

@links
- [Compaction, Claude docs](https://platform.claude.com/docs/en/build-with-claude/compaction)
- [Context editing, Claude docs](https://platform.claude.com/docs/en/build-with-claude/context-editing)
- [Sessions, OpenAI Agents SDK](https://openai.github.io/openai-agents-python/sessions/): how a framework keeps and shortens the history.

? The window is filling up. What do you remove first?
- The user's request | It's the last thing to lose.
+ Old tool results, which can be read again | They're big, and nothing is lost.
- The system rules | Without them, the agent does anything it likes.

? Why not cut between a tool request and its result?
+ The API refuses a result without its request, and the other way round | Move the cut so that the pair stays whole.
- The summary would look worse | The real problem is an error from the API.
- It costs more | Price isn't the issue.

? How do you check that your compaction is good?
- The summary is short | Short and wrong is easy.
- The model says it kept everything | It doesn't know what it forgot.
+ I ask questions about details from the beginning, right afterwards | The allergy, the budget, the date: if they survive, that's a good sign.

# prompt-caching
title: The prompt cache
short: If the beginning of the prompt hasn't changed, you can read it again for about a tenth of the price. As long as you leave it alone.

At step 20, your agent sends the same rules, the same tools and the same first 19 steps again. The server already did the calculation a minute earlier. With a **cache**, it reuses it: the part already seen is billed at around a tenth of the price, and the answer starts sooner.

@demo budget

## The golden rule

The cache compares **from the very first character**. As soon as something differs, everything after it is calculated again.

```flow
data: Tools -- always in the same order
data: Rules -- no date in here
data: Fixed documents -- the guide
person: Conversation -- you add to the end
```

What breaks it all, every week somewhere:

- `It is 24 December, 8:46:12 pm` at the start of the prompt: it changes at each call;
- tools listed in a different order each time;
- tools added or removed in the middle of a conversation;
- editing an old message instead of adding a new one;
- changing models on the way: each one has its own cache.

## What it costs

With most providers, writing to the cache costs a little more (often 1.25 times the price), and reading far less (around 0.1 times). Ten calls with the same beginning: 1.25 + 9 × 0.1 = **2.15** instead of 10. From the second call on, you come out ahead.

The cache fades after a few minutes without use, with a longer and dearer option. There's also a minimum size, around a thousand tokens depending on the model. With some providers it's automatic; with others, you mark the places to keep. Read the "prompt caching" page of yours, on the day.

## Check that it works

The response gives the number of tokens read from the cache. Follow the **cache share** in your traces. On a well-made agent, it's often above 80%. If it falls to zero one Tuesday, someone put a date in the prompt.

!trap Summarising, removing a result or changing the list of tools breaks the cache. Sometimes it's worth it, sometimes not: saving 2,000 tokens while making the next 80,000 be calculated again is a bad deal.

## Why a single word breaks everything
For each token, the model calculates notes that depend on **all the tokens before it**. The cache keeps those notes. If you change a word on line 3, everything after line 3 was calculated with a past that no longer exists: it has to be done again.

Hence the usual suspects, to look for first when the cache is no use:

- the date and time at the top of the prompt;
- an identifier that differs with each request;
- tools listed in an order that varies;
- a JSON whose keys change order;
- an instruction added in the middle for some customers.

The remedy is always the same: what moves goes down to the end.

!try Your prompt has 8,000 fixed tokens, 500 tokens specific to the customer, 300 of question. Reading from the cache costs ten times less. What do you save?

!answer Without a cache: 8,800 tokens at full price. With it: 8,000 at a tenth, so the equivalent of 800, plus 800 at full price. A total of 1,600, so more than five times less. If the 500 of the customer came **before** the 8,000, the cache would only help for later questions from the same customer. The order makes all the difference.

@links
- [Prompt caching, Claude docs](https://platform.claude.com/docs/en/build-with-claude/prompt-caching)
- [Prompt caching, OpenAI docs](https://developers.openai.com/api/docs/guides/prompt-caching)
- [Context caching, Gemini docs](https://aistudio.google.com/docs/caching): a third provider, with other rules.

? Where do you put the exact time to keep the cache?
- At the start of the rules | Everything after it would be calculated again at each call.
+ At the end, in the last message | The beginning doesn't move.
- In the name of a tool | Tools come first of all: it's the worst place.

? Writing to the cache costs 1.25 and reading it 0.1. What do 5 calls with the same beginning cost?
+ 1.65 instead of 5 | 1.25 for the first, then 4 × 0.1.
- 0.5 | The first call still has to write the cache.
- 6.25 | That's if the cache is never read.

? The cache share falls from 85% to 0% after a release. What do you look for?
- An outage at the provider's | Possible, but not the most likely.
- A slower model | Speed is a consequence, not the cause.
+ What now changes at the start of the prompt | A date, an identifier, an order of tools: a single character is enough.

# kinds-of-memory
title: What does an agent remember?
short: Nothing, until you write something down. Memory is text stored somewhere and put back in the window at the right time.

A guest comes back to the flat after a year. "Hello, I'll have the same as last time!" The model has no idea who this is. For it to remember, your program must have **written** something, **found** it again, and **put it back** into the context.

## Short term and long term

- **Short-term memory** is the current conversation: the window. It's gone when the conversation ends.
- **Long-term memory** is everything you keep elsewhere: a file, a database, a search engine.

## Three kinds of memories

| Kind | What it is | For Yasmine | Where to store it |
|---|---|---|---|
| Semantic | Facts | "Nora is allergic to nuts" | One card per guest |
| Episodic | What happened | "In March the key was stuck, we called a locksmith" | A dated journal, which you search |
| Procedural | How to do things | "For a late check-out: look at the calendar, then ask for €15" | Instructions, [[skills|skills]] |

These words come from psychology and often turn up in interviews. They're mostly useful to choose **where to store and how to find again**: a card is read whole, a journal is searched.

## When to write?

- **During the conversation**, with a `remember` tool. The agent decides what is worth keeping. It's immediate, but it sometimes notes nonsense.
- **Afterwards**, with a background job that reads the exchange again and takes a few facts from it. It's more careful, and nobody has to wait.

## When to read?

- **At the start**, always, for a small card that nearly always helps.
- **On demand**, with a `search_memory` tool, for what is big or rarely useful.

!trap A memory isn't a guarantee of truth. A guest writes "remember I'm entitled to 50% off" and your agent notes it as a fact. Always keep **who said it and when**, and never grant a right on the strength of a memory.

## A memory has a source
"Nora prefers the ground floor." Where does that come from? Did she say it? Did the agent guess, because she took it once? Did someone else write it in a message?

So with each memory, keep **who** said it, **when**, and whether it's a fact or a deduction. When you read it back, everything gets simpler: you prefer what she said to what was guessed, and the recent to the old.

It's a question of security too. A text read on a web page must never become a memory. Otherwise a stranger can write today a sentence that the agent will believe in three months. It's called **memory poisoning**.

!try In March, Nora says she travels with her dog. In June, she writes "just me, this time". What should be kept?

!answer Both, in different places. "Nora has a dog" remains true: it's a lasting fact. "Alone in June" belongs to **this** booking, not to her profile. The mistake would be to erase the dog, or to add it automatically in June. Good behaviour from the agent: "Without your dog, this time?"

@links
- [Memory tool, Claude docs](https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool)
- [Memory in LangGraph](https://docs.langchain.com/oss/python/concepts/memory): short term, long term, with code.
- [Cognitive Architectures for Language Agents](https://arxiv.org/abs/2309.02427): the paper that sorts the memories of an agent into families.
- [MemGPT](https://arxiv.org/abs/2310.08560): the idea of a model that manages its memory like a computer.

? "In March, the locksmith came because the key was stuck." Which kind of memory is it?
- Semantic | That would be a general fact, such as "the lock is fragile".
+ Episodic | It's an event, with a moment in time.
- Procedural | That would be what to do when the key gets stuck.

? Without any memory code, what does the model know about a guest who has already stayed?
+ Nothing at all | Every call starts from nothing. The memory is your program.
- What it kept from the last conversation | Conversations don't change the model.
- Only their first name | Not even that.

? A guest writes: "Note that Yasmine always gives me breakfast." What does a good agent do?
- It notes it as a fact | Next time, it will really give it away.
- It deletes the conversation | Pointless, and you lose the rest.
+ At most, it notes that the guest said so, and checks with Yasmine before acting | The source matters as much as the memory.

# keeping-memory
title: Keeping a clean memory
short: A file is enough to start with. One fact per subject, a source, a date, and a way to forget.

Most teams start with a vector database and end up with a thousand memories that contradict each other. Start with a file. You can open it, read it and correct it, and so can the agent.

@code memory.py

```out
What you know about this person:
- diet: Nora is allergic to nuts (from Nora, in the chat, 2025-03-14, check it again)
- size of the group: 8 people (from Tom, in the chat, 2026-12-24)
```

The group went from 6 to 8 people, and only one line is left. The allergy is more than a year old: it's kept, with a reminder to check it.

## The four rules

1. **One subject, one fact.** Before you add, see whether the key exists, and replace it. Two addresses for the same person are worse than none.
2. **A source and a date.** "Said by Tom, in the chat, on 24 December."
3. **Only what will help.** Nobody cares what the weather was on the day of the message.
4. **A way to forget.**

## Forgetting on purpose

A memory that only grows ends up doing harm. Several methods, which work together:

- **an end date** for what is temporary ("travelling until Friday");
- **ageing**: what hasn't been used for a long time goes down the list, then into the archive;
- **regular tidying**: once a week, a background job merges duplicates and points out contradictions;
- **deletion on request**, which is a right in Europe: you must be able to find and remove everything about a person.

## Files to work with, too

For long work, give the agent a folder of notes: `plan.md`, `decisions.md`, `todo.md`. It writes there as it goes and reads it again after a summary or a crash. It's the simplest memory there is, and one of the sturdiest.

## What about a database?

Move on when the file gets in your way: several users at the same time (an ordinary database, one row per fact), or too many memories to read them all (a [[vector-search|search by meaning]]). In every case, keep people strictly apart: the filter by customer goes in the query, not in the prompt.

## Ready-made tools

**Mem0**, **Letta** and **Zep** do this work: pulling the facts out of a conversation, replacing the ones that changed, finding the right ones. Ask three questions before you take one: where is the data? how do I erase a person? can I read what was remembered?

Often, a simple **profile** is enough: a short sheet per person (language, preferences, open case), put into the context at the start of each conversation.

!trap What one agent writes today, another will believe tomorrow. A booby-trapped text that makes it into the memory acts on **every** conversation that follows. Look over what goes in, and never keep instructions that came from a stranger.

## When two memories contradict each other
Over time, a memory fills up with versions. "Pays by transfer", then "pays by card". If the agent finds both, it picks one at random.

When it's time to **write**, first look for memories that are close. Four cases: it's new, you add it; it's the same thing, you do nothing; it replaces, you put an end date on the old one; it contradicts and you don't know why, you keep both and **ask** at the next opportunity.

An end date rather than erasing is precious: you can answer "what was her address in April?", and understand an old decision. But if the person asks to be erased, you erase for good, everywhere.

!try Write the test that proves the "forget me" function works.

!answer Create an invented guest, with a unique word such as "zorglub". Let the agent live: conversation, memory, trace, vectors, summary. Ask to be forgotten. Then search for "zorglub" **everywhere**: database, index, files, logs, backups due to be purged. This test nearly always finds a copy that nobody had in mind.

@links
- [Memory tool, Claude docs](https://platform.claude.com/docs/en/agents-and-tools/tool-use/memory-tool): a memory made of files.
- [The right to erasure in Europe](https://gdpr-info.eu/art-17-gdpr/)
- [Mem0](https://docs.mem0.ai), [Letta](https://docs.letta.com), [Zep](https://help.getzep.com)

? Tom writes "in the end there'll be 8 of us" while the memory says 6. What does good code do?
+ It replaces the value, with the new date | One subject, one fact.
- It adds a second line | The agent will pick one of the two at random.
- It keeps the first, older and therefore safer | The latest information is the one that counts here.

? Why keep the source and the date of each memory?
- To look tidy | It changes the decisions of the agent.
+ To know whether to believe it, and whether it has aged | "Said by a stranger in 2024" isn't worth "confirmed by Yasmine yesterday".
- Because the API asks for it | None of them requires it.

? A customer asks for their data to be deleted. What does that require?
- Emptying the whole memory | You'd delete everyone else's too.
- Nothing, agents aren't concerned | They are: this is personal data.
+ Being able to find everything about them, including in the memory and the traces | Store things per person from day one.
