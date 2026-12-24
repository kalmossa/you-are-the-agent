// A save that fits in a link: what the player has done, compressed. Nothing goes through a server.
// A link can come from anybody, so everything it holds is checked before it is used.

const toBase64 = (bytes) => btoa(String.fromCharCode(...bytes)).replaceAll("+", "-").replaceAll("/", "_").replaceAll("=", "");
const fromBase64 = (text) => Uint8Array.from(atob(text.replaceAll("-", "+").replaceAll("_", "/")), (c) => c.charCodeAt(0));
const maxSize = 100_000;

async function through(bytes, stream) {
  const writer = stream.writable.getWriter();
  writer.write(bytes).catch(() => {});
  writer.close().catch(() => {});
  const chunks = [];
  let size = 0;
  const reader = stream.readable.getReader();
  for (let part = await reader.read(); !part.done; part = await reader.read()) {
    size += part.value.length;
    if (size > maxSize) throw new Error("This save is too big");
    chunks.push(...part.value);
  }
  return Uint8Array.from(chunks);
}

export const pack = async (save) => toBase64(await through(new TextEncoder().encode(JSON.stringify(save)), new CompressionStream("deflate-raw")));

/** Throws if the link is damaged. The result still has to go through `clean`. */
export async function unpack(code) {
  if (code.length > maxSize) throw new Error("This save is too big");
  return JSON.parse(new TextDecoder().decode(await through(fromBase64(code), new DecompressionStream("deflate-raw"))));
}

const isStars = (value) => Number.isInteger(value) && value >= 0 && value <= 3;
const scenes = ["good", "waiting", "bad"];
const entries = (value) => (value && typeof value === "object" && !Array.isArray(value) ? Object.entries(value) : []);
const keep = (value, check, change = (one) => one) => Object.fromEntries(entries(value).filter(([key, one]) => check(key, one)).map(([key, one]) => [key, change(one)]));

export const cleanName = (name) => String(name ?? "").replace(/\s+/g, " ").trim().slice(0, 20);

/** The course has too many questions to know them all here: the look of their names is checked. */
const isId = (value) => typeof value === "string" && /^[a-z0-9-]{1,48}$/.test(value);
const isPart = (value, max) => Number.isInteger(value) && value >= 0 && value <= max;
const cleanCourse = ({ done, missed, tests, said } = {}) => ({
  done: Array.isArray(done) ? done.filter(isId) : [],
  missed: keep(missed, (id, value) => isId(id) && isPart(value?.step, 2) && isPart(value?.due, 99_999), ({ step, due }) => ({ step, due })),
  tests: keep(tests, (id, value) => isId(id) && isPart(value, 100)),
  said: Array.isArray(said) ? said.filter(isId) : [],
});

/** known: { endings: { [level id]: how many }, exercises: [ids], colors: [names], hats: [names], steps: [ids] } */
export function clean(save, known) {
  const name = cleanName(save?.name);
  if (!/^[a-z0-9]{8}$/.test(save?.id) || !name) throw new Error("This is not a save");
  const { done, stars, scene } = save.rental ?? {};
  return {
    id: save.id,
    name,
    look: { color: known.colors.includes(save.look?.color) ? save.look.color : "amber", hat: known.hats.includes(save.look?.hat) ? save.look.hat : "none" },
    best: keep(save.best, (id, value) => Object.hasOwn(known.endings, id) && isStars(value)),
    endings: keep(
      save.endings,
      (id, seen) => Object.hasOwn(known.endings, id) && Array.isArray(seen),
      (seen) => seen.filter((i) => Number.isInteger(i) && i >= 0),
    ),
    office: keep(
      save.office,
      (id, result) => known.exercises.includes(id) && isStars(result?.stars) && scenes.includes(result?.scene),
      (result) => ({ stars: result.stars, scene: result.scene }),
    ),
    daily: keep(
      save.daily,
      (day, result) => /^\d{1,5}$/.test(day) && isStars(result?.stars) && /^[🟦🟨]{1,40}[🟥🟧🟨🟩]$/u.test(result?.trace),
      (result) => ({ stars: result.stars, trace: result.trace }),
    ),
    rental: { done: known.steps.filter((step) => Array.isArray(done) && done.includes(step)), ...(isStars(stars) && scenes.includes(scene) ? { stars, scene } : {}) },
    course: cleanCourse(save.course ?? {}),
  };
}

const both = (a, b) => [...new Set([...a, ...b])];
const best = (a, b) => ((b?.stars ?? -1) > (a?.stars ?? -1) ? b : a);

/** Two saves of the same player: the best of each is kept. */
export function merge(a, b) {
  const all = (x, y, choose) => Object.fromEntries(both(Object.keys(x), Object.keys(y)).map((id) => [id, choose(x[id], y[id])]));
  const each = (key, choose) => all(a[key], b[key], choose);
  return {
    ...a,
    best: each("best", (x = 0, y = 0) => Math.max(x, y)),
    endings: each("endings", (x = [], y = []) => both(x, y)),
    office: each("office", best),
    daily: each("daily", (x, y) => x ?? y),
    rental: { ...best(a.rental, b.rental), done: both(a.rental.done, b.rental.done) },
    course: {
      done: both(a.course.done, b.course.done),
      missed: all(a.course.missed, b.course.missed, (x, y) => (x && y ? (x.step < y.step ? x : y) : (x ?? y))),
      tests: all(a.course.tests, b.course.tests, (x = 0, y = 0) => Math.max(x, y)),
      said: both(a.course.said, b.course.said),
    },
  };
}
