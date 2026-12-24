// Makes a real model play every level, through a local Ollama server, and saves its games.
//   npm run record -- [model] [games per level] [games at the same time] [level ids]
// The model sees what a player sees: the window, the steps left, and the possible moves.
// It has no other memory between two moves.
import { readFileSync, writeFileSync } from "node:fs";
import { legalActions, missing, play, say, start, used } from "../src/engine.js";

const [model = "qwen3.5:9b", games = "10", parallel = "2", ...only] = process.argv.slice(2);
const host = process.env.OLLAMA_URL ?? "http://127.0.0.1:11434";
const file = (path) => new URL(`../${path}`, import.meta.url);
const read = (path) => JSON.parse(readFileSync(file(path)));

const label = (level, arg, value) => say(level.args[arg].values[value], "en");
const nameCall = (level, { tool, args = {} }) =>
  [tool, ...Object.entries(args).map(([arg, value]) => label(level, arg, value))].join(" · ");

function describeWindow(state) {
  const { level } = state;
  const show = (b) => {
    const from = b.kind === "tool" ? `TOOL RESULT, ${nameCall(level, b.call)}` : b.kind.toUpperCase();
    return `[block ${b.id}, ${from}${b.summarised ? ", summarised" : ""}, ${b.tokens} tokens]\n${say(b.text, "en")}`;
  };
  const parts = [
    `YOUR WINDOW (${used(state)} of ${level.capacity} tokens used)`,
    ...state.blocks.map(show),
    `Steps left: ${state.stepsLeft}`,
  ];
  if (state.pending) {
    parts.push(`A new result doesn't fit, ${missing(state)} tokens too many. Make room for it, or give it up:`, show(state.pending));
  }
  return parts.join("\n\n");
}

function describeAction(level, action) {
  if (action.type === "forget") return `forget block ${action.id} (free)`;
  if (action.type === "summarise") return `summarise block ${action.id} (1 step, the summary is written for you)`;
  if (action.type === "discard") return "give up the new result (free)";
  return `${nameCall(level, action)} (${say(level.tools.find((t) => t.name === action.tool).about, "en")})`;
}

async function decide(state, actions) {
  const list = actions.map((action, i) => `${i + 1}. ${describeAction(state.level, action)}`).join("\n");
  const response = await fetch(`${host}/api/chat`, {
    method: "POST",
    body: JSON.stringify({
      model,
      stream: false,
      think: false,
      messages: [
        {
          role: "system",
          content: `${say(state.level.system.text, "en")}\n\nEach turn you see your window and the possible actions. Pick one by its number. Every tool call costs one step. You remember nothing except what is in the window. Give your reason in one short sentence.`,
        },
        { role: "user", content: `${describeWindow(state)}\n\nPOSSIBLE ACTIONS\n${list}` },
      ],
      format: {
        type: "object",
        properties: {
          reason: { type: "string", maxLength: 200 },
          action: { type: "integer", enum: actions.map((_, i) => i + 1) },
        },
        required: ["reason", "action"],
      },
    }),
  });
  if (!response.ok) throw new Error(`Ollama: ${response.status} ${await response.text()}`);
  const { reason, action } = JSON.parse((await response.json()).message.content);
  return { reason, action: actions[action - 1] };
}

async function playOneGame(level) {
  const state = start(level);
  const reasons = [];
  // Forgetting is free, so a model could go round in circles: stop it after 40 moves.
  while (!state.ending && reasons.length < 40) {
    const { reason, action } = await decide(state, legalActions(state));
    reasons.push(reason);
    play(state, action);
  }
  return {
    stars: state.ending?.stars ?? 0,
    ending: level.endings.indexOf(state.ending),
    moves: state.history.map((move, i) => ({ ...move, reason: reasons[i] })),
  };
}

const ids = only.length ? only : read("levels/index.json");
const levels = ids.map((id) => read(`levels/${id}.json`));
const recordings = new Map(levels.map((level) => [level.id, { model, date: new Date().toISOString().slice(0, 10), runs: [] }]));
const queue = Array.from({ length: Number(games) }, () => levels).flat();

// Saved after every game, so stopping early keeps what was played.
async function worker() {
  for (let level = queue.shift(); level; level = queue.shift()) {
    const run = await playOneGame(level);
    const recording = recordings.get(level.id);
    recording.runs.push(run);
    writeFileSync(file(`recordings/${level.id}.json`), `${JSON.stringify(recording, null, 1)}\n`);
    console.log(`${level.id} ${recording.runs.length}/${games}: ${run.stars} stars, ${level.endings[run.ending]?.title.en ?? "stopped after 40 moves"}`);
  }
}
await Promise.all(Array.from({ length: Number(parallel) }, worker));
