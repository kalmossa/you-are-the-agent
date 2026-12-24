import json

from llm import chat
from search import BM25

pages = {
    "G1": "Late check-out: until 1 pm, 15 euros. Ask the host the day before.",
    "G2": "The heating: turn the valve at the bottom left of the radiator. It takes 20 minutes.",
    "G3": "Small dogs are welcome. Parties are not allowed.",
    "G4": "The bins are in the courtyard. Glass goes in the green one.",
}
index = BM25(list(pages.values()))
schema = {
    "type": "object",
    "properties": {
        "sources": {"type": "array", "items": {"type": "string"}},
        "answered": {"type": "boolean"},
        "answer": {"type": "string"},
    },
    "required": ["sources", "answered", "answer"],
}


def ask(question):
    found = [list(pages)[i] for i in index.search(question, top=2)]
    extracts = "\n".join(f'<page id="{id}">{pages[id]}</page>' for id in found)
    prompt = f"""Answer the question with the pages below, and nothing else.
If the page gives a price or a condition, say it.
sources: the id of every page you used. If the pages don't hold the answer, set answered to false and say so.

{extracts}

Question: {question}"""
    data = json.loads(chat([{"role": "user", "content": prompt}], schema=schema)["content"])
    # A source that wasn't given is an invention. ~ Une source qu'on n'a pas donnée est une invention.
    data["sources"] = [id for id in data["sources"] if id in found]
    if not data["sources"]:
        data["answered"] = False
    return data


if __name__ == "__main__":
    for question in ["Can I leave at 1 pm?", "Is there a swimming pool, and do dogs swim?"]:
        print(question, ask(question))
