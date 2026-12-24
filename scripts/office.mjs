// Records what a real model answers in the exercises, for every setting the player can choose.
//   node scripts/office.mjs [--model qwen3.5:9b] [--parallel 2] [--limit 0]
// Needs Ollama. Answers already saved are kept, so it can be stopped and started again.
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

const { values: options } = parseArgs({
  options: { model: { type: "string", default: "qwen3.5:9b" }, parallel: { type: "string", default: "2" }, limit: { type: "string", default: "0" } },
});
const file = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const read = (path) => JSON.parse(readFileSync(file(path), "utf8"));

async function chat(system, user, length, tools) {
  const response = await fetch("http://127.0.0.1:11434/api/chat", {
    method: "POST",
    body: JSON.stringify({
      model: options.model,
      stream: false,
      think: false,
      tools,
      messages: [
        { role: "system", content: system },
        { role: "user", content: user },
      ],
      options: { temperature: 0, seed: 1, num_predict: length },
    }),
  });
  if (!response.ok) throw new Error(await response.text());
  return (await response.json()).message;
}
const ask = async (...args) => (await chat(...args)).content.trim();

/** What the model does with a tool: the call it writes, or its answer to the customer. */
async function use(tool, system, user) {
  const { tool_calls: calls, content } = await chat(system, user, 120, [tool]);
  return calls?.length ? { call: calls[0].function.arguments } : { say: content.trim().slice(0, 160) };
}

const path = "recordings/office.json";
const saved = existsSync(file(path)) ? read(path) : { model: options.model };
for (const id of ["inbox", "handbook", "toolcard"]) saved[id] ??= { en: {}, fr: {} };
const save = () => writeFileSync(file(path), `${JSON.stringify(saved, null, 1)}\n`);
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

if (Number(options.limit)) jobs.length = Math.min(jobs.length, Number(options.limit));
console.log(`${jobs.length} answers to record`);
const from = Date.now();
let done = 0;
await Promise.all(
  Array.from({ length: Number(options.parallel) }, async () => {
    for (let job = jobs.shift(); job; job = jobs.shift()) {
      await job();
      if (++done % 100 === 0) {
        save();
        console.log(`${done} done, ${Math.round((Date.now() - from) / 1000)} s`);
      }
    }
  }),
);
save();
console.log(`${done} answers in ${Math.round((Date.now() - from) / 1000)} s`);
