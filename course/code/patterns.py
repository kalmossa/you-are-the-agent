from concurrent.futures import ThreadPoolExecutor

from llm import chat


def ask(prompt, schema=None):
    return chat([{"role": "user", "content": prompt}], schema=schema)["content"]


def route(message):
    """Routing: a small question first, then the right specialist."""
    kind = ask(f"Classify this message of a guest: {message}", {"type": "string", "enum": ["question", "breakdown", "money"]}).strip('"')
    # The model picks the way. The code decides what each way may do.
    # ~ Le modèle choisit la voie. Le code décide de ce que chaque voie a le droit de faire.
    return {"question": "answer it", "breakdown": "call the plumber", "money": "ask the host"}[kind]


def vote(question, times=3):
    """Parallelization: the same question several times, then the majority."""
    with ThreadPoolExecutor() as pool:
        answers = list(pool.map(lambda _: ask(question, {"type": "string", "enum": ["yes", "no"]}).strip('"'), range(times)))
    return max(set(answers), key=answers.count)


def improve(task, check, rounds=3):
    """Evaluator-optimizer: a check says what is wrong, and the model starts again."""
    text = ask(task)
    for _ in range(rounds):
        problem = check(text)
        if not problem:
            break
        text = ask(f"{task}\n\nYour last try:\n{text}\n\nProblem: {problem}\nWrite it again.")
    return text


if __name__ == "__main__":
    print(route("The shower is cold and there is water on the floor"))
    print(vote("Is this message rude? 'Could you send me the code, please?'"))
    print(improve("Write a sign for the bins of a courtyard.", lambda text: f"{len(text)} characters, the limit is 80" if len(text) > 80 else None))
