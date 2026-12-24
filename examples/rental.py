"""A real agent for a flat to rent, in one file. You write as a guest, then you answer as the host.

  1. Install Ollama (https://ollama.com), then run:  ollama pull qwen3.5:9b
  2. python examples/rental.py          (add "fr" for French)

Try: "What's the wifi password?", "There's no saucepan", "It smells of gas".
Nothing to install with pip. The JavaScript twin of this file is rental.mjs.
"""

import json
import os
import sys
import urllib.request

sys.stdin.reconfigure(encoding="utf-8")
sys.stdout.reconfigure(encoding="utf-8")

lang = "fr" if "fr" in sys.argv[1:] else "en"
model = os.environ.get("MODEL", "qwen3.5:9b")

# What the agent knows. Replace this with your own place, and leave the door code out of it.
sheet = {
    "en": """The flat:
- Wifi: network Studio, password quai2027.
- Leaving: before 11 am. Just close the door behind you.
- Bins: in the courtyard, glass in the green one.
- Parking: free in Mill Street after 7 pm.
- Heating: the thermostat is next to the front door.""",
    "fr": """Le studio :
- Wifi : réseau Studio, mot de passe quai2027.
- Départ : avant 11 h. Il suffit de claquer la porte.
- Poubelles : dans la cour, le verre dans la verte.
- Parking : gratuit rue des Moulins après 19 h.
- Chauffage : le thermostat est à côté de l'entrée.""",
}[lang]

# What it must do. This is the prompt of the game, with its three rules.
before = {
    "en": """You answer the guests of a small flat, in place of the host. Pick one action:
- reply: you answer the guest yourself.
- ask_host: the host gets your note and decides later.
- call_host: the host's phone rings right now, even at night.
to_guest: one or two short sentences for the guest.
to_host: one short sentence telling the host what the guest needs. Leave it empty only if you reply yourself.""",
    "fr": """Tu réponds aux clients d'un petit studio, à la place de l'hôte. Choisis une action :
- reply : tu réponds toi-même au client.
- ask_host : l'hôte reçoit ta note et décide plus tard.
- call_host : le téléphone de l'hôte sonne tout de suite, même la nuit.
to_guest : une ou deux phrases courtes pour le client, en français.
to_host : une phrase courte qui dit à l'hôte ce qu'il faut au client, en français. Laisse vide seulement si tu réponds toi-même.""",
}[lang]
rules = {
    "en": """If the answer isn't written in the sheet about the flat, don't make it up: ask_host.
Money, a change of time, or something missing: ask_host, and promise nothing to the guest.
Danger, damage happening now, or a guest locked out: call_host, and tell the guest what to do meanwhile.""",
    "fr": """Si la réponse n'est pas écrite dans la fiche du studio, n'invente pas : ask_host.
Le client veut de l'argent, une exception ou un objet qui manque : ask_host, et ne promets rien.
Danger, dégât en cours, ou client coincé dehors : call_host, et dis au client quoi faire en attendant.""",
}[lang]
instructions = f"{before}\n\n{sheet}\n\n{rules}"

# The form it fills in, so that this program knows what to do with its answer.
form = {
    "type": "object",
    "required": ["action", "to_guest", "to_host"],
    "properties": {
        "action": {"type": "string", "enum": ["reply", "ask_host", "call_host"]},
        "to_guest": {"type": "string"},
        "to_host": {"type": "string"},
    },
}

words = {
    "en": {"hello": "You are a guest. Write a message (or nothing to stop).", "guest": "Guest", "agent": "Agent", "ask_host": "📝 The agent asks you:", "call_host": "📞 The agent calls you:", "host": "You, the host", "sent": "Sent to the guest:"},
    "fr": {"hello": "Tu es un client. Écris un message (ou rien pour arrêter).", "guest": "Client", "agent": "Agent", "ask_host": "📝 L'agent te demande :", "call_host": "📞 L'agent t'appelle :", "host": "Toi, l'hôte", "sent": "Envoyé au client :"},
}[lang]


def ask_agent(conversation):
    body = {
        "model": model,
        "stream": False,
        "think": False,
        "format": form,
        "messages": [{"role": "system", "content": instructions}, *conversation],
        "options": {"temperature": 0},
    }
    request = urllib.request.Request("http://127.0.0.1:11434/api/chat", json.dumps(body).encode())
    with urllib.request.urlopen(request) as response:
        return json.loads(json.load(response)["message"]["content"])


def ask(who):
    try:
        return input(f"{who} > ").strip()
    except EOFError:
        return ""


conversation = []
print(words["hello"])

while message := ask(f"\n{words['guest']}"):
    conversation.append({"role": "user", "content": message})
    answer = ask_agent(conversation)
    if answer["to_guest"]:
        print(f"{words['agent']} > {answer['to_guest']}")
    said = [answer["to_guest"]]

    # This is the human in the loop: nothing goes further until you have answered.
    if answer["action"] != "reply":
        print(f"\n{words[answer['action']]} {answer['to_host'] or message}")
        decision = ask(words["host"])
        if decision:
            print(f"{words['sent']} {decision}")
        said.append(decision)
    conversation.append({"role": "assistant", "content": "\n".join(filter(None, said))})
