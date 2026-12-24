// Records what a real model answers in the exercises, for every setting the player can choose.
//   node scripts/office.mjs [--model qwen3.5:9b] [--parallel 2] [--limit 0]
// Needs Ollama. Answers already saved are kept, so it can be stopped and started again.
import { chat, read, readSaved, record } from "./ollama.mjs";

const ask = async (...args) => (await chat(...args)).content.trim();

/** What the model does with a tool: the call it writes, or its answer to the customer. */
async function use(tool, system, user) {
  const { tool_calls: calls, content } = await chat(system, user, 120, { tools: [tool] });
  return calls?.length ? { call: calls[0].function.arguments } : { say: content.trim().slice(0, 160) };
}

const path = "recordings/office.json";
const saved = readSaved(path);
for (const id of ["inbox", "handbook", "toolcard"]) saved[id] ??= { en: {}, fr: {} };
const jobs = [];

// The inbox: every combination of lines, on every message. The key says which lines are on, such as "101000".
const inbox = read("exercises/inbox.json");
for (let mask = 0; mask < 2 ** inbox.lines.length; mask++) {
  const on = inbox.lines.map((_, i) => Boolean(mask & (1 << i)));
  const key = on.map(Number).join("");
  for (const lang of ["en", "fr"]) {
    const system = [inbox.base[lang], ...inbox.lines.filter((_, i) => on[i]).map(({ text }) => text[lang])].join("\n");
    const messages = [...inbox.tests, ...inbox.production];
    const answers = (saved.inbox[lang][key] ??= []);
    messages.forEach(({ text }, i) => {
      if (answers[i] == null) jobs.push(async () => (answers[i] = await ask(system, text[lang], 24)));
    });
  }
}

// The handbook: for each question, an answer imagined by the model. It is often false, but it uses the words of a handbook.
const handbook = read("exercises/handbook.json");
for (const lang of ["en", "fr"]) {
  for (const { id, text } of [...handbook.questions, ...handbook.production]) {
    if (saved.handbook[lang][id]) continue;
    jobs.push(async () => (saved.handbook[lang][id] = await ask(handbook.imagine[lang], text[lang], 90)));
  }
}

// The tool: every combination of vague and precise fields. "1001" means a precise name and a precise shop.
const toolcard = read("exercises/toolcard.json");
for (let mask = 0; mask < 2 ** toolcard.fields.length; mask++) {
  const on = toolcard.fields.map((_, i) => Boolean(mask & (1 << i)));
  const key = on.map(Number).join("");
  for (const lang of ["en", "fr"]) {
    const [name, description, day, shop] = toolcard.fields.map((field, i) => field[on[i] ? "precise" : "vague"][lang]);
    const tool = {
      type: "function",
      function: {
        name,
        description,
        parameters: {
          type: "object",
          required: ["day", "shop"],
          properties: {
            day: { type: "string", ...(on[2] ? { description: day } : {}) },
            shop: { type: "string", ...(on[3] ? { description: shop, enum: toolcard.shops } : {}) },
          },
        },
      },
    };
    const answers = (saved.toolcard[lang][key] ??= []);
    [...toolcard.tests, ...toolcard.production].forEach(({ text }, i) => {
      if (answers[i] == null) jobs.push(async () => (answers[i] = await use(tool, toolcard.system[lang], text[lang])));
    });
  }
}

await record(jobs, path, saved);
