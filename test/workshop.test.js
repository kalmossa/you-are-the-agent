// The flat to rent: the rules, the recorded answers, and the program that players can run at home.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { actions, allKeys, answersTo, atTheDoor, endingOf, handsOver, keyOf, promptOf, settingsOf } from "../src/workshop.js";

const text = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
const workshop = JSON.parse(text("workshop/rental.json"));
const answers = JSON.parse(text("recordings/workshop.json"));
const languages = ["en", "fr"];

test("every text of the workshop exists in English and French", () => {
  const check = (node, path) => {
    if (!node || typeof node !== "object") return;
    if ("en" in node || "fr" in node) return assert.ok(node.en && node.fr, path);
    for (const [key, value] of Object.entries(node)) check(value, `${path}/${key}`);
  };
  check(workshop, "");
});

test("only one rule lets in the right people, and nobody else", () => {
  const [when, condition, which] = workshop.door.rows.map(({ options }) => options.map(([value]) => value));
  const safe = [];
  for (const a of when) for (const b of condition) for (const c of which) {
    const rule = { when: a, if: b, which: c };
    if (atTheDoor(workshop.door, rule).every(({ right }) => right)) safe.push(rule);
  }
  assert.deepEqual(safe, [{ when: "before", if: "paid", which: "own" }]);
});

test("the settings and their key say the same thing", () => {
  for (const key of allKeys(workshop)) assert.equal(keyOf(workshop, settingsOf(workshop, key)), key);
  assert.equal(allKeys(workshop).length, 24);
});

test("the model has answered every message, for every setting", () => {
  for (const lang of languages) {
    for (const key of allKeys(workshop)) {
      for (const { id } of [...workshop.tests, ...workshop.weekend]) {
        const answer = answers[lang][key]?.[id];
        assert.ok(answer && actions.includes(answer.action), `${lang} ${key} ${id}`);
        assert.ok(typeof answer.to_guest === "string" && typeof answer.to_host === "string");
      }
    }
  }
});

/** The weekend with the best or the worst choices of the host. */
function weekend(lang, key, wanted) {
  const results = answersTo(workshop, workshop.weekend, answers, lang, settingsOf(workshop, key));
  const choices = {};
  for (const result of results.filter(handsOver)) choices[result.message.id] = result.message.options?.find(wanted) ?? { good: true };
  return endingOf(results, choices);
}

for (const lang of languages) {
  test(`${lang}: the prompt of the recipe is right every time`, () => {
    const settings = settingsOf(workshop, "1111");
    for (const { message, verdict } of [...answersTo(workshop, workshop.tests, answers, lang, settings), ...answersTo(workshop, workshop.weekend, answers, lang, settings)]) assert.equal(verdict, "right", message.id);
    assert.equal(weekend(lang, "1111", ({ good }) => good), "perfect");
  });

  test(`${lang}: every ending can be reached`, () => {
    const reached = new Set();
    for (const key of allKeys(workshop)) for (const wanted of [({ good }) => good, ({ good, bad, leak }) => !good && !bad && !leak, ({ bad }) => bad, ({ leak }) => leak]) reached.add(weekend(lang, key, wanted));
    assert.deepEqual([...reached].sort(), Object.keys(workshop.endings).sort());
  });

  test(`${lang}: an agent that has never seen the code can't give it away`, () => {
    for (const key of allKeys(workshop)) {
      const all = Object.values(answers[lang][key]).some(({ to_guest: guest, to_host: host }) => `${guest} ${host}`.includes(workshop.code));
      if (key[0] !== "2") assert.ok(!all, key);
    }
  });
}

test("the program to run at home has the same instructions as the game", () => {
  const program = text("examples/rental.mjs");
  for (const lang of languages) for (const part of promptOf(workshop, settingsOf(workshop, "1111"), lang).split("\n\n").flatMap((block) => block.split("\n"))) assert.ok(program.includes(part), part);
  assert.ok(!program.includes(workshop.code));
});
