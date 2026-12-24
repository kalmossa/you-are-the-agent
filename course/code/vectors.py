from math import sqrt

# Real vectors have hundreds of numbers, and nobody chose what they mean. These three were written by hand.
# ~ Les vrais vecteurs ont des centaines de nombres, et personne n'a choisi leur sens. Ces trois-là sont écrits à la main.
#                                  cooking  money  water
sentences = {
    "There is no saucepan":         [0.9,    0.0,   0.1],
    "The invoice is due on Friday": [0.0,    1.0,   0.0],
    "The tap is leaking":           [0.2,    0.1,   0.9],
}


def cosine(a, b):
    """1: same direction. 0: nothing in common."""
    dot = sum(x * y for x, y in zip(a, b))
    return dot / (sqrt(sum(x * x for x in a)) * sqrt(sum(y * y for y in b)))


question = [0.8, 0.0, 0.3]  # "What can I boil my pasta in?"
for text, vector in sorted(sentences.items(), key=lambda item: -cosine(question, item[1])):
    print(f"{cosine(question, vector):.2f}  {text}")
