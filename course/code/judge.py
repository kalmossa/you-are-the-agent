import json

from llm import chat

schema = {
    "type": "object",
    "properties": {"why": {"type": "string"}, "verdict": {"type": "string", "enum": ["pass", "fail"]}},
    "required": ["why", "verdict"],
}


def judge(question, page, answer):
    """One question, two possible answers, and the reason before the verdict."""
    prompt = f"""Check one thing only: is everything in the answer written in the page?
pass: every fact of the answer is in the page. fail: at least one fact isn't.
Tone, length and politeness don't matter.

<page>{page}</page>
<question>{question}</question>
<answer>{answer}</answer>"""
    return json.loads(chat([{"role": "user", "content": prompt}], schema=schema)["content"])


page = "Late check-out: until 1 pm, 15 euros. Ask the host the day before."
# Judged by a person first. ~ Jugés d'abord par une personne.
examples = [
    ("You can stay until 1 pm for 15 euros.", "pass"),
    ("Yes, until 1 pm, and breakfast is included.", "fail"),
    ("Until 2 pm for 15 euros.", "fail"),
    ("Please ask the host the day before.", "pass"),
    ("It's free until 1 pm.", "fail"),
    ("A late check-out is possible until 1 pm.", "pass"),
]

if __name__ == "__main__":
    agree = 0
    for answer, person in examples:
        found = judge("Can I leave later?", page, answer)
        agree += found["verdict"] == person
        print(person, found["verdict"], "|", answer)
    print(f"The judge agrees with the person {agree} times out of {len(examples)}")
