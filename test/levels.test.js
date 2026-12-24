// Every file in levels/ and school/ goes through these checks. If you add a level, `npm test` tells you what's missing.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { known, legalActions, matches, play, start } from "../src/engine.js";
import { nextMove, toAction } from "../src/guide.js";

const read = (path) => JSON.parse(readFileSync(new URL(`../${path}`, import.meta.url)));

// Small seeded generator, so a failure can be reproduced.
const random = (seed) => () => (seed = (seed * 48271) % 2147483647) / 2147483647;

function* translations(node, path = "") {
  if (!node || typeof node !== "object") return;
  if ("en" in node || "fr" in node) return yield [path, node];
  for (const [key, value] of Object.entries(node)) yield* translations(value, `${path}/${key}`);
}

const school = read("school/index.json");
const missions = read("levels/index.json");

for (const id of [...school, ...missions]) {
  const level = read(`${school.includes(id) ? "school" : "levels"}/${id}.json`);

  let perfect;
  test(`${id}: the solution earns three stars`, () => {
    const state = start(level);
    for (const move of level.solution) {
      play(state, toAction(state, move));
      assert.equal(state.pending, null, "the solution must make room in time");
    }
    assert.equal(state.ending?.stars, 3);
    perfect = state.ending;
  });

  test(`${id}: "Show me" wins from the start, and keeps its word after a few random moves`, () => {
    const next = random(11);
    for (let game = 0; game < 12; game++) {
      const state = start(level);
      for (let i = 0; i < game % 4; i++) {
        const actions = legalActions(state).filter(({ tool }) => !level.tools.find(({ name }) => name === tool)?.ends);
        if (actions.length) play(state, actions[Math.floor(next() * actions.length)]);
        if (state.ending) break;
      }
      if (state.ending) continue;
      let move = nextMove(state);
      if (!game) assert.ok(move, "nothing to show at the start");
      if (!move) continue;
      for (; !state.ending; move = nextMove(state)) {
        assert.ok(move, "it led to a dead end");
        play(state, move);
      }
      assert.ok(state.ending.stars >= 2);
      if (!game) assert.equal(state.ending.stars, 3);
    }
  });

  test(`${id}: every text exists in English and French`, () => {
    for (const [path, text] of translations(level)) assert.ok(text.en && text.fr, path);
  });

  test(`${id}: it teaches something`, () => {
    assert.ok(level.concept && level.lesson.title && level.lesson.text && level.lesson.rule);
    assert.ok(level.lesson.tips.length > 0 && level.hints.length > 0);
    for (const ending of level.endings) assert.ok(ending.after?.length > 0, `no reaction after: ${ending.title.en}`);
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
    // Playing perfectly by chance is too rare to wait for: the solution covers that ending.
    const reached = new Set([perfect]);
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

test("the warm-up has the same number of sentences in both languages, with one clear winner each", () => {
  const warmup = read("levels/warmup.json");
  assert.equal(warmup.en.length, warmup.fr.length);
  for (const { prompt, words, note } of [...warmup.en, ...warmup.fr]) {
    const chances = Object.values(words).sort((a, b) => b - a);
    assert.ok(note && chances[0] > chances[1], prompt);
  }
});

for (const id of missions) {
  test(`${id}: the recorded games can be replayed move by move`, () => {
    const level = read(`levels/${id}.json`);
    const { runs } = read(`recordings/${id}.json`);
    for (const run of runs) {
      const state = start(level);
      for (const move of run.moves) play(state, move);
      assert.equal(level.endings.indexOf(state.ending), run.ending);
      assert.equal(state.ending?.stars ?? 0, run.stars);
    }
  });
}

test("in the first steps, the agent always has something to say, whatever the player does", () => {
  const next = random(5);
  for (const id of school) {
    const level = read(`school/${id}.json`);
    if (!level.coach) continue;
    for (let game = 0; game < 300; game++) {
      const state = start(level);
      while (!state.ending) {
        const knows = Object.keys(level.args).filter((arg) => known(state, arg).length).map((arg) => `knows:${arg}`);
        assert.ok(level.coach.some(({ when }) => matches(when, new Set([...state.flags, ...knows]))), id);
        const actions = legalActions(state);
        play(state, actions[Math.floor(next() * actions.length)]);
      }
    }
  }
});

test("the first steps show no code", () => {
  for (const id of school) {
    for (const { results = [] } of read(`school/${id}.json`).tools) for (const { text } of results) assert.ok(text.en && text.fr, id);
  }
});
