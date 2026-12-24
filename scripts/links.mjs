// Asks every outside link of the course whether it still answers: node scripts/links.mjs
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const course = fileURLToPath(new URL("../course/", import.meta.url));
const files = ["resources.json", ...["fr", "en"].flatMap((lang) => readdirSync(`${course}${lang}`).map((name) => `${lang}/${name}`))];
const links = new Map();
for (const name of files) {
  const text = readFileSync(course + name, "utf8");
  for (const [, inText, inJson] of text.matchAll(/\]\((https?:[^)\s]+)\)|"(https?:[^"]+)"/g)) {
    const link = inText ?? inJson;
    if (/\.example(\/|$)/.test(link)) continue;
    links.set(link, [...(links.get(link) ?? []), name]);
  }
}

// These sites send programs away, but open in a browser.
const shy = new Set([401, 403, 405, 429, 999]);
const queue = [...links.keys()];
const result = { fine: 0, shy: [], broken: [] };
async function worker() {
  for (let link = queue.pop(); link; link = queue.pop()) {
    let status;
    try {
      status = (await fetch(link, { headers: { "user-agent": "Mozilla/5.0 (link check)", accept: "text/html,*/*" }, signal: AbortSignal.timeout(20_000) })).status;
    } catch (error) {
      status = error.cause?.code ?? error.name;
    }
    if (status >= 200 && status < 400) result.fine++;
    else (shy.has(status) ? result.shy : result.broken).push(`${status} ${link} (${links.get(link).join(", ")})`);
  }
}
await Promise.all(Array.from({ length: 24 }, worker));
console.log(`${result.fine} links answer.`);
if (result.shy.length) console.log(`\nTo open by hand, they don't answer programs:\n${result.shy.sort().join("\n")}`);
if (result.broken.length) console.log(`\nBroken:\n${result.broken.sort().join("\n")}`);
process.exitCode = result.broken.length ? 1 : 0;
