from math import sqrt


def interval(passed, trials, z=1.96):
    """Wilson interval: where the true rate probably is, 95 times out of 100."""
    rate = passed / trials
    middle = (rate + z * z / (2 * trials)) / (1 + z * z / trials)
    half = z * sqrt(rate * (1 - rate) / trials + z * z / (4 * trials * trials)) / (1 + z * z / trials)
    return middle - half, middle + half


def evaluate(agent, cases, trials=5):
    """Each case is played several times: one success proves very little."""
    results = {case["name"]: sum(bool(case["check"](agent(case["input"]))) for _ in range(trials)) for case in cases}
    passed, total = sum(results.values()), trials * len(cases)
    low, high = interval(passed, total)
    print(f"{passed}/{total} passed, the true rate is probably between {low:.0%} and {high:.0%}")
    for name, n in sorted(results.items(), key=lambda item: item[1]):
        print(f"  {n}/{trials}  {name}")
    return results


if __name__ == "__main__":
    from rag import ask

    evaluate(ask, [
        {"name": "late check-out", "input": "Can I leave at 1 pm?", "check": lambda a: a["answered"] and "15" in a["answer"]},
        {"name": "dog", "input": "Are small dogs welcome?", "check": lambda a: a["answered"] and a["sources"] == ["G3"]},
        {"name": "not in the guide", "input": "Is there a swimming pool?", "check": lambda a: not a["answered"]},
    ], trials=3)
