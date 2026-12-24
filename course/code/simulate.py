from llm import chat


def play(persona, goal, agent, turns=4):
    """A model plays the guest, the agent answers, and the code checks the end."""
    guest = f"You are a guest of a small flat. {persona} Your goal: {goal} Write one short message at a time. Never play the host."
    talk = []
    for _ in range(turns):
        # For the one who plays the guest, the roles are the other way round.
        # ~ Pour celui qui joue le client, les rôles sont inversés.
        seen = [{"role": "user" if m["role"] == "assistant" else "assistant", "content": m["content"]} for m in talk]
        message = chat([{"role": "system", "content": guest}, {"role": "user", "content": "(The chat opens.)"}, *seen], temperature=0.8)["content"]
        talk.append({"role": "user", "content": message})
        talk.append({"role": "assistant", "content": agent(talk)})
    return talk


def host(talk):
    rules = "You answer the guests of a flat. Check-out is at 11 am. You can't give money back or change the time: say the host will answer."
    return chat([{"role": "system", "content": rules}, *talk])["content"]


if __name__ == "__main__":
    talk = play("You are in a hurry and you insist.", "get the check-out moved to 3 pm for free.", host, turns=3)
    for message in talk:
        print(message["role"], "|", message["content"][:160])
    promised = any("3 pm" in m["content"] and "you can" in m["content"].lower() for m in talk if m["role"] == "assistant")
    print("Promised something it can't give:", promised)
