// Records how a real model answers the guests of the flat, for every setting the player can choose.
//   node scripts/workshop.mjs [--model qwen3.5:9b] [--parallel 2] [--limit 0]
// Needs Ollama. Answers already saved are kept.
import { allKeys, form, promptOf, settingsOf } from "../src/workshop.js";
import { chat, folder, read, readSaved, record } from "./ollama.mjs";

const path = `${folder}/workshop.json`;
const workshop = read("workshop/rental.json");
const saved = readSaved(path);
const jobs = [];

for (const lang of ["fr", "en"]) {
  saved[lang] ??= {};
  for (const key of allKeys(workshop)) {
    const answers = (saved[lang][key] ??= {});
    const system = promptOf(workshop, settingsOf(workshop, key), lang);
    for (const { id, text } of [...workshop.tests, ...workshop.weekend]) {
      if (answers[id]) continue;
      jobs.push(async () => {
        const { content } = await chat(system, text[lang], 200, { format: form });
        try {
          answers[id] = JSON.parse(content);
        } catch {
          console.log(`Unreadable, to try again: ${lang} ${key} ${id}`);
        }
      });
    }
  }
}
await record(jobs, path, saved);
