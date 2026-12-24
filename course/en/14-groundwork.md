# how-to-use-this
title: What to master on the side
short: An agentic AI engineer is a developer first. Here is the list of what isn't AI, and how far to go on each point.

Look at the code of a real product with an agent: the call to the model fits in ten lines. Around it there are thousands of others: an API, a database, tests, a web page, permissions. That's ordinary development, and it's where many projects break.

This chapter doesn't replace a course on each subject. It tells you **what to know, how far to go, and where to learn it**.

| Subject | Before you start | To work |
|---|---|---|
| Python | Read and change a script | Write a tidy, tested project |
| Terminal, Git | Run, save, go back | Branches, reviews, conflicts |
| Web and APIs | Send a request | Write an API and protect it |
| Databases | A `SELECT` with a join | Model, index, migrate |
| Tests | Read an error message | Test every commit |
| Maths | Average, percentage | Interval, vectors |
| Web page | Read some HTML | Show an answer live |
| Security | Protect your keys | Permissions, secrets, common attacks |

## In what order?

Python, then the terminal and Git, then APIs. With those three, you can follow the rest of the course. Learn the others **when a project asks for them**: we remember best what we have just needed.

## How long does it take?

Count in projects rather than hours. You're ready when you can do this without following a tutorial: a program that reads an API, stores the result in a database, has three tests, and lives in a Git repository with a README.

!trap The tutorial trap: you follow twenty, understand everything, and can do nothing in front of a blank page. After each one, close it and do the same thing again on another subject.

!try Give yourself 0 to 3 on each row of the table: 0, never seen; 1, I understand when I read it; 2, I can do it if I look things up; 3, I can explain it to someone.

!answer Aim for 2 everywhere in the "Before you start" column. Your 0s give you the reading order of this chapter. Don't chase 3 everywhere: most good developers only have it on three or four rows.

@links
- [The Python roadmap](https://roadmap.sh/python): the language in detail, one subject at a time.
- [The Backend roadmap](https://roadmap.sh/backend): the complete map of development on the server side.
- [The Missing Semester](https://missing.csail.mit.edu): the MIT course on the tools school forgets.

? In a product with an agent, where is most of the code?
- In the call to the model | It often fits in a few lines.
+ Around it: API, data, permissions, tests | That's ordinary development, and it takes a lot of it.
- In the prompt | A long prompt is a page or two.

? When should you learn SQL in depth?
- Before any line of AI | You may never get started.
+ When a project needs it | We remember best what we use at once.
- Never, the model writes it | You have to be able to read what it writes to see its mistakes.

? You've followed twenty tutorials and you're stuck in front of an empty project. What do you do?
- A twenty-first tutorial | It's the same exercise, with the same result.
- Wait until you feel at ease | Ease comes from doing.
+ Make a small project again without looking, on another subject | Searching for yourself is what teaches you.

# python-you-need
title: The Python you need
short: Functions, dictionaries, errors, environments. A small part of the language is used every day.

Python is the language this job asks for most. The good news: an agent only uses a small part of it.

## What you'll see everywhere

```py
from dataclasses import dataclass

@dataclass
class Booking:
    number: str
    nights: int
    paid: bool = False

def unpaid(bookings: list[Booking]) -> list[str]:
    return [b.number for b in bookings if not b.paid]

print(unpaid([Booking("B-204", 2), Booking("B-205", 1, paid=True)]))  # ['B-204']
```

It's all there: a **data class**, **types** written next to the names, a **list on one line**. Add dictionaries (`{"role": "user"}`), files (`pathlib`) and JSON (`json.loads`), and you can read nearly all the code of this course.

## Errors

```py
try:
    booking = find("B-999")
except KeyError:
    answer = "This booking doesn't exist."
```

Catch **the exact error** you know how to handle. A bare `except:` hides your typing mistakes too.

## One environment per project

Two projects want two versions of the same library? Each has its own **virtual environment**, a folder of its own. Today, `uv` does it all: `uv init`, `uv add pydantic`, `uv run main.py`. It also writes a lock file, with the exact versions, so that it works the same for everyone.

## What comes next

- **Generators** (`yield`): give the results one by one. That's streaming.
- **Decorators** (`@tool`): many frameworks use them to declare a tool.
- **`with`**: open something and be sure to close it.

!try Write a function that receives a text and returns a dictionary: each word, and how many times it appears. Without a library.

!answer `counts = {}`, then for each word of `text.lower().split()`: `counts[word] = counts.get(word, 0) + 1`. The `get` method with a default value avoids the error the first time round. Then discover `collections.Counter`, which does it in one call.

@links
- [The Python tutorial](https://docs.python.org/3/tutorial/): the official one.
- [uv](https://docs.astral.sh/uv/): projects, versions and environments.
- [Real Python](https://realpython.com): clear articles, one idea at a time.
- [Exercism, Python](https://exercism.org/tracks/python): free exercises, with feedback.

? Why avoid `except:` without naming the error?
- It's slower | The speed doesn't change.
+ It also hides the errors you hadn't planned for | A typing mistake becomes invisible.
- Python forbids it | It's allowed, and that is the problem.

? What is a virtual environment for?
+ Keeping the libraries of one project apart from the others | Two projects can have two different versions.
- Protecting the computer from dangerous code | That would be a sandbox. The environment only separates libraries.
- Making Python faster | The program runs at the same speed.

? What does `yield` do?
- It stops the program | The function pauses, then carries on.
- It returns the whole list at once | That's the role of `return`.
+ It gives one value at a time | That's what you need to show a text as it arrives.

# terminal-and-linux
title: The terminal and Linux
short: Servers have no mouse. Twenty commands are enough to feel at home.

Your agent will end up on a Linux machine, with no screen. And a coding agent spends its life in a terminal: to understand what it does, you have to be able to read it.

## The everyday commands

| Need | Command |
|---|---|
| Where am I, what is here? | `pwd`, `ls -la` |
| Read a file, or its end live | `less app.log`, `tail -f app.log` |
| Look for a word in a folder | `grep -rn "refund" src/` |
| Find a file | `find . -name "*.py"` |
| See what is running, and stop it | `ps aux`, `kill 1234` |
| Room on the disk | `df -h`, `du -sh *` |

## Plugging commands together

The `|` sign gives the output of one to the next. Here, the five most common errors of a log:

```sh
grep "ERROR" app.log | cut -d: -f3 | sort | uniq -c | sort -rn | head -5
```

Each piece does one small thing. It's the same idea as well-designed tools for an agent.

## Three ideas to have

- **Permissions.** Each file says who can read it, write it, run it. "Permission denied" comes from there. Adding `sudo` everywhere isn't an answer.
- **Environment variables.** `export API_KEY=…`: the program reads it, it isn't in the code.
- **The exit code.** 0, all is well. Anything else, failure. That's how a script, a CI or an agent knows whether it worked.

For a machine far away, it's `ssh name@address`. On Windows, **WSL** gives you a real Linux.

!trap `rm -rf` puts nothing in the bin. Before you delete with a star, run the same thing with `ls` to see the list.

!try Count the Python files of a project, then find the three longest ones. Only in the terminal.

!answer `find . -name "*.py" | wc -l` to count, then `find . -name "*.py" | xargs wc -l | sort -rn | head -4`. We ask for 4 lines because the first is the total. If a file name holds a space, you need `find … -print0 | xargs -0 …`.

@links
- [The Missing Semester](https://missing.csail.mit.edu): the terminal explained by MIT, with exercises.
- [explainshell](https://explainshell.com): paste a command, each piece is explained.
- [WSL](https://learn.microsoft.com/en-us/windows/wsl/install): Linux inside Windows.

? A script ends with code 1. What does that mean?
- It found a mistake to correct, but succeeded | Success is 0.
+ It failed | Any code other than 0 signals a failure.
- It ran once | The code doesn't count the runs.

? What does the `|` sign do?
+ It gives the output of one command to the next | You build a big tool out of small ones.
- It runs two commands at random | They are linked, not separate.
- It writes to a file | For that, it's `>`.

? "Permission denied" when you run a script. The right reflex?
- Put `sudo` in front | You give it every right without knowing why it lacks one.
- Reinstall the system | A bit much for a file permission.
+ Look at the permissions with `ls -l` | Often, `chmod +x` is all it needs.

# git-and-github
title: Git and GitHub
short: Git keeps every version of your work. GitHub lets several people work on it, and lets you show it.

A coding agent has just changed twelve files, and nothing works any more. With Git, you go back in ten seconds. Without it, you spend the evening searching.

## The four places

```flow
person: Your files
code: The staging area -- git add
code: Your history -- git commit
tool: GitHub -- git push
```

Most confusion comes from there: you no longer know where your change is. `git status` always answers.

## Working with others

1. You create a **branch** for your idea.
2. You make **small commits**, with a message that says why.
3. You open a **pull request**: the others review, the tests run.
4. It gets **merged**, and the branch goes away.

A **conflict** is when two people changed the same line. Git shows you both versions, you choose, you run the tests again. It isn't a breakdown.

## Getting out of trouble

| Problem | Solution |
|---|---|
| I want to throw my changes away | `git restore file` |
| My last message is wrong, and not pushed yet | `git commit --amend` |
| A commit already pushed breaks everything | `git revert <commit>` |
| I've lost a commit | `git reflog` |
| Which commit brought the bug? | `git bisect` |

`revert` adds a commit that undoes. On a shared branch, always prefer it to anything that rewrites history.

!job People will read your history before your code. Ten clear commits are worth more than a single one called "final v2".

!try In a test repository: create a branch, change a line, commit. Go back to `main`, change **the same line** in another way, commit, then merge.

!answer You get a conflict, on purpose. Open the file: between `<<<<<<<` and `=======` is your version from `main`; between `=======` and `>>>>>>>`, the one from the branch. Keep what you need, delete the three marks, then `git add` and `git commit`. Once you've done it calmly, it stops being scary.

@links
- [Learn Git Branching](https://learngitbranching.js.org): a game to see the branches move.
- [Pro Git](https://git-scm.com/book/en/v2): the reference book, free.
- [GitHub Skills](https://skills.github.com): small courses to do in real repositories.

? A commit you've already shared breaks the site. Which command?
- `git reset --hard` | It rewrites a history that others already have.
+ `git revert` | It adds a commit that undoes, without erasing anything.
- `git commit --amend` | It only corrects your last commit, before it's pushed.

? What is a conflict?
- A breakdown of Git | Git is doing exactly its job.
- Two branches with the same name | The name has nothing to do with it.
+ Two changes on the same line | Git can't choose for you.

? Why small commits?
+ You review and undo one change at a time | A big mixture can only be undone as a whole.
- Git refuses big ones | It accepts them just fine.
- To have many on your profile | Nobody serious counts that.

# web-and-apis
title: The web and APIs
short: An address, a method, headers, a body, a code. Everything your agent touches goes through there.

When an agent sends a mail, reads a calendar or calls a model, it does the same thing: an HTTP request.

## A request, an answer

| Part | Example | What it's for |
|---|---|---|
| Method | `GET`, `POST`, `PATCH`, `DELETE` | Read, create, change, delete |
| Address | `/bookings/B-204?lang=fr` | What we're talking about |
| Headers | `Authorization: Bearer …` | Who is speaking, in what format |
| Body | `{"nights": 2}` | What we send |
| Code | `201` | How it went |

The codes to know: **200** done, **201** created, **400** badly formed request, **401** who are you?, **403** you're not allowed, **404** not found, **409** conflict, **429** too fast, **500** the server crashed.

## Designing an API

- **Nouns** in the address, the action in the method: `POST /bookings`, not `/createBooking`.
- Lists **page by page**. Returning 50,000 rows at once brings the server down, and overflows the agent's window.
- A **useful** error: what is wrong, and what to change.
- Documentation a machine can read: **OpenAPI**. An agent can use it to make its tools.

## Proving who you are

- **API key**: a password for a program.
- **OAuth**: "I allow this application to read my calendar". It receives a limited token, never your password.
- **JWT**: a signed token, which the server checks without asking a database. Signed doesn't mean secret: anyone can read what it holds.

## When the other side calls you

Instead of asking "anything new?" every minute, you give an address and the service tells you. That's a **webhook**. Check its signature, and expect to receive the same one twice.

!try Pick a free API with no key, such as `https://api.github.com/repos/python/cpython`. Get the number of stars in Python, with a time limit and a clear message if it fails.

!answer With the standard library: `urllib.request.urlopen(url, timeout=10)`, then `json.load(response)["stargazers_count"]`. Catch `HTTPError` for a bad code and `URLError` for a network problem: they aren't the same failures, so not the same message. The order matters, because the first is a special case of the second.

@links
- [MDN: HTTP](https://developer.mozilla.org/en-US/docs/Web/HTTP): the reference.
- [OpenAPI](https://learn.openapis.org): describing an API for people and for machines.
- [Hoppscotch](https://hoppscotch.io): trying requests in the browser.

? 401 or 403: what's the difference?
- None | Both say no, but not for the same reason.
+ 401: I don't know who you are. 403: I do, and it's no | In the first case, sign in again. In the second, it won't change anything.
- 401 comes from the client, 403 from the server | Every 4xx is about a problem in the request.

? What can you say about a JWT?
- What it holds is secret | It's encoded, not encrypted: anyone can read it.
- You need a database to check it | The signature is enough, that's the point.
+ You can check that it hasn't been changed | That's what the signature is for.

? What is a webhook for?
+ Being told instead of asking all the time | The service calls your address when something happens.
- Making an API faster | It changes who calls whom.
- Hiding a key | You need one to check the signature, in fact.

# json-and-types
title: JSON and types
short: The model hands you text. Types turn that text into data you can be sure of.

A model answers `{"nights": "two"}`. Your code expects a number. Without a check, the error shows up ten functions later, and you search for an hour.

## Checking at the door

```py
from pydantic import BaseModel, Field

class Request(BaseModel):
    guest: str = Field(min_length=1)
    nights: int = Field(ge=1, le=30)

Request.model_validate_json('{"guest": "Nora", "nights": 90}')  # refused: 30 at most
```

The rule holds for everything that comes from outside: a model, a form, a file, another team. **You check at the door, you trust inside.** In TypeScript, `zod` plays the same part.

## The traps of JSON

- No comments, no comma at the end, double quotes.
- **No dates**: it's text. Choose the ISO format, with the time zone: `2026-12-25T09:00:00+01:00`.
- **Money**: `0.1 + 0.2` isn't `0.3` with decimal numbers. Count in cents, with whole numbers.
- **Missing, `null` and empty** are three things. "No phone", "we don't know" and "they erased the field" aren't handled in the same way.

## Who are types for?

For your editor, which completes and underlines. For a checker (`mypy`, `pyright`), which finds mistakes without running the program. And for agents: a function with good types becomes a well-described tool, with no extra work.

!trap `json.loads` succeeds? That proves it's JSON, not that it's **the right one**. The shape and the meaning are checked afterwards.

!try Write the model of a refund: a booking number, an amount, one reason out of three. What must be impossible?

!answer An amount that is negative or zero, an amount with decimals (use `amount_cents: int = Field(gt=0)`), an invented reason (`Literal["cancelled", "problem", "goodwill"]`), a number in another form (`pattern=r"^B-\d+$"`). What's left is what a type can't say: "no more than what was paid". Your code checks that one, with the database.

@links
- [Pydantic](https://pydantic.dev/docs/): the most used validation in Python.
- [Zod](https://zod.dev): the same thing in TypeScript.
- [JSON Schema](https://json-schema.org/learn/getting-started-step-by-step): the format that models and APIs read.

? Where should you check a piece of data?
- In every function | The code fills up with checks, and one will be forgotten.
- At the end, before saving | The mistake has already travelled.
+ As soon as it enters the program | After that, all the code can trust it.

? How do you store €19.99?
+ 1999, in cents | Whole numbers lose nothing.
- 19.99 | Decimal numbers make small errors that add up.
- "€19.99" | You can't calculate with text.

? `json.loads` succeeded. What do you know?
- That the answer is right | Nothing says so.
+ That the text is well-formed JSON, nothing more | The shape and the meaning still have to be checked.
- That every field is there | You need a schema to know that.

# async-and-queues
title: Waiting without blocking
short: An agent waits nearly all the time. Async code and queues decide whether it makes others wait.

A call to the model lasts eight seconds. Meanwhile, your program does nothing. With ten customers, the last one waits more than a minute, while the processor sleeps.

## Waiting together

```py
import asyncio

async def ask(n):
    await asyncio.sleep(1)  # stands for a call to the model
    return n * 2

async def main():
    limit = asyncio.Semaphore(5)  # never more than five at once
    async def careful(n):
        async with limit:
            return await ask(n)
    print(await asyncio.gather(*(careful(n) for n in range(10))))

asyncio.run(main())  # two seconds instead of ten
```

`await` means: "I'm waiting, do something else". The **semaphore** stops you from sending a thousand requests at once and being refused.

## Which tool for which wait?

| Situation | Tool |
|---|---|
| A lot of waiting for the network | `asyncio` |
| A library that blocks | Threads |
| A lot of calculation | Several processes |
| A job of several minutes | A **queue** and workers |

## The queue

The site puts the request in a queue and answers "noted" at once. A **worker** takes it and handles it. If it crashes, another one picks it up. If there's a crowd, you add workers.

The price to pay: a message can arrive **twice**. So the worker has to be [[resume-and-replay|idempotent]]: doing it again changes nothing. And a message that always fails goes to a separate queue, which a person looks at.

!trap A single blocking call inside async code, such as `time.sleep(5)` or `requests.get`, stops **everyone** in the meantime.

!try Run the code above. Change 5 to 1, then to 10, and measure the time before you read the answer.

!answer With 1: ten seconds, each in turn. With 5: two seconds, two waves of five. With 10: one second. In real life, you aren't the one who chooses the best number: the provider's rate limit is.

@links
- [asyncio](https://docs.python.org/3/library/asyncio.html): the official documentation.
- [FastAPI: async and await](https://fastapi.tiangolo.com/async/): the clearest explanation, with burgers.
- [RabbitMQ tutorials](https://www.rabbitmq.com/tutorials): queues, step by step.

? An agent waits for ten answers from the network. Which tool?
+ `asyncio` | It waits for all ten at the same time, in a single program.
- Ten processes | It works, but it's heavy just to wait.
- None, you can't go faster | Waiting is very easy to share.

? Why must a worker be idempotent?
- To go faster | It has nothing to do with speed.
- Because the queue mixes the messages | Order is another subject.
+ Because the same message can arrive twice | You mustn't pay the same invoice twice.

? What is the semaphore for?
- Keeping the answers in order | It's `gather` that returns them in order.
+ Limiting the number of calls at the same time | Otherwise the provider answers 429.
- Trying again what fails | It counts the places, that's all.

# sql-and-databases
title: Databases
short: Tables, keys, indexes, transactions. What remains when the agent has stopped talking.

An agent forgets, a database doesn't. Bookings, conversations, approvals, costs: everything ends up in a database. **PostgreSQL** is an excellent default choice, and **SQLite**, a simple file, is enough to learn.

## Reading

```sql
SELECT g.name, COUNT(*) AS stays, SUM(b.nights) AS nights
FROM guests g
JOIN bookings b ON b.guest_id = g.id
WHERE b.status = 'paid'
GROUP BY g.name
HAVING COUNT(*) > 1
ORDER BY nights DESC;
```

Read it in the order in which the database works: take the tables, link them, filter the rows, group them, filter the groups, sort.

## Four ideas that keep you out of trouble

- **One thing, one place.** Nora's name is in `guests`, not copied into each booking. Otherwise it will exist in three versions.
- **Constraints.** `NOT NULL`, `UNIQUE`, foreign key: the database refuses the impossible, even when your code is wrong.
- **A transaction.** "Take from here, add there": both, or nothing.
- **An index.** Like the one in a book: you find without reading everything. It speeds up reading and slows writing a little. `EXPLAIN` tells you whether the database uses it.

## Never glue text together

```py
db.execute("SELECT * FROM guests WHERE name = ?", (name,))  # good
```

If you glue `name` into the sentence, someone will write a name that contains SQL. That's **SQL injection**, thirty years old, and the cousin of [[prompt-injection|prompt injection]]. The difference: this one, we know how to remove completely.

## And the other databases?

**Redis** keeps values in memory, very fast: caches, counters, limits. **Document** databases store whole pieces of JSON. **Vector** databases search by meaning, and PostgreSQL does it too with an extension.

!try In SQLite, create `guests` and `bookings`, add five rows to each, and find the guests who have **never** booked.

!answer `SELECT g.name FROM guests g LEFT JOIN bookings b ON b.guest_id = g.id WHERE b.id IS NULL;`. A plain `JOIN` only keeps those who have a booking. The `LEFT JOIN` keeps everyone, with a blank next to those who have none, and that blank is what we look for.

@links
- [SQLBolt](https://sqlbolt.com): learn SQL in the browser, one exercise at a time.
- [The PostgreSQL tutorial](https://www.postgresql.org/docs/current/tutorial.html): short and serious.
- [Use The Index, Luke](https://use-the-index-luke.com): understanding indexes.

? A page takes eight seconds to find a customer by email. First idea?
- A more powerful machine | You'd read the whole table, slightly faster.
+ An index on the email | The database finds the row without going through everything.
- A vector database | We're looking for an exact value, not a close meaning.

? Why a transaction?
+ So that several changes succeed together, or not at all | Otherwise a crash in the middle leaves half the work.
- To go faster | That isn't its aim.
- To encrypt the data | That's another setting.

? How do you avoid SQL injection?
- By forbidding quotes | Someone will find another way, and Mrs O'Brien can no longer sign up.
- By asking the model to be careful | A request isn't a protection.
+ By passing the values apart from the query | The database then knows it's a value, never an order.

# debug-and-test
title: Debugging and testing
short: Find the cause instead of guessing, then write the test that stops the bug from coming back.

It doesn't work. You change a line at random, then another. An hour later, you have two bugs. There is a method.

## Search, in order

1. **Reproduce it.** A bug you can trigger is half repaired.
2. **Read the whole message.** In Python, the last line says what, the ones above say where.
3. **Cut in two.** Is the data right halfway? You already know which side to search.
4. **One guess, one try.** Change a single thing at a time.
5. **Find the cause**, not the place where it shows.

`breakpoint()` stops Python on that line and lets you look at the variables. It's often faster than twenty `print` calls.

## Three floors of tests

| Test | It checks | How many |
|---|---|---|
| Unit | One function | Many, in milliseconds |
| Integration | Several pieces together, with a real database | A few |
| End to end | The path of a person | Very few, the most important ones |

```py
def nights(start, end):
    return (end - start).days

def test_one_night():
    assert nights(date(2026, 12, 24), date(2026, 12, 25)) == 1
```

The good cases are at the **edges**: zero, one, empty, huge, midnight, 29 February, a name with an accent.

## And the model, in all this?

It never answers in quite the same way: you don't test it with `==`. Replace it with a **fake model** that returns an answer written in advance, and test all your code around it. The real model is measured with [[first-eval|evaluations]].

!job For each bug you fix, first write the test that fails. It proves you've understood, and the bug won't come back in silence.

!try A function cuts a text into pieces of 500 characters. Write the list of cases to test, without the code.

!answer Empty text; shorter than 500; exactly 500; 501; emojis and accents; a word across the cut. And above all a property that is always true: the pieces glued back together give the text you started with. That kind of test replaces ten others.

@links
- [pytest](https://docs.pytest.org/en/stable/getting-started.html): the test tool of Python.
- [The Python debugger](https://docs.python.org/3/library/pdb.html): `breakpoint()` and its commands.
- [Software Testing Guide](https://martinfowler.com/testing/): Martin Fowler's articles about tests.

? A bug happens "from time to time". Where do you start?
- Put a `try/except` around it | You hide it, it carries on.
+ Find how to trigger it every time | Without that, you'll never know whether it's repaired.
- Rewrite the module | You can write the same bug again.

? How do you test your code without calling the real model?
- You can't | You can test everything around it very well.
- With a temperature of 0 | The answer can still change, and the call costs money.
+ With a fake model that always returns the same answer | Fast, free, and always the same.

? Which test do you add after fixing a bug?
+ The one that failed before the fix | It's the proof, and the protection.
- None, it's fixed | It will come back at the next big change.
- A test of the whole site | Too slow and too vague to say what broke.

# clean-projects
title: Keeping a project tidy
short: Code is read far more often than it's written. By others, by you in six months, and by agents.

A file of 2,000 lines called `agent.py`. The prompt is in the middle, the prices are written in the code, sending mail is mixed with the loop. It works. Nobody dares touch it.

## A shape that lasts

```out
src/
  agent.py        the loop, and nothing else
  tools/          one file per tool
  prompts/        the instructions, as text
  storage.py      everything that talks to the database
  settings.py     what changes from one machine to another
tests/
evals/
README.md
```

The idea behind it: **what changes for different reasons lives in different places.** You change a prompt every week, the database twice a year.

## Five habits

- **Names that say it all.** `unpaid_bookings` rather than `data2`.
- **Short functions** that do one thing. If the name contains "and", cut it.
- **Calculation on one side, effects on the other.** A function that decides can be tested without a network. A function that sends stays tiny.
- **Settings outside.** Model, limits, addresses: in a file or in variables.
- **A tool for the layout.** `ruff` for Python, `prettier` for the web. No more arguments about spaces.

## Don't overdo it

Three lines repeated twice are better than a clever construction made too early. Wait for the third case. And delete what is no longer used: Git remembers it.

!job A tidy project makes coding agents better too. They find the right file, follow the examples, and do less damage.

!try Take your last script. Say in one sentence what each function does. Where did you say "and"?

!answer Each "and" is a possible cut. The most common case: "it calculates the refund **and** sends it". Make two of them: `refund_amount(booking)`, tested in one line, and `send_refund(amount)`, which talks to the bank. You'll then be able to check every case without ever sending money.

@links
- [Ruff](https://docs.astral.sh/ruff/): lays out the code and flags mistakes, in a flash.
- [PEP 8](https://peps.python.org/pep-0008/): the writing conventions of Python.
- [Refactoring Guru](https://refactoring.guru/refactoring): improving code step by step.

? Why separate the calculation from the sending?
- Python demands it | Nothing requires it.
+ The calculation can then be tested without sending anything | No network, no risk, every case in one second.
- It's faster | The speed is the same.

? Where do you put the name of the model you use?
- In each file that calls it | The day it changes, you'll forget one.
- In the prompt | The model doesn't choose itself.
+ In the settings | A single place, changed without touching the code.

? Three lines are repeated in two places. What do you do?
+ Wait for a third case | Then you'll see what is truly shared.
- Create a library | A lot of work for six lines.
- Put everything in one file | That doesn't remove the repetition.

# maths-in-brief
title: Maths, just what you need
short: Average, spread, probability, vectors. Enough not to be fooled by a figure.

No need to prove a theorem. You have to be able to read a figure, and to sense when it lies.

## The average doesn't say it all

Ten answers: nine in 1 second, one in 41 seconds. The average is 5 seconds, and **nobody** waited 5 seconds. The **median** (the value in the middle) says 1: the usual case. The **95th percentile** shows the worst ones. Always look at both.

## Probabilities add up, badly

An agent succeeds at each step 95 times out of 100. And ten steps in a row?

```py
print(0.95 ** 10)  # 0.599: four times out of ten, it fails
```

It may be the most useful calculation of the job. It explains why we shorten paths, and why we check on the way.

## Few trials, little certainty

8 successes out of 10 isn't "80%". It's "somewhere between half and nearly all". For a result twice as precise, you need **four times** as many trials. The lesson [[luck-or-progress|Progress, or luck?]] turns it into a method.

## Two ways to be wrong

| | The agent blocks | The agent lets it through |
|---|---|---|
| **Real fraud** | Well spotted | Missed |
| **Honest customer** | False alarm | Well spotted |

**Precision**: of what I blocked, how many were real frauds? **Recall**: of the real frauds, how many did I block? When one goes up, the other often goes down. It's for the business to choose, not for you.

## Vectors

A vector is a list of numbers, like a position on a map with a thousand directions. Two texts close in meaning point the same way. We compare directions with the **cosine**: 1, the same; 0, nothing in common.

!try One customer in 1,000 is a fraud. Your detector finds every fraud, and is wrong about 1% of honest customers. It rings: how likely is it to be a real fraud?

!answer About 9%. Out of 1,000 customers there is 1 fraud, found, and 999 honest ones, of whom 10 set off the alarm for nothing. One real alert out of eleven. When what you look for is rare, even a good detector mostly rings for nothing. It's true of an attack filter as well.

@links
- [Seeing Theory](https://seeing-theory.brown.edu): probability to play with in the browser.
- [3Blue1Brown, linear algebra](https://www.3blue1brown.com/topics/linear-algebra): vectors in pictures.
- [Khan Academy](https://www.khanacademy.org/math/statistics-probability): statistics from the start.

? Each step succeeds 90% of the time. And a task of five steps?
- 90% | All five have to succeed.
- 50% | You multiply, you don't take away 10 each time.
+ About 59% | 0.9 multiplied five times by itself.

? Your filter blocks every attack, and half of the honest customers. How do you describe it?
+ Good recall, poor precision | It misses none, but accuses far too many people.
- Good precision, poor recall | It's the other way round.
- Perfect, it blocks everything | The blocked customers won't agree.

? The average time is good, but people complain. What do you look at?
- The average over a month | It always hides the same people.
+ The 95th percentile | It shows what the least lucky ones live through.
- Nothing, the average is good | They don't complain for fun.

# machine-learning-in-brief
title: Machine learning in one lesson
short: Learn from examples, check on others. The words and reflexes that help even if you never train a model.

You may never train a model. But you'll talk with people who do, and their reflexes are good for agents too.

## The idea

An ordinary program follows rules you write. A model **finds** the rules from examples. It tries, measures its error, corrects its inner settings a little (the **weights**), and starts again millions of times. Measuring the error is the **loss**. Going down bit by bit towards less error is **gradient descent**.

## Three piles of examples

| Pile | What it's for |
|---|---|
| **Training** | The model learns from it |
| **Validation** | You choose your settings with it |
| **Test** | You look at it once, at the end |

If you tune your model on the test questions, your mark no longer means anything. It's the same for a prompt: correct it on some cases, then check on **others**.

## The words that keep coming back

- **Overfitting**: it knows its examples by heart and fails on the rest.
- **Leakage**: the answer slipped into the data. The score is splendid, then everything collapses in real life.
- **Drift**: the world has changed, the model hasn't.
- **Baseline**: the silly solution to beat. "Always answer no" sometimes scores 95%.

## When a small model is enough

Sorting messages into five categories, a thousand times a minute? A small classic model, trained on a few thousand examples, answers in a millisecond and costs next to nothing. A large language model can help you **label** those examples.

!trap "95% success" on a problem where 95% of the answers are "no": the model may have learned nothing. Always ask what the silly solution scores.

!try You want to predict whether a guest will cancel. In your data, a column is called `refund_date`. What's the problem?

!answer It's a leak. Only those who have already cancelled get refunded, so the column holds the answer. The model will have a perfect mark and be useless, because on the day of the prediction that box will be empty. The right question for each column: "do I know this value **at the moment** I have to decide?"

@links
- [Machine Learning Crash Course](https://developers.google.com/machine-learning/crash-course): the free course from Google.
- [scikit-learn](https://scikit-learn.org/stable/getting_started.html): classic machine learning in Python.
- [Kaggle Learn](https://www.kaggle.com/learn): small courses, practical and free.

? You improve a prompt until it passes your 20 cases. What else is needed?
- Nothing, 20 out of 20 | You may only have fitted it to those twenty.
- A bigger model | That isn't the question.
+ Trying it on other cases | It's the same reflex as the test pile.

? What is data leakage, in machine learning?
+ The answer hides in the input data | The score is false, and you find out too late.
- A theft of files | That's the other meaning of the word, in security.
- A model that forgets | Nothing escapes from the model here.

? Sorting 1,000 messages a minute into five fixed categories. The best choice?
- A very large model, with a long prompt | It works, but it's dear and slow for sorting.
+ A small model trained for it | Fast, nearly free, and good enough.
- An agent with tools | There's nothing to decide or to look for.

# web-pages-in-brief
title: Showing your agent: the web page
short: HTML, CSS, JavaScript, and what you need on top when the answer arrives word by word.

An agent in a terminal impresses developers. For everyone else, you need a page. You don't have to be a designer: people have to understand what is happening.

## The three layers

**HTML** says what there is, **CSS** what it looks like, **JavaScript** what moves. **TypeScript** is JavaScript with types: in job adverts, it's the second language of the job. **React** builds the page out of pieces you can use again.

## Reading an answer as it comes

```js
const response = await fetch("/chat", { method: "POST", body: question });
const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
for (;;) {
  const { done, value } = await reader.read();
  if (done) break;
  answer.textContent += value;  // text, never HTML
}
```

The last comment matters. With `innerHTML`, a text written by the model, so perhaps by a stranger, could run code in your user's browser. That's an **XSS** flaw.

## What a good agent interface shows

- **What it's doing**: "I'm reading your booking…", not a wheel that turns.
- **A stop button** that really stops.
- **Its sources**, which you can click.
- **What it's about to do** before an important move, with a way to change it.
- **Failure**, with something to do next: try again, or talk to someone.

And for everybody: with a keyboard, with a screen reader, on a small phone.

## Going fast at the start

**Streamlit** and **Gradio** make a page in twenty lines of Python. Perfect to show an idea or for an internal tool. For a real product, move on to a real web page.

!trap The API key **never** goes in the page. Everything in a browser can be read. The page talks to your server, and your server talks to the model.

!try Your agent takes twenty seconds to answer. Without making it faster, find three ways to make the wait bearable.

!answer Show the real steps ("3 flats found, comparing the prices"). Show the first words as soon as they arrive. Let people do something else and tell them at the end. To avoid: the fake progress bar, which sticks at 99% and costs you their trust.

@links
- [MDN: learn the web](https://developer.mozilla.org/en-US/docs/Learn_web_development): HTML, CSS and JavaScript.
- [The TypeScript handbook](https://www.typescriptlang.org/docs/handbook/intro.html): the official one.
- [React: learn](https://react.dev/learn): the official tutorial.
- [Gradio](https://www.gradio.app/guides/quickstart): a page for your agent, in a few lines.

? Where do you put the key of the model?
- In the JavaScript, slightly hidden | Whatever the browser receives can be read in two clicks.
+ On your server | The page talks to the server, which keeps the key.
- In a cookie | That's in the browser too.

? Why `textContent` rather than `innerHTML` for the answer of the model?
- It's prettier | The style changes nothing.
- It's required for streaming | Both work.
+ The text can never become code | A stranger may have slipped some into what the model read.

? The agent works for twenty seconds. What do you show?
+ What it's doing | People wait more willingly when they understand.
- A wheel that turns | You can't tell whether it's working or stuck.
- Nothing, so as not to disturb | People will think it's broken, and click again.

# security-basics
title: The basics of security
short: Few permissions, no secrets in the code, trust no input. The rules from before AI, which matter even more with it.

An agent adds new dangers, but most accidents come from the old ones: a key made public, a door left open, a permission too wide.

## Five reflexes

1. **As few permissions as possible.** Read-only by default. Add when it's needed, remove afterwards.
2. **Several barriers.** Assume each one can give way. What is left behind it?
3. **Believe no input**: form, file, address, answer of an API, text of the model.
4. **Refuse by default.** A list of what is allowed, not of what is forbidden.
5. **Keep a trace** of who did what.

## Secrets

In a secret manager or in environment variables. A `.gitignore` that contains `.env`. A detector before each commit. And a different key for each use: when one leaks, you only cut that one.

## The attacks to know

| Name | What happens | The defence |
|---|---|---|
| SQL injection | A value becomes an order | Parameters |
| XSS | A text becomes code in the page | Escaping, `textContent` |
| SSRF | Your server fetches an internal address | A list of allowed addresses |
| Direct access | Changing `/bills/12` to `/bills/13` | Checking whose bill it is |
| Trapped dependency | A library with almost the right name | Check the name, lock the versions |

**SSRF** deserves your attention: an agent with a "read a web page" tool is one ready made.

## Encrypting, hashing

**Encrypting** can be undone with a key: it's for data. **Hashing** goes one way only: it's for passwords, with a slow algorithm made for it (Argon2, bcrypt). And never invent your own.

!try Your agent has a `fetch_page(url)` tool. A customer asks it to read `http://169.254.169.254/`. What is it, and what do you do?

!answer With many hosting providers, this internal address gives information about the machine, sometimes its keys. It's an SSRF. In the code of the tool: only accept `https`, resolve the name, refuse any internal address, check again after each redirect. And if possible, run the tool on a network with no access to anything internal.

@links
- [OWASP Top 10](https://owasp.org/www-project-top-ten/): the most common flaws of the web.
- [Web Security Academy](https://portswigger.net/web-security): learn by attacking sites made for it, for free.
- [NCSC guidance](https://www.ncsc.gov.uk/section/advice-guidance/all-topics): good practice from the British agency.

? How do you store your users' passwords?
- Encrypted, with a well-kept key | If the key leaks, every password can be read.
+ Hashed, with a slow algorithm | You can check a password without ever being able to read it back.
- In plain text in a private database | One leak, and all is lost.

? Allow what is permitted, or block what is dangerous?
+ Allow a list | What you haven't planned for is refused.
- Block a list | A case will always be missing.
- They're worth the same | If you forget something, one blocks and the other lets it through.

? Why one key per use?
- It's faster | It has no effect on speed.
- Providers demand it | They advise it, without requiring it.
+ When one leaks, you cut it without stopping everything | And you know at once where the leak comes from.

# working-with-people
title: Working with others
short: Understand the real need, write clearly, read English, say what you don't know. Half of the job, and often the half that decides.

You're asked for "an agent for customer service". You build one. Nobody uses it: the real problem was a form nobody understood. The code was good.

## Finding the real need

- **"Show me."** An hour next to the person who does the work teaches you more than ten meetings.
- **"What if we did nothing?"** The answer gives the value of the project.
- **"How will you know that it works?"** Write the answer with them, in figures. It will be your first evaluation.
- **"What would be serious?"** That will be your list of guardrails.

## Writing

A good message can be understood without you. First the **conclusion**, then what you expect from the reader, then the details.

> We're keeping the current model. The new one is 12% cheaper, but it misses twice as many refunds. I need your agreement before Thursday. The 200 cases are here.

To ask for help: what you wanted, what you did, what happened, what you've already tried. Often, you find the answer while writing it.

## English

Documentation, errors, papers and many teams are in English. If it isn't your language, you don't need a fine accent. Read one page of docs a day in the original, and write your commits in English. In three months, it changes everything.

## Talking about AI to people who don't do any

No "revolution", no "tokens". Say what it does, **how often it's wrong**, and what happens when it's wrong. People will trust you more with "it's right 92 times out of 100, and hands over otherwise" than with a perfect demo.

!job Asked how long it will take? Cut it into pieces of a day or two, say what you don't know yet, and warn people as soon as it slips. A delay announced early is a detail. Announced on the last day, it's a crisis.

!try Your manager asks: "Can we put the agent online on Friday?" It passes 41 cases out of 50, and two failures are refunds given by mistake. Write your answer in four sentences.

!answer For example: "Not for refunds: in 50 trials, it granted two by mistake. I suggest opening it on Friday for simple questions, and having a person approve each refund. That covers most requests with no money at risk. I need your agreement, and the name of the person who will approve." A no, a solution, a reason, a clear request.

@links
- [Technical Writing](https://developers.google.com/tech-writing): the free courses from Google for writing clearly.
- [How to ask good questions](https://jvns.ca/blog/good-questions/): Julia Evans's article, very concrete.
- [BBC Learning English](https://www.bbc.co.uk/learningenglish): free English, a little every day.

? "Make us an agent for support." Your first move?
- Choose a framework | You don't know the problem yet.
- Write the system prompt | To say what, exactly?
+ Watch someone do that work | The real problem is often somewhere else than in the request.

? What does a good report start with?
+ The conclusion | Readers in a hurry have the essential, the others read on.
- The background, in order | You lose people before the useful information.
- The method | It mostly interests those who want to check.

? A director asks whether the agent is reliable. The best answer?
- "Yes, it's the latest technology" | It says nothing, and the first mistake will cost you dearly.
+ "92 times out of 100, and otherwise it hands over" | A figure, and what happens when it fails.
- "Nobody can know" | It can be measured, and that's your job.
