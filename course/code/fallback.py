def answer(question, models, check):
    """The cheapest model first. The next one only if the answer doesn't pass the check."""
    tried = []
    for name, call in models:
        try:
            text = call(question)
        except TimeoutError:
            tried.append(f"{name}: no answer")
            continue
        if check(text):
            return text, [*tried, f"{name}: ok"]
        tried.append(f"{name}: refused by the check")
    return "I couldn't find out. A person will answer you.", tried


if __name__ == "__main__":
    def down(question):
        raise TimeoutError

    models = [("small", lambda question: "maybe"), ("large", down), ("other provider", lambda question: "Until 1 pm.")]
    print(answer("Until when can I stay?", models, lambda text: "pm" in text))
