// The missions, the games played by the AI, and what the player has done so far.
import { dayNumber } from "./daily.js";
import { root, save } from "./ui.js";

export let school = [];
export let levels = [];
export let workshop = null;
export let exercises = [];
export let warmup = null;
let recordings = {};
let summary = null;
/** The AI of the game beside another one. */
export let models = [];
let dailyGames = null;
let answers = null;
let guestAnswers = null;
export let season = null;
let yearAnswers = null;
/** The chapters of the course, with the names of their lessons. */
export let chapters = [];

async function loadJson(path) {
  const response = await fetch(root + path);
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return response.json();
}

export async function load() {
  const ids = await loadJson("levels/index.json");
  [warmup, summary, models, dailyGames, ...levels] = await Promise.all([
    loadJson("levels/warmup.json"),
    loadJson("recordings/summary.json"),
    loadJson("recordings/models.json"),
    loadJson("recordings/daily.json"),
    ...ids.map((id) => loadJson(`levels/${id}.json`)),
  ]);
  const all = async (folder) => Promise.all((await loadJson(`${folder}/index.json`)).map((id) => loadJson(`${folder}/${id}.json`)));
  [school, exercises, workshop, chapters] = await Promise.all([all("school"), all("exercises"), loadJson("workshop/rental.json"), loadJson("course/index.json")]);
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
export async function loadWorkshop() {
  if (guestAnswers) return;
  [season, yearAnswers, guestAnswers] = await Promise.all([loadJson("workshop/season.json"), loadJson("recordings/season.json"), loadJson("recordings/workshop.json")]);
}
export const workshopAnswers = () => guestAnswers;
export const seasonAnswers = () => yearAnswers;

/* The player */

export const best = () => save.get("best", {});
export const isFinished = (level) => level.id in best();
export const finishedIn = (list) => list.filter(isFinished);
export const finished = () => finishedIn(levels);
export const total = (list, score) => list.reduce((sum, level) => sum + (score(level) ?? 0), 0);
export const myStars = () => total(levels, (level) => best()[level.id]);

/** Numbers of the endings already seen in a mission. */
export const seenEndings = (level) => save.get("endings", {})[level.id] ?? [];

export function saveEnding(level, ending) {
  const seen = save.get("endings", {});
  save.set("endings", { ...seen, [level.id]: [...new Set([...seenEndings(level), level.endings.indexOf(ending)])] });
  save.set("best", { ...best(), [level.id]: Math.max(best()[level.id] ?? 0, ending.stars) });
}

/** What the room of a finished mission looks like: its best ending so far. */
export function roomOf(level) {
  const endings = seenEndings(level).map((i) => level.endings[i]);
  if (!endings.length) return best()[level.id] >= 2 ? "good" : "waiting";
  return endings.reduce((a, b) => (b.stars > a.stars ? b : a)).scene;
}

/** The exercises: { [id]: { stars, scene } }, the best result so far. */
export const work = () => save.get("office", {});
export const isDone = (exercise) => exercise.id in work();
export const done = () => exercises.filter(isDone);
export const workStars = () => total(exercises, (exercise) => work()[exercise.id]?.stars);
export function saveWork(exercise, { stars, scene }) {
  if (stars >= (work()[exercise.id]?.stars ?? -1)) save.set("office", { ...work(), [exercise.id]: { stars, scene } });
}

/** The workshop: { done: [ids of the steps], stars, scene }. */
export const rental = () => save.get("rental", { done: [] });
export function saveStep(id) {
  save.set("rental", { ...rental(), done: [...new Set([...rental().done, id])] });
}
export function saveRental({ stars, scene }) {
  saveStep("weekend");
  if (stars >= (rental().stars ?? -1)) save.set("rental", { ...rental(), stars, scene });
}

/** The year at the flat: { year: the best number of stars }. */
export function saveYear({ stars }) {
  saveStep("year");
  save.set("rental", { ...rental(), year: Math.max(rental().year ?? 0, stars) });
}

/** What to play next. Someone who has already played a mission doesn't need the first steps. */
export function nextStep() {
  const toPass = (list) => list.find(({ id }) => !(best()[id] >= 2));
  const first = finished().length ? null : toPass(school);
  if (first) return { part: "school", target: first.id };
  const mission = toPass(levels);
  if (mission) return { part: "missions", target: mission.id };
  if (!(rental().stars >= 2)) return { part: "rental", target: "rental" };
  const exercise = exercises.find(({ id }) => !(work()[id]?.stars >= 2));
  return exercise ? { part: "office", target: exercise.id } : { part: null, target: "licence" };
}

/** Only the first try of the day counts. */
export const today = () => dayNumber();
export const dailyResult = (day) => save.get("daily", {})[day];
export function saveDaily(day, result) {
  if (!dailyResult(day)) save.set("daily", { ...save.get("daily", {}), [day]: result });
}
export function streak() {
  const results = save.get("daily", {});
  let day = today();
  if (!results[day]) day--;
  let length = 0;
  while (results[day - length]) length++;
  return length;
}
