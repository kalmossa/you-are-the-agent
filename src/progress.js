// The missions, the games played by the AI, and what the player has done so far.
import { dayNumber } from "./daily.js";
import { root, storage } from "./ui.js";

export let levels = [];
export let exercises = [];
export let warmup = null;
let recordings = {};
let summary = null;
let dailyGames = null;
let answers = null;

async function loadJson(path) {
  const response = await fetch(root + path);
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return response.json();
}

export async function load() {
  const ids = await loadJson("levels/index.json");
  [warmup, summary, dailyGames, ...levels] = await Promise.all([
    loadJson("levels/warmup.json"),
    loadJson("recordings/summary.json"),
    loadJson("recordings/daily.json"),
    ...ids.map((id) => loadJson(`levels/${id}.json`)),
  ]);
  const workIds = await loadJson("exercises/index.json");
  exercises = await Promise.all(workIds.map((id) => loadJson(`exercises/${id}.json`)));
  // A new mission can be played before anyone has recorded a model on it.
  const found = await Promise.all(ids.map((id) => loadJson(`recordings/${id}.json`).catch(() => null)));
  recordings = Object.fromEntries(ids.map((id, i) => [id, found[i]]));
}

/* The AI */

export const isPassed = ({ stars }) => stars >= 2;
export const recordingOf = (level) => recordings[level.id];
export const average = (level) => {
  const runs = recordings[level.id]?.runs;
  return runs ? runs.reduce((sum, run) => sum + run.stars, 0) / runs.length : null;
};
/** Games of the AI without ("plain") or with ("rules") the rules of the notebook: { games, passed, accidents, outOfSteps }. */
export const resultOf = (kind, level) => summary[kind][level.id];
export const compared = () => levels.filter(({ id }) => summary.plain[id] && summary.rules[id]);
export const resultInAll = (kind) =>
  Object.fromEntries(["games", "passed", "accidents", "outOfSteps"].map((key) => [key, total(compared(), (level) => summary[kind][level.id][key])]));
export const dailyGameOf = (day) => dailyGames.games[day];

/** The recorded answers of the exercises are heavy, so they only come when one of them is opened. */
export async function loadOffice() {
  answers ??= await loadJson("recordings/office.json");
}
export const officeAnswers = () => answers;

/* The player */

export const best = () => storage.get("best", {});
export const isFinished = (level) => level.id in best();
export const finished = () => levels.filter(isFinished);
export const total = (list, score) => list.reduce((sum, level) => sum + (score(level) ?? 0), 0);
export const myStars = () => total(levels, (level) => best()[level.id]);

/** Numbers of the endings already seen in a mission. */
export const seenEndings = (level) => storage.get("endings", {})[level.id] ?? [];

export function saveEnding(level, ending) {
  const seen = storage.get("endings", {});
  storage.set("endings", { ...seen, [level.id]: [...new Set([...seenEndings(level), level.endings.indexOf(ending)])] });
  storage.set("best", { ...best(), [level.id]: Math.max(best()[level.id] ?? 0, ending.stars) });
}

/** What the room of a finished mission looks like: its best ending so far. */
export function roomOf(level) {
  const endings = seenEndings(level).map((i) => level.endings[i]);
  if (!endings.length) return best()[level.id] >= 2 ? "good" : "waiting";
  return endings.reduce((a, b) => (b.stars > a.stars ? b : a)).scene;
}

/** The exercises: { [id]: { stars, scene } }, the best result so far. */
export const work = () => storage.get("office", {});
export const isDone = (exercise) => exercise.id in work();
export const done = () => exercises.filter(isDone);
export const workStars = () => total(exercises, (exercise) => work()[exercise.id]?.stars);
export function saveWork(exercise, { stars, scene }) {
  if (stars >= (work()[exercise.id]?.stars ?? -1)) storage.set("office", { ...work(), [exercise.id]: { stars, scene } });
}

/** Only the first try of the day counts. */
export const today = () => dayNumber();
export const dailyResult = (day) => storage.get("daily", {})[day];
export function saveDaily(day, result) {
  if (!dailyResult(day)) storage.set("daily", { ...storage.get("daily", {}), [day]: result });
}
export function streak() {
  const results = storage.get("daily", {});
  let day = today();
  if (!results[day]) day--;
  let length = 0;
  while (results[day - length]) length++;
  return length;
}
