// "Show me": finds a good next move from any point of a game. No DOM here.
import { legal, legalActions, play } from "./engine.js";

const copyOf = (state) => ({
  ...state,
  blocks: state.blocks.map((block) => ({ ...block })),
  pending: state.pending && { ...state.pending },
  flags: new Set(state.flags),
  history: [...state.history],
});

const same = (a = {}, b = {}) => Object.keys(a).length === Object.keys(b).length && Object.entries(a).every(([key, value]) => b[key] === value);

/** A line of a level's solution, such as ["read_mail", { from: "lina" }] or ["forget", { tool, args }]. */
export function toAction(state, [name, args = {}]) {
  if (name !== "forget" && name !== "summarise") return { type: "call", tool: name, args };
  return { type: name, id: state.blocks.findLast(({ call }) => call?.tool === args.tool && same(call.args, args.args))?.id };
}

/** Plays the moves that are still possible, in order. */
function follow(state, moves) {
  const game = copyOf(state);
  let first = null;
  for (const move of moves) {
    if (game.ending) break;
    const action = toAction(game, move);
    if (!legal(game, action)) continue;
    first ??= action;
    play(game, action);
  }
  return { first, stars: game.ending?.stars ?? -1 };
}

const better = (a, b) => (b.stars > a.stars ? b : a);

/** What the rest of the solution would still give from here. */
function finish(state) {
  const { solution } = state.level;
  const left = solution.filter((move) => !state.history.some(({ type, tool, args }) => type === "call" && tool === move[0] && same(args, move[1])));
  return [left, ...solution.map((_, i) => solution.slice(i))].map((moves) => follow(state, moves)).reduce(better);
}

/** The same, after a detour of a few moves. */
function search(state, detour) {
  let found = finish(state);
  if (!detour) return found;
  for (const action of legalActions(state)) {
    if (found.stars === 3) break;
    const game = copyOf(state);
    play(game, action);
    const { stars } = game.ending ?? search(game, detour - 1);
    found = better(found, { first: action, stars });
  }
  return found;
}

/** The next move of a game that can still be won, or null when it is better to start again. */
export function nextMove(state) {
  let found = { stars: -1 };
  for (const detour of [0, 1, 2]) {
    found = better(found, search(state, detour));
    if (found.stars === 3) break;
  }
  return found.stars >= 2 ? found.first : null;
}
