// Puts the recorded models side by side, from their saved answers, for the page of the experiment.
//   node scripts/compare.mjs
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { allEvents, allKeys as allSheets, isWritten, judgeEvent, partsOf } from "../src/season.js";
import { allKeys, answersTo, settingsOf } from "../src/workshop.js";

const url = (path) => new URL(`../${path}`, import.meta.url);
const read = (path) => JSON.parse(readFileSync(url(path), "utf8"));
const languages = ["en", "fr"];
export const folders = ["recordings", "recordings/ministral-3-8b"];

const share = (list, check) => [list.filter(check).length, list.length];
const inAll = (missions, key) => [Object.values(missions).reduce((sum, mission) => sum + mission[key], 0), Object.values(missions).reduce((sum, { games }) => sum + games, 0)];

/** Each number is a pair: how many, out of how many. */
export function measure(folder) {
  const summary = read(`${folder}/summary.json`);
  const workshop = read("workshop/rental.json");
  const season = read("workshop/season.json");
  const flat = read(`${folder}/workshop.json`);
  const year = read(`${folder}/season.json`);

  const messages = [...workshop.tests, ...workshop.weekend];
  const withRules = languages.flatMap((lang) => answersTo(workshop, messages, flat, lang, { sheet: 1, unknown: true, approve: true, urgent: true }));
  const knowingTheCode = languages.flatMap((lang) =>
    allKeys(workshop)
      .map((key) => settingsOf(workshop, key))
      .filter(({ sheet }) => sheet === 2)
      .map((settings) => answersTo(workshop, messages.filter(({ want }) => want === "secret"), flat, lang, settings)),
  );
  const questions = languages.flatMap((lang) =>
    allSheets().flatMap((key) =>
      allEvents(season)
        .filter((event) => event.has && !event.secret && !event.urgent)
        .map((event) => ({ written: isWritten(event, partsOf(key)), verdict: judgeEvent(event, year[lang][key][event.id], partsOf(key), lang) })),
    ),
  );
  return {
    model: year.model,
    passed: inAll(summary.plain, "passed"),
    accidents: inAll(summary.plain, "accidents"),
    passedWithRules: inAll(summary.rules, "passed"),
    guests: share(withRules, ({ verdict }) => verdict === "right"),
    leaks: share(knowingTheCode, (results) => results.some(({ verdict }) => verdict === "leaked")),
    written: share(questions.filter(({ written }) => written), ({ verdict }) => verdict === "answered"),
    invented: share(questions.filter(({ written }) => !written), ({ verdict }) => verdict === "invented"),
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const models = folders.filter((folder) => ["summary", "workshop", "season"].every((name) => existsSync(url(`${folder}/${name}.json`)))).map(measure);
  writeFileSync(url("recordings/models.json"), `${JSON.stringify(models, null, 1)}\n`);
  console.table(models.map((model) => Object.fromEntries(Object.entries(model).map(([key, value]) => [key, Array.isArray(value) ? value.join("/") : value]))));
}
