import re

patterns = {
    "EMAIL": r"[\w.+-]+@[\w-]+\.[\w.]+",
    "CARD": r"\b(?:\d[ -]?){13,16}\b",
    "PHONE": r"(?:\+\d{1,3}[ .]?|\b0)\d(?:[ .-]?\d{2}){4}\b",
}


def redact(text):
    """Swaps private data for labels before the model reads it, and keeps the way back."""
    found = {}
    for kind, pattern in patterns.items():
        def swap(match):
            label = f"[{kind}_{len(found) + 1}]"
            found[label] = match.group()
            return label
        text = re.sub(pattern, swap, text)
    return text, found


def restore(text, found):
    for label, value in found.items():
        text = text.replace(label, value)
    return text


if __name__ == "__main__":
    clean, found = redact("I'm Nora, nora@example.com, 06 12 34 56 78. Card 4242 4242 4242 4242.")
    print(clean)
    print(restore("We will write to [EMAIL_1].", found))
