// Measures again the chances shown in the warm-up, with a local Ollama server.
//   node scripts/warmup.mjs [model]
import { readFileSync, writeFileSync } from "node:fs";

const path = new URL("../levels/warmup.json", import.meta.url);
const warmup = JSON.parse(readFileSync(path));
const model = process.argv[2] ?? warmup.model;
const host = process.env.OLLAMA_URL ?? "http://127.0.0.1:11434";

for (const { prompt, words } of [...warmup.en, ...warmup.fr]) {
  const response = await fetch(`${host}/api/generate`, {
    method: "POST",
    // "raw" sends the sentence as it is, without turning it into a chat message.
    body: JSON.stringify({ model, prompt, raw: true, stream: false, logprobs: true, top_logprobs: 20, options: { num_predict: 1 } }),
  });
  const top = (await response.json()).logprobs[0].top_logprobs;
  for (const word of Object.keys(words)) {
    const found = top.find(({ token }) => token === ` ${word}`);
    if (!found) throw new Error(`“${word}” is not among the 20 likeliest words after “${prompt}”`);
    words[word] = Math.round(1000 * Math.exp(found.logprob)) / 10;
  }
}
Object.assign(warmup, { model, date: new Date().toISOString().slice(0, 10) });
writeFileSync(path, `${JSON.stringify(warmup, null, 2)}\n`);
