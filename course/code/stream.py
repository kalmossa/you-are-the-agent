import json
import urllib.request

from llm import MODEL, URL

body = {"model": MODEL, "think": False, "messages": [{"role": "user", "content": "Count from 1 to 5."}]}
request = urllib.request.Request(f"{URL}/api/chat", json.dumps(body).encode())

# One line of JSON per piece of text, as soon as it exists.
# ~ Une ligne de JSON par morceau de texte, dès qu'il existe.
with urllib.request.urlopen(request, timeout=120) as response:
    for line in response:
        piece = json.loads(line)
        print(piece["message"]["content"], end="", flush=True)
print()
