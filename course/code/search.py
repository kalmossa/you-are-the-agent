import math
import re
from collections import Counter


def words(text):
    return re.findall(r"\w+", text.lower())


class BM25:
    """Search by words. A rare word counts more, and a long page doesn't win by being long."""

    def __init__(self, pages, k=1.5, b=0.75):
        self.pages = [Counter(words(page)) for page in pages]
        self.length = [sum(page.values()) for page in self.pages]
        self.mean = sum(self.length) / len(pages)
        self.found_in = Counter(word for page in self.pages for word in page)
        self.k, self.b = k, b

    def score(self, i, question):
        total = 0
        for word in words(question):
            n = self.found_in[word]
            rarity = math.log(1 + (len(self.pages) - n + 0.5) / (n + 0.5))
            times = self.pages[i][word]
            total += rarity * times * (self.k + 1) / (times + self.k * (1 - self.b + self.b * self.length[i] / self.mean))
        return total

    def search(self, question, top=5):
        order = sorted(range(len(self.pages)), key=lambda i: -self.score(i, question))
        return [i for i in order if self.score(i, question) > 0][:top]


def fuse(*lists, k=60):
    """Reciprocal rank fusion: only the ranks count, so the scores never need to be on the same scale."""
    points = Counter()
    for ranked in lists:
        for rank, page in enumerate(ranked, start=1):
            points[page] += 1 / (k + rank)
    return [page for page, _ in points.most_common()]


if __name__ == "__main__":
    pages = [
        "Error E-4012: the lock has lost its network. Restart the box.",
        "The door doesn't open: hold the handle up, then type the code.",
        "Late check-out: until 1 pm, 15 euros, ask the host the day before.",
        "The heating: turn the valve at the bottom left of the radiator.",
    ]
    by_words = BM25(pages).search("E-4012 door")
    by_meaning = [1, 0, 3]  # what a vector search could return ~ ce que rendrait une recherche par vecteurs
    print(by_words, by_meaning, "->", fuse(by_words, by_meaning))
