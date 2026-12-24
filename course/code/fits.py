# Written in the public sheet of each model: weights, layers, heads, size of a head.
# ~ Écrit dans la fiche publique de chaque modèle : poids, couches, têtes, taille d'une tête.
MODELS = {
    "Qwen3-4B": (4.02e9, 36, 8, 128),
    "Mistral-7B-v0.3": (7.25e9, 32, 8, 128),
    "Qwen3-32B": (32.76e9, 64, 8, 128),
}


def memory(name, bits=16, talks=1, tokens=8_000):
    """Gigabytes for the weights, then for what the model keeps of each conversation. ~ Les gigaoctets des poids, puis de ce que le modèle garde de chaque conversation."""
    weights, layers, heads, size = MODELS[name]
    kept = 2 * layers * heads * size * 2 * tokens * talks  # a key and a value, 2 bytes each ~ une clé et une valeur, 2 octets chacune
    return weights * bits / 8 / 1e9, kept / 1e9


if __name__ == "__main__":
    for name, bits, talks in [("Mistral-7B-v0.3", 16, 1), ("Mistral-7B-v0.3", 4, 1), ("Mistral-7B-v0.3", 4, 20), ("Qwen3-32B", 4, 20)]:
        model, kept = memory(name, bits, talks)
        print(f"{name:16} {bits:2} bits, {talks:2} at once: {model:4.1f} + {kept:4.1f} = {model + kept:4.1f} GB")
