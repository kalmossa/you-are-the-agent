// The rules of the game. No DOM and no network here: the browser, the tests and
// the script that makes a real model play all use this same file.

/** Rough token count: about four characters per token, plus the block's header. */
export const countTokens = (text) => Math.ceil(text.length / 4) + 8;

/** Texts are either a plain string or { en, fr }. */
export const say = (text, lang) => (typeof text === "string" ? text : (text[lang] ?? text.en));

// Token counts always come from the English text, so both languages play the same.
const sizeOf = (text) => countTokens(say(text, "en"));

/**
 * "flag" must be set, "!flag" must not be, "arg=value" checks the current call.
 * A nested array means "any of these".
 */
export function matches(when = [], flags, args = {}) {
  return when.every((test) => {
    if (Array.isArray(test)) return test.some((one) => matches([one], flags, args));
    if (test.startsWith("!")) return !matches([test.slice(1)], flags, args);
    const [name, value] = test.split("=");
    return value === undefined ? flags.has(name) : args[name] === value;
  });
}

export function start(level) {
  const state = {
    level,
    blocks: [],
    pending: null,
    flags: new Set(),
    stepsLeft: level.steps,
    ending: null,
    history: [],
    turns: 0,
    tokensRead: 0,
    nextId: 1,
  };
  for (const kind of ["system", "user"]) {
    const { text, reveals } = level[kind];
    state.blocks.push(makeBlock(state, { kind, text, reveals, pinned: true }));
  }
  return state;
}

function makeBlock(state, { kind, call = null, text, reveals = {}, summary = null, plain = null, pinned = false }) {
  return { id: state.nextId++, kind, call, text, reveals, summary, plain, pinned, summarised: false, tokens: sizeOf(text) };
}

export const used = (state) => state.blocks.reduce((sum, block) => sum + block.tokens, 0);

export const missing = (state) =>
  state.pending ? Math.max(0, used(state) + state.pending.tokens - state.level.capacity) : 0;

/** The heart of the game: an argument can only be used while a block that mentions it is in the window. */
export function known(state, arg) {
  const values = new Set(state.level.always?.[arg] ?? []);
  for (const block of state.blocks) for (const value of block.reveals[arg] ?? []) values.add(value);
  return [...values];
}

export function choices(state, tool, arg) {
  return known(state, arg).filter((value) => !(tool.once && state.flags.has(`${tool.once}:${value}`)));
}

const findTool = (state, name) => state.level.tools.find((tool) => tool.name === name);

export function legal(state, action) {
  if (state.ending) return false;
  if (action.type === "forget") return state.blocks.some((b) => b.id === action.id && !b.pinned);
  if (action.type === "summarise") return state.blocks.some((b) => b.id === action.id && b.summary && !b.summarised);
  if (action.type === "discard") return state.pending !== null;
  if (action.type !== "call" || state.pending) return false;
  const tool = findTool(state, action.tool);
  return Boolean(tool) && (tool.args ?? []).every((arg) => choices(state, tool, arg).includes(action.args?.[arg]));
}

/** Every move available right now. Used to let a model play, and by the tests. */
export function legalActions(state) {
  if (state.ending) return [];
  const actions = [];
  for (const block of state.blocks) {
    for (const type of ["forget", "summarise"]) {
      if (legal(state, { type, id: block.id })) actions.push({ type, id: block.id });
    }
  }
  if (state.pending) return [...actions, { type: "discard" }];
  for (const tool of state.level.tools) {
    let combos = [{}];
    for (const arg of tool.args ?? []) {
      combos = combos.flatMap((combo) => choices(state, tool, arg).map((value) => ({ ...combo, [arg]: value })));
    }
    for (const args of combos) actions.push({ type: "call", tool: tool.name, args });
  }
  return actions;
}

export function play(state, action) {
  if (!legal(state, action)) throw new Error(`Illegal action: ${JSON.stringify(action)}`);
  const handlers = { call, forget, summarise, discard };
  handlers[action.type](state, action);
  settle(state);
  if (!state.ending && state.stepsLeft <= 0) {
    state.flags.add("out_of_steps");
    finish(state);
  }
  return state;
}

/** A model remembers nothing between two moves: it reads the whole window again each time. */
function takeStep(state) {
  state.stepsLeft--;
  state.turns++;
  state.tokensRead += used(state);
}

function call(state, { tool: name, args = {} }) {
  const tool = findTool(state, name);
  takeStep(state);
  state.history.push({ type: "call", tool: name, args });
  const result = (tool.results ?? []).find((r) => matches(r.when, state.flags, args));

  state.flags.add(name);
  for (const value of Object.values(args)) {
    state.flags.add(`${name}:${value}`);
    if (tool.once) state.flags.add(`${tool.once}:${value}`);
  }
  for (const flag of result?.set ?? []) state.flags.add(flag);

  if (tool.ends) return finish(state);
  state.pending = makeBlock(state, { kind: "tool", ...result, call: { tool: name, args } });
}

function forget(state, { id }) {
  const block = state.blocks.find((b) => b.id === id);
  state.blocks = state.blocks.filter((b) => b !== block);
  state.history.push({ type: "forget", id, call: block.call });
}

function summarise(state, { id }) {
  const block = state.blocks.find((b) => b.id === id);
  takeStep(state);
  block.text = block.summary.text;
  block.reveals = block.summary.reveals ?? {};
  block.plain = null;
  block.tokens = sizeOf(block.text);
  block.summarised = true;
  state.history.push({ type: "summarise", id, call: block.call });
}

function discard(state) {
  state.history.push({ type: "discard", call: state.pending.call });
  state.pending = null;
}

function settle(state) {
  if (!state.pending || missing(state) > 0) return;
  state.blocks.push(state.pending);
  state.pending = null;
}

function finish(state) {
  state.ending = state.level.endings.find((ending) => matches(ending.when, state.flags));
}

const sameCall = (call, source) =>
  call?.tool === source.tool && Object.entries(source.args ?? {}).every(([k, v]) => call.args[k] === v);

/** For the reveal at the end: what did the player have in mind about this fact? */
export function memoryOf(state, fact) {
  if (fact.needs && !state.flags.has(fact.needs)) return "never";
  const block = state.blocks.findLast((b) => fact.from.some((source) => sameCall(b.call, source)));
  if (block) return block.summarised ? "summarised" : "remembered";
  const wasRead = state.history.some((h) => h.type === "call" && fact.from.some((source) => sameCall(h, source)));
  return wasRead ? "forgotten" : "never";
}
