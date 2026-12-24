from llm import chat

KEEP = 4  # last messages kept word for word ~ derniers messages gardés mot pour mot


def tokens(messages):
    """A rough count: four characters make about one token."""
    return sum(len(str(message["content"])) for message in messages) // 4


def shorten_tools(messages, limit=400):
    """The cheap way first: old tool results are cut, and can be read again."""
    for message in messages[:-KEEP]:
        if message["role"] == "tool" and len(message["content"]) > limit:
            message["content"] = message["content"][:limit] + " [cut: call the tool again to read the rest]"


def compact(messages, window=8000):
    if tokens(messages) < 0.7 * window:
        return messages
    shorten_tools(messages)
    if tokens(messages) < 0.7 * window:
        return messages
    cut = len(messages) - KEEP
    while messages[cut]["role"] == "tool":  # never separate a call from its result ~ ne jamais séparer un appel de son résultat
        cut -= 1
    system, old, recent = messages[0], messages[1:cut], messages[cut:]
    story = "\n".join(f"{message['role']}: {message['content']}" for message in old)
    summary = chat([{"role": "user", "content": f"""Summarise this work so that a colleague can finish it.
Keep word for word: the request, names, numbers, dates, addresses, decisions and why, errors met, what is left to do.

<work>
{story}
</work>"""}])["content"]
    return [system, {"role": "user", "content": f"Summary of what came before:\n{summary}"}, *recent]


if __name__ == "__main__":
    talk = [{"role": "system", "content": "You help with a birthday dinner."}]
    talk.append({"role": "user", "content": "Dinner for 8 on Saturday 14 March. Nora is allergic to nuts. Budget: 120 euros."})
    for i in range(12):
        talk.append({"role": "assistant", "content": f"Idea {i}: a menu with many details. " * 12})
        talk.append({"role": "user", "content": "Not that one. Another idea, please."})
    short = compact(talk, window=1500)
    print(tokens(talk), "->", tokens(short), "tokens")
    print(short[1]["content"])
