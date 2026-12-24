import json

from llm import chat

schema = {
    "type": "object",
    "properties": {
        # First the proof, then the answer. ~ D'abord la preuve, ensuite la réponse.
        "quote": {"type": "string", "description": "The words of the mail that give the amount"},
        "amount": {"type": ["number", "null"], "description": "Amount to pay in euros. null if the mail gives none"},
        "kind": {"type": "string", "enum": ["invoice", "refund", "other"]},
    },
    "required": ["quote", "amount", "kind"],
}


def read_mail(mail):
    prompt = f"Extract the amount to pay from this mail.\n\n<mail>\n{mail}\n</mail>"
    data = json.loads(chat([{"role": "user", "content": prompt}], schema=schema)["content"])
    # The shape is right. The content still has to be checked.
    # ~ La forme est bonne. Le contenu, lui, reste à vérifier.
    if data["quote"] and data["quote"] not in mail:
        raise ValueError(f"Not in the mail: {data['quote']}")
    return data


if __name__ == "__main__":
    print(read_mail("Hello, please find invoice 2041. Total due: 480.50 euros before Friday."))
    print(read_mail("Hello, the invoice will follow next week. Have a nice day!"))
