import json
from pathlib import Path

PENDING = Path("pending.json")
# What each action may do alone. Anything unknown needs a person.
# ~ Ce que chaque action peut faire seule. Ce qu'on ne connaît pas demande quelqu'un.
rules = {
    "read_booking": lambda args: "allow",
    "send_message": lambda args: "allow",
    "refund": lambda args: "allow" if args["euros"] <= 20 else "ask",
    "delete_booking": lambda args: "deny",
}


def decide(tool, args):
    return rules.get(tool, lambda args: "ask")(args)


def request(tool, args, why, messages):
    """The agent stops here. Everything it needs to start again is on the disk."""
    PENDING.write_text(json.dumps({"tool": tool, "args": args, "why": why, "messages": messages}), "utf-8")
    return f"{tool} {args}\nWhy: {why}\nApprove, change or refuse?"


def answer(decision, run_tool, new_args=None):
    """Called hours later, maybe by another program."""
    saved = json.loads(PENDING.read_text("utf-8"))
    PENDING.unlink()
    if decision == "refuse":
        result = "The host refused. Don't try again: offer something else to the guest."
    else:
        result = run_tool(saved["tool"], new_args or saved["args"])
    return saved["messages"] + [{"role": "tool", "content": result}]


if __name__ == "__main__":
    for call in [("refund", {"euros": 15}), ("refund", {"euros": 80}), ("delete_booking", {}), ("paint_the_walls", {})]:
        print(call, "->", decide(*call))
    print(request("refund", {"euros": 80}, "The heating was off for two nights", []))
    print(answer("change", lambda tool, args: f"{tool} done: {args}", {"euros": 50}))
