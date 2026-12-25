// The box where someone speaks: a face drawn pixel by pixel, a name, and words that come one by one.
import { face } from "./pixels.js";
import { esc, t } from "./ui.js";

const said = new Set(); // what has already been typed: it doesn't start again when the page is drawn again

/** The words arrive one after the other, at the pace of someone talking. All of them are there for a screen reader. */
function typed(words) {
  const key = words;
  if (said.has(key)) return { html: esc(words), length: 0 };
  said.add(key);
  let at = 0;
  const html = words
    .split(/(\s+)/)
    .map((word) => {
      if (!word.trim()) return word;
      const delay = at;
      at += 28 + word.length * 13 + (/[.!?:]$/.test(word) ? 130 : 0);
      return `<span class="typed" style="animation-delay:${delay}ms">${esc(word)}</span>`;
    })
    .join("");
  return { html, length: at };
}

/** more: what comes under the words, such as buttons. */
export function talkHtml(name, words, { mood = "idle", label = name, more = "", id = "" } = {}) {
  const { html, length } = typed(words);
  return `<div class="talk ${length ? "talking" : ""}" ${id ? `id="${id}" tabindex="-1"` : ""} style="--talk:${Math.max(1, Math.round(length / 260))}">
    <figure>${face(name, mood)}<figcaption>${esc(label)}</figcaption></figure>
    <div class="talk-says"><p>${html}</p>${more}</div></div>`;
}

/** The lesson of a mission or of an exercise, with the teacher beside it. */
export const lessonBox = (content) => `<section class="lesson"><figure>${face("Yasmine", "happy")}<figcaption>Yasmine</figcaption></figure><h2>${esc(t().lesson)}</h2>${content}</section>`;
