// How good is the search of Yasmine? Sixty questions, and the lessons that answer them: node scripts/search.mjs
import { readFileSync } from "node:fs";
import { languages, readPassages } from "./course.mjs";
import { engine } from "../src/search.js";

const read = (name) => JSON.parse(readFileSync(new URL(`../test/${name}.json`, import.meta.url), "utf8"));
/** The words of the search were chosen while looking at the first list, never at the second one: only the second one is a fair test. */
export const lists = { seen: read("yasmine"), fair: read("yasmine-new") };

/** How often one of the right lessons is in the passages that are kept. */
export function measure(lang, questions, keep = 6) {
  const find = engine(readPassages(lang));
  const lost = questions.filter((question) => !find(question[lang], keep).some(({ id, word }) => question.in.includes(word ?? id.split("#")[0])));
  return { found: questions.length - lost.length, all: questions.length, lost };
}

if (process.argv[1]?.endsWith("search.mjs")) {
  for (const lang of languages) for (const [name, questions] of Object.entries(lists)) {
    const { found, all, lost } = measure(lang, questions);
    console.log(`${lang}, ${name}: ${found} of ${all}`);
    const find = engine(readPassages(lang));
    for (const question of lost) console.log(`  ${question[lang]}  ->  ${find(question[lang]).map(({ id, word }) => word ?? id).join(", ")}`);
  }
}
