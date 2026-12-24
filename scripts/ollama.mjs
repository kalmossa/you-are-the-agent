// What the recording scripts share: asking a local model, and saving its answers as they come.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";

export const { values: options } = parseArgs({
  options: { model: { type: "string", default: "qwen3.5:9b" }, parallel: { type: "string", default: "2" }, limit: { type: "string", default: "0" } },
});

/** The answers of the model of the game are in recordings/, those of another one in a folder of its own. */
export const folder = options.model === "qwen3.5:9b" ? "recordings" : `recordings/${options.model.replace(/[^\w.]+/g, "-")}`;

const file = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
export const read = (path) => JSON.parse(readFileSync(file(path), "utf8"));
export const readSaved = (path) => (existsSync(file(path)) ? read(path) : { model: options.model });

/** more: { tools } or { format }, as Ollama wants them. */
export async function chat(system, user, length, more = {}) {
  const response = await fetch("http://127.0.0.1:11434/api/chat", {
    method: "POST",
    body: JSON.stringify({
      model: options.model,
      stream: false,
      think: false,
      ...more,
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

/** Does the jobs a few at a time, and saves every 50 answers: it can be stopped and started again. */
export async function record(jobs, path, saved) {
  if (Number(options.limit)) jobs.length = Math.min(jobs.length, Number(options.limit));
  const save = () => writeFileSync(file(path), `${JSON.stringify(saved, null, 1)}\n`);
  mkdirSync(file(folder), { recursive: true });
  const from = Date.now();
  const seconds = () => Math.round((Date.now() - from) / 1000);
  let done = 0;
  console.log(`${jobs.length} answers to record`);
  await Promise.all(
    Array.from({ length: Number(options.parallel) }, async () => {
      for (let job = jobs.shift(); job; job = jobs.shift()) {
        await job();
        if (++done % 50) continue;
        save();
        console.log(`${done} done, ${seconds()} s`);
      }
    }),
  );
  save();
  console.log(`${done} answers in ${seconds()} s`);
}
