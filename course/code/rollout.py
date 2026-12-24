from hashlib import sha256


def version(user, share, test="agent-42"):
    """The same person always gets the same version, without writing anything down. ~ La même personne a toujours la même version, sans rien enregistrer."""
    place = int(sha256(f"{test}:{user}".encode()).hexdigest(), 16) % 10_000
    return "new" if place < share * 100 else "old"


def decide(old, new, enough=200):
    """Safety first: one serious mistake stops everything, whatever the average says. ~ La sécurité d'abord : une seule erreur grave arrête tout, quelle que soit la moyenne."""
    if new["serious"]:
        return "go back"
    if new["asked"] < enough:
        return "wait"
    rate = {name: group["solved"] / group["asked"] for name, group in (("old", old), ("new", new))}
    return "go back" if rate["new"] < rate["old"] - 0.05 else "give it to more people"


if __name__ == "__main__":
    users = [f"user-{n}" for n in range(10_000)]
    print("on the new version at 5%:", sum(version(user, 5) == "new" for user in users))
    print("still on it at 25%:", all(version(user, 25) == "new" for user in users if version(user, 5) == "new"))
    old = {"asked": 5200, "solved": 4108, "serious": 0}
    print(decide(old, {"asked": 90, "solved": 80, "serious": 0}))
    print(decide(old, {"asked": 260, "solved": 211, "serious": 0}))
    print(decide(old, {"asked": 40, "solved": 39, "serious": 1}))
