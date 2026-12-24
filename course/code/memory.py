import json
from datetime import date
from pathlib import Path

FILE = Path("memory.json")


def load():
    return json.loads(FILE.read_text("utf-8")) if FILE.exists() else {}


def remember(key, fact, source, today=None):
    """One key, one fact: a new fact replaces the old one."""
    memory = load()
    memory[key] = {"fact": fact, "source": source, "on": str(today or date.today())}
    FILE.write_text(json.dumps(memory, indent=2, ensure_ascii=False), "utf-8")


def forget(key):
    memory = load()
    memory.pop(key, None)
    FILE.write_text(json.dumps(memory, indent=2, ensure_ascii=False), "utf-8")


def for_the_prompt(max_age=365):
    """What the model reads at the start. Old facts are marked, not hidden."""
    lines = []
    for key, note in load().items():
        age = (date.today() - date.fromisoformat(note["on"])).days
        lines.append(f"- {key}: {note['fact']} (from {note['source']}, {note['on']}{', check it again' if age > max_age else ''})")
    return "What you know about this person:\n" + "\n".join(lines)


if __name__ == "__main__":
    remember("diet", "Nora is allergic to nuts", "Nora, in the chat", "2025-03-14")
    remember("size of the group", "6 people", "Tom, in the chat")
    remember("size of the group", "8 people", "Tom, in the chat")
    print(for_the_prompt())
    FILE.unlink()
