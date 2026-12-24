import json
from pathlib import Path


class Journal:
    """Every finished step is written down. After a crash, it is read, not done again."""

    def __init__(self, path):
        self.path = Path(path)
        self.done = {}
        if self.path.exists():
            for line in self.path.read_text("utf-8").splitlines():
                step = json.loads(line)
                self.done[step["key"]] = step["result"]

    def step(self, key, action):
        if key in self.done:
            return self.done[key]
        result = action(key)  # the key also goes to the outside service ~ la clé part aussi vers le service extérieur
        with self.path.open("a", encoding="utf-8") as file:
            file.write(json.dumps({"key": key, "result": result}) + "\n")
        self.done[key] = result
        return result


if __name__ == "__main__":
    paid = {}  # what the bank has done ~ ce que la banque a fait

    def pay(key):
        """A good service does nothing the second time it sees the same key."""
        paid.setdefault(key, 480)
        return "paid"

    for attempt in range(2):  # the program stops, then starts again ~ le programme s'arrête, puis repart
        journal = Journal("journal.jsonl")
        print(journal.step("pay:invoice-2041", pay), "| payments made:", len(paid))
    Path("journal.jsonl").unlink()
