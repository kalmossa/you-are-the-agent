import json

from llm import chat

# 1. What the code can do. ~ 1. Ce que le code sait faire.
mails = {"1": "Lina: my train arrives at 18:40, not 18:10.", "2": "Bank: your statement is ready."}
calendar = {"Pick up Lina": "18:10"}


def list_mails():
    return {number: text.split(":")[0] for number, text in mails.items()}


def read_mail(number):
    if number not in mails:
        return f"Error: there is no mail {number}. The mails are: {', '.join(mails)}."
    return mails[number]


def move_event(name, time):
    if name not in calendar:
        return f"Error: no event is called {name}. The events are: {', '.join(calendar)}."
    calendar[name] = time
    return f"Done. {name} is now at {time}."


code = {"list_mails": list_mails, "read_mail": read_mail, "move_event": move_event}


# 2. What the model knows about it. ~ 2. Ce que le modèle en sait.
def tool(name, description, /, **args):
    properties = {arg: {"type": "string", "description": about} for arg, about in args.items()}
    parameters = {"type": "object", "properties": properties, "required": list(args)}
    return {"type": "function", "function": {"name": name, "description": description, "parameters": parameters}}


tools = [
    tool("list_mails", "Lists the mails: number and sender."),
    tool("read_mail", "Reads one mail.", number="Number of the mail, given by list_mails"),
    tool("move_event", "Moves an event of today's calendar.", name="Exact name of the event", time="New time, HH:MM"),
]


# 3. The loop. ~ 3. La boucle.
def run(task, max_steps=8):
    messages = [
        {"role": "system", "content": "You manage a calendar. Today's event: Pick up Lina, 18:10. Check before you act."},
        {"role": "user", "content": task},
    ]
    for step in range(max_steps):
        answer = chat(messages, tools)
        messages.append(answer)
        if not answer.get("tool_calls"):
            return answer["content"], messages
        for call in answer["tool_calls"]:
            name, args = call["function"]["name"], call["function"]["arguments"]
            try:
                result = code[name](**args)
            except Exception as error:  # the model reads the error, and can try again ~ le modèle lit l'erreur, et peut réessayer
                result = f"Error: {error}"
            print(step + 1, name, args, "->", result)
            messages.append({"role": "tool", "tool_name": name, "content": result if isinstance(result, str) else json.dumps(result)})
    return "I stopped: too many steps.", messages


if __name__ == "__main__":
    print(run("Did Lina write about her train? If the time changed, fix my calendar.")[0])
    print(calendar)
