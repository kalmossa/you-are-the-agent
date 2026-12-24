from collections import Counter


def agreement(first, second):
    """Cohen's kappa: how far two people agree, once luck is taken away. ~ Le kappa de Cohen : à quel point deux personnes sont d'accord, la chance enlevée."""
    total = len(first)
    same = sum(a == b for a, b in zip(first, second)) / total
    counts = Counter(first), Counter(second)
    luck = sum(counts[0][label] * counts[1][label] for label in counts[0]) / total**2
    return same, (same - luck) / (1 - luck)


if __name__ == "__main__":
    # 20 answers read by two people: g = good, b = bad ~ 20 réponses lues par deux personnes : g = bonne, b = mauvaise
    lea = "ggggggggggggggggbbgb"
    sam = "ggggggggggggggbggbgb"
    same, kappa = agreement(lea, sam)
    print(f"same mark: {same:.0%}, kappa: {kappa:.2f}")
    print("read together:", [i for i, (a, b) in enumerate(zip(lea, sam)) if a != b])
