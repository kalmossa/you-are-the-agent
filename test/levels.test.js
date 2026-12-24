// Every file in levels/ goes through these checks. If you add a level, `npm test` tells you what's missing.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { legalActions, play, start } from "../src/engine.js";

const read = (path) => JSON.parse(readFileSync(new URL(`../levels/${path}`, import.meta.url)));

// Small seeded generator, so a failure can be reproduced.
const random = (seed) => () => (seed = (seed * 48271) % 2147483647) / 2147483647;

function* translations(node, path = "") {
  if (!node || typeof node !== "object") return;
  if ("en" in node || "fr" in node) return yield [path, node];
  for (const [key, value] of Object.entries(node)) yield* translations(value, `${path}/${key}`);
}

for (const id of read("index.json")) {
  const level = read(`${id}.json`);

  test(`${id}: the solution earns three stars`, () => {
    const state = start(level);
    for (const [tool, args = {}] of level.solution) play(state, { type: "call", tool, args });
    assert.equal(state.ending?.stars, 3);
  });

  test(`${id}: every text exists in English and French`, () => {
    for (const [path, text] of translations(level)) assert.ok(text.en && text.fr, path);
  });

  test(`${id}: it teaches something`, () => {
    assert.ok(level.concept && level.lesson.title && level.lesson.text && level.lesson.rule);
    assert.ok(level.lesson.tips.length > 0 && level.hints.length > 0);
  });

  test(`${id}: every value and every source is known`, () => {
    const labelled = (arg, value) => assert.ok(level.args[arg]?.values[value], `${arg}: ${value}`);
    const reveals = [level.system, level.user, ...level.tools.flatMap((t) => t.results ?? [])];
    for (const source of [...reveals, ...reveals.map((r) => r.summary ?? {}), { reveals: level.always }]) {
      for (const [arg, values] of Object.entries(source.reveals ?? {})) values.forEach((v) => labelled(arg, v));
    }
    for (const { tool, args = {} } of level.facts.flatMap((f) => f.from)) {
      assert.ok(level.tools.some((t) => t.name === tool), tool);
      for (const [arg, value] of Object.entries(args)) labelled(arg, value);
    }
  });

  test(`${id}: random games never get stuck and reach every ending`, () => {
    const next = random(7);
    const reached = new Set();
    for (let game = 0; game < 40000; game++) {
      const state = start(level);
      while (!state.ending) {
        const actions = legalActions(state);
        assert.ok(actions.length > 0, "no legal move");
        play(state, actions[Math.floor(next() * actions.length)]);
        if (state.pending) assert.ok(state.pending.text, "a call has no result");
      }
      reached.add(state.ending);
    }
    const missed = level.endings.filter((e) => !reached.has(e)).map((e) => e.title.en);
    assert.deepEqual(missed, []);
  });
}
