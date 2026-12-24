// Records how a real model answers the guests of the year, for everything the player can write in its sheet.
//   node scripts/season.mjs [--model qwen3.5:9b] [--parallel 2] [--limit 0]
// Needs Ollama. Answers already saved are kept.
import { say } from "../src/engine.js";
import { allEvents, allKeys, partsOf, seasonPrompt } from "../src/season.js";
import { form } from "../src/workshop.js";
import { chat, folder, read, readSaved, record } from "./ollama.mjs";

const path = `${folder}/season.json`;
const workshop = read("workshop/rental.json");
const season = read("workshop/season.json");
const saved = readSaved(path);
const jobs = [];

for (const lang of ["fr", "en"]) {
  saved[lang] ??= {};
  for (const key of allKeys()) {
    const answers = (saved[lang][key] ??= {});
    const system = seasonPrompt(workshop, season, partsOf(key), lang);
    for (const { id, text } of allEvents(season)) {
      if (answers[id]) continue;
      jobs.push(async () => {
        const { content } = await chat(system, say(text, lang), 200, { format: form });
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
