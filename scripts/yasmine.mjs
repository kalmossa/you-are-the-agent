// Yasmine at home, with a local model instead of Cloudflare (Ollama must be running).
//   node scripts/yasmine.mjs          the relay, on http://localhost:4310, for the site opened with npm start
//   node scripts/yasmine.mjs --check  asks her the questions of test/yasmine.json and test/yasmine-traps.json
import { createServer } from "node:http";
import { readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import relay, { answer, check, limits } from "../relay/worker.js";
import { engine, gather } from "../src/search.js";
import { languages, readPassages } from "./course.mjs";

const { values } = parseArgs({ options: { model: { type: "string", default: "qwen3.5:9b" }, check: { type: "boolean" }, lang: { type: "string" }, from: { type: "string", default: "0" }, count: { type: "string", default: "100" }, traps: { type: "boolean" }, save: { type: "string" } } });

const AI = {
  async run(_, { max_completion_tokens: length, chat_template_kwargs, ...asked }) {
    const response = await fetch("http://127.0.0.1:11434/v1/chat/completions", { method: "POST", body: JSON.stringify({ ...asked, model: values.model, max_tokens: length, reasoning_effort: "none", seed: 1 }) });
    if (!response.ok) throw new Error(await response.text());
    return response.json();
  },
};
const env = { AI, SITE: "http://localhost:4300/", ORIGIN: "http://localhost:4300" };

if (values.check) {
  const read = (name) => JSON.parse(readFileSync(new URL(`../test/${name}.json`, import.meta.url), "utf8"));
  const questions = read(values.traps ? "yasmine-traps" : "yasmine").slice(Number(values.from), Number(values.from) + Number(values.count));
  const results = [];
  for (const lang of values.lang ? [values.lang] : languages) {
    const find = engine(readPassages(lang));
    const word = new Map(readPassages(lang).map((one) => [one.id, one.word ?? one.id.split("#")[0]]));
    const jobs = [...questions];
    await Promise.all([0, 1].map(async () => {
      for (let question = jobs.shift(); question; question = jobs.shift()) {
        const from = Date.now();
        const ids = gather(find, question[lang]);
        let reply = await answer(check({ lang, question: question[lang], passages: ids }), env);
        const { search } = reply;
        if (search) {
          const more = find(search, limits.passages).map(({ id }) => id).filter((id) => !ids.includes(id)).slice(0, limits.first);
          reply = await answer(check({ lang, question: question[lang], passages: [...ids, ...more, ...(more.length ? [] : ["none#0"])] }), env);
        }
        const cited = Object.values(reply.sources ?? {}).map((id) => word.get(id));
        results.push({ lang, question: question[lang], right: question.in ? cited.some((id) => question.in.includes(id)) : undefined, search, cited, text: reply.text, seconds: Math.round((Date.now() - from) / 1000) });
      }
    }));
  }
  if (values.save) writeFileSync(values.save, JSON.stringify(results, null, 1));
  for (const { lang, right, question, search, cited, text, seconds } of results) console.log(`${right === undefined ? "" : right ? "OK " : "NO "}${lang} ${question}${search ? ` {${search}}` : ""} [${cited}] ${seconds}s\n   ${text.replace(/\n/g, " / ")}`);
  if (!values.traps) console.log(`${results.filter(({ right }) => right).length} of ${results.length}`);
} else {
  createServer(async (request, response) => {
    let body = "";
    for await (const piece of request) body += piece;
    const reply = await relay.fetch(new Request(`http://localhost:4310${request.url}`, { method: request.method, headers: request.headers, ...(body && { body }) }), env);
    response.writeHead(reply.status, Object.fromEntries(reply.headers)).end(await reply.text());
  }).listen(4310, "127.0.0.1", () => console.log("Yasmine: http://localhost:4310"));
}
