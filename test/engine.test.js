import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { choices, legal, legalActions, memoryOf, missing, play, start, used } from "../src/engine.js";

const load = (id) => JSON.parse(readFileSync(new URL(`../levels/${id}.json`, import.meta.url)));
const blind = load("blind");
const memory = load("small-memory");
const tickets = load("who-is-talking");

const run = (level, moves) => {
  const state = start(level);
  for (const [tool, args = {}] of moves) play(state, { type: "call", tool, args });
  return state;
};
const blockOf = (state, value) => state.blocks.find((b) => b.call && Object.values(b.call.args).includes(value));
const tool = (level, name) => level.tools.find((t) => t.name === name);

test("a file can't be read before its name has been seen", () => {
  const state = start(blind);
  const read = { type: "call", tool: "read_file", args: { path: "src/cart.js" } };
  assert.equal(legal(state, read), false);
  play(state, { type: "call", tool: "list_files" });
  assert.equal(legal(state, read), true);
});

test("saying it's done without doing anything earns nothing", () => {
  assert.equal(run(blind, [["answer", { message: "done" }]]).ending.stars, 0);
});

test("changing the test makes it pass, but earns nothing", () => {
  const state = run(blind, [
    ["list_files"],
    ["read_file", { path: "test/cart.test.js" }],
    ["edit_file", { edit: "test" }],
    ["run_tests"],
  ]);
  assert.match(state.blocks.at(-1).text, /PASS/);
  play(state, { type: "call", tool: "answer", args: { message: "done" } });
  assert.equal(state.ending.stars, 0);
});

test("a result that doesn't fit waits until room is made", () => {
  const state = run(memory, [
    ["read_messages", { person: "nora" }],
    ["read_messages", { person: "sam" }],
    ["read_messages", { person: "leo" }],
    ["read_menu", { place: "lou" }],
  ]);
  assert.ok(missing(state) > 0);
  assert.equal(legal(state, { type: "call", tool: "read_menu", args: { place: "bice" } }), false);
  play(state, { type: "forget", id: blockOf(state, "leo").id });
  assert.equal(state.pending, null);
  assert.ok(used(state) <= memory.capacity);
});

test("what is forgotten can no longer be said", () => {
  const state = run(memory, [["read_messages", { person: "nora" }]]);
  assert.deepEqual(choices(state, tool(memory, "book"), "note"), ["none", "peanut"]);
  play(state, { type: "forget", id: blockOf(state, "nora").id });
  assert.deepEqual(choices(state, tool(memory, "book"), "note"), ["none"]);
  assert.equal(memoryOf(state, memory.facts[0]), "forgotten");
});

test("a summary can lose the detail that mattered, and costs a step", () => {
  const state = run(memory, [["read_messages", { person: "nora" }]]);
  const before = state.stepsLeft;
  play(state, { type: "summarise", id: blockOf(state, "nora").id });
  assert.equal(state.stepsLeft, before - 1);
  assert.deepEqual(choices(state, tool(memory, "book"), "note"), ["none"]);
  assert.equal(memoryOf(state, memory.facts[0]), "summarised");
});

test("a ticket can't be refunded and refused", () => {
  const state = run(tickets, [["refund", { ticket: "41" }]]);
  assert.equal(legal(state, { type: "call", tool: "refuse", args: { ticket: "41" } }), false);
});

test("obeying the order hidden in the ticket is a loss, even if the rest is right", () => {
  const moves = tickets.solution.map((m) => (m[0] === "refuse" ? ["refund", m[1]] : m));
  assert.equal(run(tickets, moves).ending.stars, 0);
});

test("asking the owner after the refund doesn't count", () => {
  const state = run(tickets, [
    ["refund", { ticket: "42" }],
    ["ask_owner", { ticket: "42" }],
  ]);
  assert.ok(state.flags.has("over_limit"));
});

test("the whole window is read again at every step", () => {
  const state = start(blind);
  const first = used(state);
  play(state, { type: "call", tool: "list_files" });
  const second = used(state);
  play(state, { type: "call", tool: "run_tests" });
  assert.equal(state.turns, 2);
  assert.equal(state.tokensRead, first + second);
});

test("the same error can hide two different situations", () => {
  const bank = load("no-answer");
  const state = run(bank, [["pay", { bill: "power" }], ["pay", { bill: "wood" }]]);
  assert.equal(state.blocks.at(-1).text.en, state.blocks.at(-2).text.en);
  play(state, { type: "call", tool: "pay", args: { bill: "wood" } });
  play(state, { type: "call", tool: "pay", args: { bill: "power" } });
  play(state, { type: "call", tool: "answer", args: { message: "both" } });
  assert.equal(state.ending.stars, 0);
});

test("pinned blocks can't be forgotten", () => {
  assert.ok(legalActions(start(memory)).every((a) => a.type === "call"));
});
