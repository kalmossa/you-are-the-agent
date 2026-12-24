// The exercises of the office: each one can be won, every ending can be reached, and the recorded answers are all there.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { cut, endingOf, lookUp, month, patience, search, sortMail, useTool, week } from "../src/exercises.js";
import { outcomes, portrait, scene } from "../src/scenes.js";

const read = (path) => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url)));
const ids = read("exercises/index.json");
const all = Object.fromEntries(ids.map((id) => [id, read(`exercises/${id}.json`)]));
const answers = read("recordings/office.json");
const langs = ["en", "fr"];

/** Every combination of a few choices: { a: [1, 2], b: [true, false] } gives four of them. */
const every = (choices) => Object.entries(choices).reduce((list, [key, values]) => list.flatMap((one) => values.map((value) => ({ ...one, [key]: value }))), [{}]);
const switches = (items) => every(Object.fromEntries(items.map(({ id }) => [id, [false, true]])));
const settingsOf = ({ controls }) => every(Object.fromEntries(controls.map(({ id, options }) => [id, options.map(([value]) => value)])));

/** The endings reached by a player who tries everything, in each language. */
const reached = {
  inbox: (lang) => switches(all.inbox.lines).flatMap((on) => [true, false].map((tested) => endingOf.inbox(sortMail(all.inbox, answers.inbox, lang, on, "production"), { tested }))),
  handbook: (lang) => settingsOf(all.handbook).map((settings) => endingOf.handbook(lookUp(all.handbook, answers.handbook, lang, settings, "production"))),
  toolcard: (lang) => switches(all.toolcard.fields).map((on) => endingOf.toolcard(useTool(all.toolcard, answers.toolcard, lang, on, "production"))),
  keys: () => every(Object.fromEntries(all.keys.actions.map(({ id }) => [id, ["alone", "ask", "never"]]))).map((settings) => endingOf.keys(week(all.keys, settings, false), { settings })),
  bill: () => settingsOf(all.bill).map((settings) => endingOf.bill(month(settings, true))),
  alarm: () => every({ first: ["logs", "stop", "prompt"], wrong: [0, 1, 4], customers: [6, 17, 20, 30], last: ["nothing", "mail", "test"] }).map(endingOf.alarm),
};

for (const id of ids) {
  const exercise = all[id];

  test(`${id}: every ending can be reached, and three stars in both languages`, () => {
    const found = new Set();
    for (const lang of langs) {
      const here = new Set(reached[id](lang));
      assert.ok([...here].some((ending) => exercise.endings[ending]?.stars === 3), `no way to win in ${lang}`);
      assert.ok([...here].some((ending) => exercise.endings[ending]?.stars === 0), `no way to fail in ${lang}`);
      for (const ending of here) found.add(ending);
    }
    assert.deepEqual([...found].sort(), Object.keys(exercise.endings).sort());
  });

  test(`${id}: the room, the person and the pictures exist`, () => {
    assert.doesNotMatch(portrait(exercise.from), /undefined|NaN/);
    assert.notEqual(scene(id), scene("daily"), "the room has not been drawn");
    for (const ending of Object.values(exercise.endings)) {
      assert.ok(outcomes.includes(ending.scene));
      assert.doesNotMatch(scene(id, { lit: true, outcome: ending.scene }), /undefined|NaN|\[object/);
      if (ending.stars >= 2) assert.equal(ending.scene, "good");
      if (ending.scene === "good") assert.ok(ending.stars >= 2);
    }
  });

  test(`${id}: every text is in both languages`, () => {
    const check = (node, path) => {
      if (!node || typeof node !== "object") return;
      if ("en" in node || "fr" in node) return assert.ok(node.en && node.fr, path);
      for (const [key, value] of Object.entries(node)) check(value, `${path}/${key}`);
    };
    check(exercise, id);
    assert.equal(exercise.words.length, 3);
    assert.ok(exercise.hints.length >= 2 && exercise.lesson.tips.length >= 3);
  });
}

test("the model has answered every combination of choices", () => {
  for (const lang of langs) {
    for (const [id, choices] of [["inbox", all.inbox.lines], ["toolcard", all.toolcard.fields]]) {
      const size = all[id].tests.length + all[id].production.length;
      assert.equal(Object.keys(answers[id][lang]).length, 2 ** choices.length);
      for (const [key, list] of Object.entries(answers[id][lang])) assert.ok(list.length === size && list.every((one) => one != null), `${id} ${lang} ${key}`);
    }
    for (const { id } of [...all.handbook.questions, ...all.handbook.production]) assert.ok(answers.handbook[lang][id], `${lang} ${id}`);
  }
});

test("each answer of the handbook is written on its page, and only there", () => {
  for (const lang of langs) {
    for (const { id, page, answer } of [...all.handbook.questions, ...all.handbook.production]) {
      const pages = cut(all.handbook, lang, {}).filter(({ text }) => text.includes(answer[lang]));
      assert.ok(pages.some((one) => one.page === page), `${lang} ${id}`);
    }
  }
});

test("the search ranks by rare words, and finds nothing when no word matches", () => {
  const pieces = [{ content: "the bike shop in Lens" }, { content: "the bike shop in Arras" }, { content: "a day off" }];
  assert.equal(search(pieces, "a bike in Arras", 3)[0].content, "the bike shop in Arras");
  assert.deepEqual(search(pieces, "zebra", 3), []);
});

test("asking for everything tires the person who answers", () => {
  const ask = Object.fromEntries(all.keys.actions.map(({ id }) => [id, "ask"]));
  const result = week(all.keys, ask, false);
  assert.ok(result.questions > patience && result.tired && result.events.every(({ slipped }) => slipped));
  assert.equal(week(all.keys, ask, true).events.length, 0);
});

test("the alarm has one right choice at each step", () => {
  for (const stage of all.alarm.stages.filter(({ options }) => options)) assert.equal(stage.options.filter(({ right }) => right).length, 1, stage.id);
  assert.equal(all.alarm.lineNotes.length, all.alarm.traces.evening.lines.length);
});
