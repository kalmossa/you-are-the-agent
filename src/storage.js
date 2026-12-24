// What the browser keeps, for the game and for the course.
const prefix = "you-are-the-agent:";

export const storage = {
  get(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(prefix + key)) ?? fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(prefix + key, JSON.stringify(value));
    } catch {
      // Private browsing: everything still works, the progress just isn't kept.
    }
  },
  remove: (key) => localStorage.removeItem(prefix + key),
};

/** Only what this site has written: other projects may live at the same address. */
export function eraseAll() {
  for (const key of Object.keys(localStorage)) if (key.startsWith(prefix)) localStorage.removeItem(key);
}

/** The same, for what belongs to the player. Without an account, there is nothing in front of the name. */
const ofPlayer = (key) => {
  const player = storage.get("player", null);
  return player ? `${player}:${key}` : key;
};
export const save = {
  get: (key, fallback) => storage.get(ofPlayer(key), fallback),
  set: (key, value) => storage.set(ofPlayer(key), value),
  remove: (key) => storage.remove(ofPlayer(key)),
};

/** The course: { done: [lessons], missed: { question: { step, due } }, tests: { chapter or "exam": best % }, said: [interview questions] } */
export const newCourse = () => ({ done: [], missed: {}, tests: {}, said: [] });
export const course = () => ({ ...newCourse(), ...save.get("course", {}) });
export const keepCourse = (change) => save.set("course", { ...course(), ...change });
