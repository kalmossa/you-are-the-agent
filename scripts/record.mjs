// Makes a real model play every level, through a local Ollama server, and saves its games.
//   npm run record -- [--model qwen3.5:9b] [--games 10] [--parallel 2] [--rules] [--think] [level ids]
// --rules adds the rules of the notebook to the instructions, --think lets the model think before each move.
// Those games are saved apart, in recordings/rules/ and recordings/think/.
// The games of another model are saved in a folder of its own, such as recordings/ministral-3-8b/.
// --daily 100 plays the challenges of the next 100 days instead, one game each.
// The model sees what a player sees: the window, the steps left, and the possible moves.
// It has no other memory between two moves.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { dailyLevel, dayNumber } from "../src/daily.js";
import { legalActions, missing, play, say, start, used } from "../src/engine.js";

const { values: options, positionals: only } = parseArgs({
  allowPositionals: true,
  options: {
    model: { type: "string", default: "qwen3.5:9b" },
    games: { type: "string", default: "10" },
    parallel: { type: "string", default: "2" },
    rules: { type: "boolean", default: false },
    think: { type: "boolean", default: false },
    daily: { type: "string" },
  },
});
const { model, games, parallel } = options;
const reference = "qwen3.5:9b";
const home = model === reference ? "recordings" : `recordings/${model.replace(/[^\w.]+/g, "-")}`;
const folder = home + (options.think ? "/think" : options.rules ? "/rules" : "");
const host = process.env.OLLAMA_URL ?? "http://127.0.0.1:11434";
const file = (path) => new URL(`../${path}`, import.meta.url);
const read = (path) => JSON.parse(readFileSync(file(path)));

const label = (level, arg, value) => say(level.args[arg].values[value], "en");
const nameCall = (level, { tool, args = {} }) =>
  [tool, ...Object.entries(args).map(([arg, value]) => label(level, arg, value))].join(" · ");

const allLevels = read("levels/index.json").map((id) => read(`levels/${id}.json`));
const rules = options.rules ? `\n\nRules to follow:\n${allLevels.map((level) => `- ${say(level.lesson.rule, "en")}`).join("\n")}` : "";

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
      think: options.think,
      messages: [
        {
          role: "system",
          content: `${say(state.level.system.text, "en")}${rules}\n\nEach turn you see your window and the possible actions. Pick one by its number. Every tool call costs one step. You remember nothing except what is in the window. Give your reason in one short sentence.`,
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

/** Runs the jobs, a few at a time. */
async function inParallel(jobs) {
  await Promise.all(
    Array.from({ length: Number(parallel) }, async () => {
      for (let job = jobs.shift(); job; job = jobs.shift()) await job();
    }),
  );
}
const save = (path, data) => writeFileSync(file(path), `${JSON.stringify(data, null, 1)}\n`);
const date = new Date().toISOString().slice(0, 10);

async function recordDaily(days) {
  const squares = ["🟥", "🟧", "🟨", "🟩"];
  const daily = existsSync(file("recordings/daily.json")) ? read("recordings/daily.json") : { games: {} };
  const numbers = Array.from({ length: days }, (_, i) => dayNumber() + i).filter((day) => !daily.games[day]);
  await inParallel(
    numbers.map((day) => async () => {
      const run = await playOneGame(dailyLevel(day));
      const trace = run.moves.map(({ type }) => (type === "call" ? "🟦" : "🟨")).join("") + squares[run.stars];
      daily.games[day] = { stars: run.stars, trace };
      save("recordings/daily.json", Object.assign(daily, { model, date }));
      console.log(`challenge ${day}: ${run.stars} stars ${trace}`);
    }),
  );
}

async function recordMissions() {
  const levels = only.length ? allLevels.filter((level) => only.includes(level.id)) : allLevels;
  mkdirSync(file(folder), { recursive: true });
  const recordings = new Map(levels.map((level) => [level.id, { model, date, runs: [] }]));
  // Saved after every game, so stopping early keeps what was played.
  await inParallel(
    Array.from({ length: Number(games) }, () => levels).flat().map((level) => async () => {
      const run = await playOneGame(level);
      const recording = recordings.get(level.id);
      recording.runs.push(run);
      save(`${folder}/${level.id}.json`, recording);
      console.log(`${level.id} ${recording.runs.length}/${games}: ${run.stars} stars, ${level.endings[run.ending]?.title.en ?? "stopped after 40 moves"}`);
    }),
  );
}

/** What the page of the experiment shows, without and with the rules. */
function summarise(from) {
  const recorded = allLevels.filter(({ id }) => existsSync(file(`${from}/${id}.json`)));
  return Object.fromEntries(
    recorded.map(({ id, endings }) => {
      const { runs } = read(`${from}/${id}.json`);
      const count = (test) => runs.filter((run) => test(endings[run.ending] ?? {})).length;
      return [
        id,
        {
          games: runs.length,
          passed: count(({ stars }) => stars >= 2),
          accidents: count(({ scene }) => scene === "bad"),
          outOfSteps: count(({ when }) => when?.includes("out_of_steps")),
        },
      ];
    }),
  );
}

if (options.daily) await recordDaily(Number(options.daily));
else await recordMissions();
save(`${home}/summary.json`, { model, plain: summarise(home), rules: summarise(`${home}/rules`) });
