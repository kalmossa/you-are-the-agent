// The accounts of this browser. There is no server: an account is a nickname, a face, and what the player has done.
import { colors, hats, plainLook, wear } from "./mascot.js";
import { exercises, finishedIn, levels, rental, school, streak, workshop } from "./progress.js";
import { clean, cleanName, merge, pack, unpack } from "./savecode.js";
import { addressOf, lang, newCourse, save, storage } from "./ui.js";

const parts = { best: {}, endings: {}, office: {}, daily: {}, rental: { done: [] }, course: newCourse() };

export const accounts = () => storage.get("accounts", {});
export const current = () => {
  const id = storage.get("player", null);
  const account = accounts()[id];
  return account ? { id, ...account } : null;
};
export const applyLook = () => wear(current()?.look ?? plainLook);

const saveAccount = ({ id, name, look }) => storage.set("accounts", { ...accounts(), [id]: { name, look } });
const readParts = () => Object.fromEntries(Object.entries(parts).map(([key, empty]) => [key, save.get(key, empty)]));
const writeParts = (all) => Object.keys(parts).forEach((key) => save.set(key, all[key]));
const eraseParts = () => [...Object.keys(parts), "name"].forEach((key) => save.remove(key));

export function play(id) {
  storage.set("player", id);
  applyLook();
}

/** The first account takes over what was played without one. */
export function create(name, look) {
  const id = Array.from(crypto.getRandomValues(new Uint8Array(8)), (n) => (n % 36).toString(36)).join("");
  const played = current() ? null : readParts();
  if (played) eraseParts();
  saveAccount({ id, name: cleanName(name), look });
  play(id);
  if (played) writeParts(played);
}

export function change(name, look) {
  saveAccount({ id: current().id, name: cleanName(name), look });
  applyLook();
}

export function remove() {
  const { [current().id]: gone, ...others } = accounts();
  eraseParts();
  storage.set("accounts", others);
  play(null);
}

/** How many stars an account has, everything included. */
export function starsOf(id) {
  const before = storage.get("player", null);
  storage.set("player", id);
  const all = readParts();
  storage.set("player", before);
  return countStars(all);
}
export const countStars = ({ best, office, rental }) => [...Object.values(best), ...Object.values(office).map(({ stars }) => stars), rental.stars ?? 0].reduce((a, b) => a + b, 0);

/* From one device to another */

export const linkOf = async () => `${addressOf(lang)}#/save/${await pack({ ...current(), ...readParts() })}`;

const known = () => ({
  endings: Object.fromEntries([...school, ...levels].map(({ id, endings }) => [id, endings.length])),
  exercises: exercises.map(({ id }) => id),
  colors: Object.keys(colors),
  hats: Object.keys(hats),
  steps: workshop.steps.map(({ id }) => id),
});
export const readLink = async (code) => clean(await unpack(code), known());

export function install({ id, name, look, ...all }) {
  const here = Boolean(accounts()[id]);
  saveAccount({ id, name, look });
  play(id);
  writeParts(here ? merge(readParts(), all) : all);
}

/* The wardrobe: what the agent can wear, and how to earn it */

const passed = (list, results) => list.filter(({ id }) => (results[id]?.stars ?? results[id] ?? 0) >= 2).length;

const earned = {
  none: () => true,
  flower: () => Boolean(current()),
  glasses: () => finishedIn(school).length === school.length,
  headphones: ({ best }) => passed(levels, best) >= 3,
  detective: ({ endings }) => Object.values(endings).flat().length >= 15,
  helmet: ({ office }) => Object.keys(office).length >= 3,
  porter: () => (rental().stars ?? 0) >= 2,
  party: () => streak() >= 3,
  graduate: ({ course }) => (course.tests?.exam ?? 0) >= 80,
  crown: ({ best }) => levels.every(({ id }) => best[id] === 3),
};
export const wardrobe = () => Object.keys(earned).filter((hat) => earned[hat](readParts()));
