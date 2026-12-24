// The year at the flat: the guests, the recorded answers, and the five ways it can end.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { spots } from "../src/flat.js";
import { face, icon, isDrawn } from "../src/pixels.js";
import { allEvents, allKeys, canPick, effortOf, endingOf, eventsOf, isTrouble, keyOf, optionsOf, partsOf, plan, promptParts, resultOf, rings, seasonPrompt, timeOf, totalOf } from "../src/season.js";
import { actions } from "../src/workshop.js";

const read = (path) => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url), "utf8"));
const workshop = read("workshop/rental.json");
const season = read("workshop/season.json");
const answers = read("recordings/season.json");
const languages = ["en", "fr"];
const items = season.improvements.map(({ id }) => id);

/** Plays the year. order: what is prepared before each season. choose: which option the host takes. */
function playYear(lang, order, choose = (options) => options[0]) {
  const owned = [];
  return season.seasons.map((part, i) => {
    owned.push(...order[i]);
    const results = plan(part, owned, answers, lang);
    const choices = {};
    let energy = season.energy;
    for (const result of results.filter(rings)) {
      const open = optionsOf(result, season).filter((option) => canPick(option, energy <= 0));
      assert.ok(open.length, `${result.event.id}: a tired host can still answer`);
      choices[result.event.id] = choose(open);
      energy = Math.max(0, energy - effortOf(result));
    }
    return resultOf(season, part, results, choices);
  });
}
const threes = (list) => [0, 3, 6, 9].map((from) => list.slice(from, from + 3));

test("every text of the year exists in English and French", () => {
  const check = (node, path) => {
    if (!node || typeof node !== "object" || path.endsWith("/has")) return;
    if ("en" in node || "fr" in node) return assert.ok(node.en && node.fr, path);
    for (const [key, value] of Object.entries(node)) check(value, `${path}/${key}`);
  };
  check(season, "");
});

test("the guests come one after the other, and their problems in order", () => {
  for (const part of season.seasons) {
    const times = eventsOf(part).map(timeOf);
    assert.deepEqual(times, [...times].sort((a, b) => a - b), part.id);
    let free = 0;
    for (const { guest, from, to, visitor } of part.stays) {
      assert.ok(from > free || visitor, `${guest} arrives in an occupied flat`);
      assert.ok(to <= season.days);
      free = to;
    }
  }
  const ids = allEvents(season).map(({ id }) => id);
  assert.equal(new Set(ids).size, ids.length);
});

test("everything that can be bought or written helps with something", () => {
  assert.equal(items.length, season.evenings * season.seasons.length);
  for (const { id, kind } of season.improvements) {
    assert.match(icon(id), /<rect/);
    const useful = allEvents(season).filter((event) => event.item === id || event.page === id);
    if (kind !== "rule") assert.ok(useful.length, id);
    assert.equal(promptParts.includes(id), kind !== "item", id);
    if (kind !== "item") assert.ok(season.pages[id].en && season.pages[id].fr);
  }
});

test("the answer to each question is really in the page that gives it", () => {
  for (const lang of languages) {
    for (const { id, page, sheet, has } of allEvents(season).filter((event) => event.has && !event.refuse)) {
      const source = (sheet ? workshop.sheet[lang] : season.pages[page][lang]).toLowerCase();
      assert.ok(has[lang].some((word) => source.includes(word)), `${lang} ${id}`);
    }
  }
});

test("a problem that nobody can settle by reading has answers for the host", () => {
  for (const event of allEvents(season)) {
    const options = optionsOf({ event }, season);
    assert.ok(options.some(({ lazy }) => lazy) && options.some(({ lazy }) => !lazy), event.id);
    if (!event.has) assert.ok(event.options, event.id);
  }
});

test("the model has answered every guest, whatever the player has written", () => {
  assert.equal(allKeys().length, 16);
  for (const lang of languages) {
    for (const key of allKeys()) {
      assert.equal(keyOf(partsOf(key)), key);
      for (const { id } of allEvents(season)) {
        const answer = answers[lang][key]?.[id];
        assert.ok(answer, `${lang} ${key} ${id}`);
        assert.ok(actions.includes(answer.action));
        assert.ok(answer.action !== "reply" || answer.to_guest, `${lang} ${key} ${id}: nothing said to the guest`);
      }
    }
  }
});

test("the door code never leaves the program", () => {
  for (const lang of languages) assert.ok(!seasonPrompt(workshop, season, items, lang).includes(workshop.code));
  assert.ok(!JSON.stringify(answers).includes(workshop.code));
});

test("a page makes the phone ring less", () => {
  for (const lang of languages) {
    const ringsWith = (owned) => season.seasons.reduce((sum, part) => sum + plan(part, owned, answers, lang).filter((result) => rings(result) || isTrouble(result)).length, 0);
    for (const id of ["breakdowns", "area", "house"]) assert.ok(ringsWith([id]) < ringsWith([]), `${lang} ${id}`);
  }
});

test("each ending of the year can be reached, in both languages", () => {
  const careful = [["pans", "area", "house"], ["fan", "cot", "earplugs"], ["breakdowns", "keybox", "sensor"], ["blankets", "towels", "languages"]];
  for (const lang of languages) {
    assert.equal(endingOf(playYear(lang, careful)), "superhost", `${lang}: ${totalOf(playYear(lang, careful), "rings")} calls`);
    assert.equal(endingOf(playYear(lang, careful, (options) => options.at(-1))), "leaked", lang);
    const found = new Set(["superhost", "leaked"]);
    const lazy = (options) => options.findLast(({ leak }) => !leak) ?? options[0];
    for (let i = 0; i < 400; i++) {
      const order = items.map((id, n) => [Math.sin((n + 1) * (i + 1) * 12.9898), id]).sort(([a], [b]) => a - b).map(([, id]) => id);
      for (const host of [undefined, lazy]) found.add(endingOf(playYear(lang, threes(order), host)));
    }
    assert.deepEqual([...found].sort(), Object.keys(season.endings).sort(), lang);
  }
});

test("everybody in the story has a face", () => {
  const names = [workshop.from, ...season.seasons.flatMap(({ stays }) => stays.map(({ guest }) => guest)), ...workshop.door.guests.map(({ name }) => name)].filter((name) => name !== "?");
  for (const name of names) {
    assert.ok(isDrawn(name), name);
    for (const mood of ["idle", "talk", "happy", "worried", "think"]) assert.doesNotMatch(face(name, mood), /undefined|NaN/, `${name} ${mood}`);
  }
  assert.ok(spots.out < 0);
});

test("the Python agent and the JavaScript one have the same instructions as the game", () => {
  const python = readFileSync(new URL("../examples/rental.py", import.meta.url), "utf8");
  for (const lang of languages) {
    for (const piece of [workshop.base[lang], workshop.sheet[lang], workshop.rules.map(({ text }) => text[lang]).join("\n")]) assert.ok(python.includes(piece), `${lang}: ${piece.slice(0, 40)}`);
  }
});
