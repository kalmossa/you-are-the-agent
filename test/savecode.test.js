// The save that travels in a link. Anybody can write such a link, so what it holds can't be trusted.
import test from "node:test";
import assert from "node:assert/strict";
import { clean, merge, pack, unpack } from "../src/savecode.js";

const known = { endings: { blind: 8, umbrella: 4 }, exercises: ["inbox"], colors: ["amber", "blue"], hats: ["none", "crown"], steps: ["door", "weekend"] };
const save = {
  id: "abcd1234",
  name: "Léa 🌸",
  look: { color: "blue", hat: "crown" },
  best: { blind: 3 },
  endings: { blind: [0, 5] },
  office: { inbox: { stars: 2, scene: "good" } },
  daily: { 12: { stars: 3, trace: "🟦🟨🟩" } },
  rental: { done: ["door", "weekend"], stars: 3, scene: "good" },
  course: { done: ["tokens"], missed: { "tokens-2": { step: 1, due: 20_800 } }, tests: { exam: 70, job: 90 }, said: ["basics-1"] },
};

test("a save comes back the same after a trip in a link", async () => {
  const code = await pack(save);
  assert.match(code, /^[\w-]+$/);
  assert.deepEqual(clean(await unpack(code), known), save);
});

test("a damaged link is refused", async () => {
  const code = await pack(save);
  for (const broken of ["", "hello", code.slice(0, 40), `${code.slice(0, 30)}AAAA${code.slice(34)}`, "é&<script>"]) await assert.rejects(async () => clean(await unpack(broken), known), undefined, `accepted: ${broken}`);
  await assert.rejects(async () => unpack(await pack({ ...save, name: "x".repeat(300_000) })), /too big/);
});

test("what the game doesn't know is dropped", () => {
  const nasty = {
    ...save,
    name: "  <img src=x onerror=alert(1)>  and more ",
    look: { color: "url(evil)", hat: "constructor" },
    best: { blind: 99, umbrella: 2, __proto__: 3, toString: 3, other: 1 },
    endings: { blind: [0, "1", -2, 3.5], other: [1] },
    office: { inbox: { stars: 2, scene: "<b>" }, other: { stars: 3, scene: "good" } },
    daily: { 1: { stars: 3, trace: "<script>" }, "x y": { stars: 1, trace: "🟦🟩" }, 2: { stars: 1, trace: "🟦🟧" } },
    rental: { done: ["door", "<i>"], stars: 7, scene: "good" },
    course: { done: ["tokens", "<b>", 3], missed: { "tokens-1": { step: 9, due: 1 }, "tokens-3": { step: 0, due: 5, more: 1 } }, tests: { exam: 400, job: 80, "<i>": 3 }, said: "all" },
  };
  const { name, look, best, endings, office, daily, rental, course } = clean(nasty, known);
  assert.equal(name.length, 20);
  assert.deepEqual(look, { color: "amber", hat: "none" });
  assert.deepEqual(best, { umbrella: 2 });
  assert.deepEqual(endings, { blind: [0] });
  assert.deepEqual(office, {});
  assert.deepEqual(daily, { 2: { stars: 1, trace: "🟦🟧" } });
  assert.deepEqual(rental, { done: ["door"] });
  assert.deepEqual(course, { done: ["tokens"], missed: { "tokens-3": { step: 0, due: 5 } }, tests: { job: 80 }, said: [] });
  assert.deepEqual(clean({ ...save, course: undefined }, known).course, { done: [], missed: {}, tests: {}, said: [] }, "a link from before the course");
  for (const wrong of [null, 3, [], {}, { ...save, id: "../../x" }, { ...save, name: "  " }]) assert.throws(() => clean(wrong, known));
});

test("two saves of the same player keep the best of each", () => {
  const other = { ...save, best: { blind: 1, umbrella: 2 }, endings: { blind: [5, 7] }, office: { inbox: { stars: 3, scene: "good" } }, daily: { 12: { stars: 0, trace: "🟦🟥" }, 13: { stars: 1, trace: "🟦🟧" } }, rental: { done: ["door"], stars: 1, scene: "waiting" }, course: { done: ["next-token"], missed: { "tokens-2": { step: 0, due: 20_801 } }, tests: { exam: 85 }, said: ["basics-1", "you-2"] } };
  const both = merge(save, other);
  assert.deepEqual(both.best, { blind: 3, umbrella: 2 });
  assert.deepEqual(both.endings, { blind: [0, 5, 7] });
  assert.equal(both.office.inbox.stars, 3);
  assert.equal(both.daily[12].stars, 3, "the first try of a day stays");
  assert.equal(both.daily[13].stars, 1);
  assert.deepEqual(both.rental, { done: ["door", "weekend"], stars: 3, scene: "good" });
  assert.deepEqual(both.course, { done: ["tokens", "next-token"], missed: { "tokens-2": { step: 0, due: 20_801 } }, tests: { exam: 85, job: 90 }, said: ["basics-1", "you-2"] });
});
