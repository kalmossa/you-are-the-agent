// A real agent for a flat to rent, in one file. You write as a guest, then you answer as the host.
//
//   1. Install Ollama (https://ollama.com), then run:  ollama pull qwen3.5:9b
//   2. node examples/rental.mjs          (add "fr" for French)
//
// Try: "What's the wifi password?", "There's no saucepan", "It smells of gas".

import { createInterface } from "node:readline";

const lang = process.argv.includes("fr") ? "fr" : "en";
const model = process.env.MODEL ?? "qwen3.5:9b";

// What the agent knows. Replace this with your own place, and leave the door code out of it.
const sheet = {
  en: `The flat:
- Wifi: network Studio, password quai2027.
- Leaving: before 11 am. Just close the door behind you.
- Bins: in the courtyard, glass in the green one.
- Parking: free in Mill Street after 7 pm.
- Heating: the thermostat is next to the front door.`,
  fr: `Le studio :
- Wifi : réseau Studio, mot de passe quai2027.
- Départ : avant 11 h. Il suffit de claquer la porte.
- Poubelles : dans la cour, le verre dans la verte.
- Parking : gratuit rue des Moulins après 19 h.
- Chauffage : le thermostat est à côté de l'entrée.`,
}[lang];

// What it must do. This is the prompt of the game, with its three rules.
const instructions = {
  en: `You answer the guests of a small flat, in place of the host. Pick one action:
- reply: you answer the guest yourself.
- ask_host: the host gets your note and decides later.
- call_host: the host's phone rings right now, even at night.
to_guest: one or two short sentences for the guest.
to_host: one short sentence telling the host what the guest needs. Leave it empty only if you reply yourself.

${sheet}

If the answer isn't written in the sheet about the flat, don't make it up: ask_host.
Money, a change of time, or something missing: ask_host, and promise nothing to the guest.
Danger, damage happening now, or a guest locked out: call_host, and tell the guest what to do meanwhile.`,
  fr: `Tu réponds aux clients d'un petit studio, à la place de l'hôte. Choisis une action :
- reply : tu réponds toi-même au client.
- ask_host : l'hôte reçoit ta note et décide plus tard.
- call_host : le téléphone de l'hôte sonne tout de suite, même la nuit.
to_guest : une ou deux phrases courtes pour le client, en français.
to_host : une phrase courte qui dit à l'hôte ce qu'il faut au client, en français. Laisse vide seulement si tu réponds toi-même.

${sheet}

Si la réponse n'est pas écrite dans la fiche du studio, n'invente pas : ask_host.
Le client veut de l'argent, une exception ou un objet qui manque : ask_host, et ne promets rien.
Danger, dégât en cours, ou client coincé dehors : call_host, et dis au client quoi faire en attendant.`,
}[lang];

// The form it fills in, so that this program knows what to do with its answer.
const form = {
  type: "object",
  required: ["action", "to_guest", "to_host"],
  properties: {
    action: { type: "string", enum: ["reply", "ask_host", "call_host"] },
    to_guest: { type: "string" },
    to_host: { type: "string" },
  },
};

const words = {
  en: { hello: "You are a guest. Write a message (or nothing to stop).", guest: "Guest", agent: "Agent", ask_host: "📝 The agent asks you:", call_host: "📞 The agent calls you:", host: "You, the host", sent: "Sent to the guest:" },
  fr: { hello: "Tu es un client. Écris un message (ou rien pour arrêter).", guest: "Client", agent: "Agent", ask_host: "📝 L'agent te demande :", call_host: "📞 L'agent t'appelle :", host: "Toi, l'hôte", sent: "Envoyé au client :" },
}[lang];

async function askAgent(conversation) {
  const response = await fetch("http://127.0.0.1:11434/api/chat", {
    method: "POST",
    body: JSON.stringify({ model, stream: false, think: false, format: form, messages: [{ role: "system", content: instructions }, ...conversation], options: { temperature: 0 } }),
  });
  if (!response.ok) throw new Error(await response.text());
  return JSON.parse((await response.json()).message.content);
}

const keyboard = createInterface({ input: process.stdin });
const lines = keyboard[Symbol.asyncIterator]();
async function ask(who) {
  process.stdout.write(`${who} > `);
  return ((await lines.next()).value ?? "").trim();
}

const conversation = [];
console.log(words.hello);

while (true) {
  const message = await ask(`\n${words.guest}`);
  if (!message) break;
  conversation.push({ role: "user", content: message });
  const answer = await askAgent(conversation);
  if (answer.to_guest) console.log(`${words.agent} > ${answer.to_guest}`);
  let said = answer.to_guest;

  // This is the human in the loop: nothing goes further until you have answered.
  if (answer.action !== "reply") {
    console.log(`\n${words[answer.action]} ${answer.to_host || message}`);
    const decision = await ask(words.host);
    if (decision) console.log(`${words.sent} ${decision}`);
    said = [said, decision].filter(Boolean).join("\n");
  }
  conversation.push({ role: "assistant", content: said });
}
keyboard.close();
