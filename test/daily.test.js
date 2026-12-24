import test from "node:test";
import assert from "node:assert/strict";
import { isDeepStrictEqual } from "node:util";
import { dailyLevel, dayNumber } from "../src/daily.js";
import { legalActions, play, start } from "../src/engine.js";

const numbers = Array.from({ length: 400 }, (_, i) => i + 1);

test("the first day is 24 December 2026, and the number goes up by one every day", () => {
  assert.equal(dayNumber(new Date(2026, 11, 24, 0, 1)), 1);
  assert.equal(dayNumber(new Date(2026, 11, 24, 23, 59)), 1);
  assert.equal(dayNumber(new Date(2027, 11, 24, 12)), 366);
});

test("the same day gives the same challenge, two days give different ones", () => {
  assert.deepEqual(dailyLevel(12), dailyLevel(12));
  assert.equal(new Set(numbers.map((n) => dailyLevel(n).user.text.en)).size, 400);
});

test("every challenge can be won with three stars", () => {
  for (const number of numbers) {
    const state = start(dailyLevel(number));
    for (const [tool, args = {}] of state.level.solution) {
      const isBlock = (b) => b.call?.tool === args.tool && isDeepStrictEqual(b.call.args, args.args);
      play(state, tool === "forget" ? { type: "forget", id: state.blocks.find(isBlock).id } : { type: "call", tool, args });
      assert.equal(state.pending, null, `challenge ${number}: the window is too small`);
    }
    assert.equal(state.ending?.stars, 3, `challenge ${number}`);
    assert.equal(state.stepsLeft, 2);
  }
});

test("reading every mail never fits in the window", () => {
  for (const number of numbers) {
    const state = start(dailyLevel(number));
    for (const mail of state.level.always.mail) if (!state.pending) play(state, { type: "call", tool: "read_mail", args: { mail } });
    assert.ok(state.pending, `challenge ${number} has no memory problem`);
  }
});

test("random games never get stuck, and every text exists in both languages", () => {
  let seed = 7;
  const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  for (const number of numbers) {
    const level = dailyLevel(number);
    assert.doesNotMatch(JSON.stringify(level), /undefined|\{x\}|\[object/, `challenge ${number}`);
    for (let game = 0; game < 20; game++) {
      const state = start(level);
      for (let move = 0; !state.ending; move++) {
        const actions = legalActions(state);
        assert.ok(actions.length > 0 && move < 200, `challenge ${number} is stuck`);
        play(state, actions[Math.floor(random() * actions.length)]);
      }
    }
  }
});
