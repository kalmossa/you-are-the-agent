# lost-call
title: The agent stops halfway
"Compare the price in Lyon and in Lille." Sometimes the agent answers. Sometimes the API returns a 400 error.

```py
message = model.call(messages, tools)
messages.append(message)
if message.tool_calls:
    call = message.tool_calls[0]
    result = run(call.name, call.arguments)
    messages.append({"role": "tool", "tool_call_id": call.id, "content": result})
```

===

The model asked for **two** tools at once, one per city. The code only runs the first. The API sees a request with no answer and refuses to go on.

```py
for call in message.tool_calls:
    result = run(call.name, call.arguments)
    messages.append({"role": "tool", "tool_call_id": call.id, "content": result})
```

Each call must get a result, even when it fails or is refused. See [[parallel-calls]].

# expensive-clock
title: The bill was multiplied by five
The prompt gained one line, a very useful one. The quality is the same. The cost isn't.

```py
system = f"""It is {datetime.now():%Y-%m-%d %H:%M:%S}.
You answer the guests of Yasmine's flat.
{house_guide}"""
```

===

The time changes **every second**, and it's right at the beginning. So the beginning is never identical, and the cache is no longer used: the whole guide is paid for again at full price at each step.

Put what is stable at the beginning, and the date at the end, in the last message. If the day is enough, give only the day. See [[prompt-caching]].

# new-key
title: Paid twice, in spite of the key
The team did think of idempotency. And yet.

```py
def pay(invoice):
    for attempt in range(3):
        try:
            return bank.pay(invoice.iban, invoice.amount, key=str(uuid4()))
        except TimeoutError:
            time.sleep(2 ** attempt)
```

===

The key is created **at each try**. To the bank, these are three different payments. The key must name the action, not the attempt:

```py
key = f"invoice-{invoice.number}"
```

Another worry: after three failures, the function returns nothing, and the agent may think all is well. It should raise a clear error: "status unknown, check before you start again". See [[resume-and-replay]].

# who-are-you
title: The tool that trusts too much
A simple tool, well described, with types. What's wrong with it?

```py
@tool
def list_bookings(customer_email: str) -> list[dict]:
    """Returns the customer's bookings. Ask them for their email address."""
    return db.query("SELECT * FROM bookings WHERE email = %s", [customer_email])
```

===

Anyone can give someone else's address, and read their bookings. The model fills in the field with whatever it's told.

The identity must come from the login, in the code, and not be an argument:

```py
def list_bookings_for(user):
    @tool
    def list_bookings() -> list[dict]:
        """Returns the bookings of the person who is logged in."""
        return db.query("SELECT number, start, nights FROM bookings WHERE user_id = %s", [user.id])
    return list_bookings
```

By the way, `SELECT *` sends the model everything the table holds, including phone numbers and private notes. See [[agent-identity]].

# perfect-score
title: 100% success
The dashboard has been all green for three weeks. Be wary.

```py
def grade(case):
    try:
        answer = agent(case["question"])
        verdict = judge(f"Is this answer correct? {answer}")
        return "correct" in verdict.lower()
    except Exception:
        return True  # don't block the release
```

===

Three mistakes, and each one is enough.

1. **"incorrect" contains "correct".** The check says yes in both cases. Ask for a closed value, such as `pass` or `fail`.
2. **A crash counts as a success.** An error must be counted separately, and be visible.
3. **The judge doesn't have the right answer.** It's asked whether it's correct without being given the reference page: it judges on style.

The habit to keep: before you believe a grader, give it a **wrong** answer and check that it says no. See [[llm-judge]].

# empty-search
title: "I didn't find anything"
The search works for administrators. For everyone else, it hardly ever finds anything.

```py
passages = index.search(question, limit=5)
passages = [p for p in passages if user.can_read(p.document)]
return answer(question, passages)
```

===

It takes the five best passages **of the whole database**, then removes those the person can't read. If they all come from other files, nothing is left, although the sixth was the right one.

The filter must be **inside** the search:

```py
passages = index.search(question, limit=5, where={"allowed_groups": user.groups})
```

It's also safer: what never left the database can't leak. And when the list is empty, say "nothing in the documents you have access to", which isn't the same as "it doesn't exist". See [[vector-search]].
