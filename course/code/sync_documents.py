from hashlib import sha256


def sync(source, index, cut, embed):
    """Makes the index say what the documents say today, and pays only for what changed. ~ L'index dit ce que disent les documents aujourd'hui, et on ne paie que ce qui a changé."""
    did = {"added": 0, "changed": 0, "removed": 0, "same": 0}
    for path in index.keys() - source.keys():  # deleted there, so deleted here ~ supprimé là-bas, donc supprimé ici
        del index[path]
        did["removed"] += 1
    for path, document in source.items():
        mark = sha256(repr(document).encode()).hexdigest()
        if path in index and index[path]["mark"] == mark:
            did["same"] += 1
            continue
        did["changed" if path in index else "added"] += 1
        index[path] = {
            "mark": mark,
            "readers": document["readers"],  # who may read it ~ qui a le droit de le lire
            "pieces": [{"text": piece, "vector": embed(piece)} for piece in cut(document["text"])],
        }
    return did


def readable(index, groups):
    """Filters before the search: what you may not read never reaches the model. ~ Filtre avant de chercher : ce que tu n'as pas le droit de lire n'arrive jamais au modèle."""
    return [piece for page in index.values() if page["readers"] & groups for piece in page["pieces"]]


if __name__ == "__main__":
    source = {
        "guide.md": {"text": "The boiler is in the kitchen.\n\nTurn the red valve.", "readers": {"team", "guests"}},
        "prices.md": {"text": "A late check-out costs 15 euros.", "readers": {"team", "guests"}},
        "salaries.md": {"text": "Karim: 2,900 euros.", "readers": {"direction"}},
    }
    index = {}
    cut, embed = (lambda text: text.split("\n\n")), (lambda piece: [len(piece)])  # replace with the real ones ~ à remplacer par les vraies
    print("first day ", sync(source, index, cut, embed))
    source["prices.md"]["text"] = "A late check-out costs 20 euros."
    del source["guide.md"]
    print("second day", sync(source, index, cut, embed))
    print("a guest reads", [piece["text"] for piece in readable(index, {"guests"})])
