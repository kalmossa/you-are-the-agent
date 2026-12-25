// The first visit: the teacher says hello, asks for the language, then shows the way to the tutorial.
import { current } from "./account.js";
import { finished, finishedIn, school } from "./progress.js";
import { talkHtml } from "./talk.js";
import { esc, lang, storage, t } from "./ui.js";

let dialog = null;

/** Only for someone who has never been here. */
export const isNew = () => !storage.get("welcome", false) && !current() && !finished().length && !finishedIn(school).length;

const languages = `<div class="row"><button class="button main" data-do="welcomeLang" data-value="fr" lang="fr">Français</button><button class="button main" data-do="welcomeLang" data-value="en" lang="en">English</button></div>`;

export function openWelcome() {
  if (dialog) return;
  dialog = document.createElement("dialog");
  dialog.className = "welcome";
  dialog.setAttribute("aria-label", t().title);
  // Both languages at once: nobody has chosen yet.
  const hello = lang === "fr" ? "Salut ! On joue en quelle langue ? Hi! Which language shall we play in?" : "Hi! Which language shall we play in? Salut ! On joue en quelle langue ?";
  dialog.innerHTML = talkHtml("Yasmine", hello, { mood: "happy", more: languages });
  dialog.addEventListener("close", () => {
    storage.set("welcome", true);
    dialog?.remove();
    dialog = null;
  });
  document.body.append(dialog);
  dialog.showModal();
}

/** The language is chosen: now, what this place is. */
export function sayWelcome() {
  dialog.innerHTML = talkHtml("Yasmine", t().welcome.text, {
    more: `<div class="row"><button class="button main" data-do="welcomeGo">${esc(t().welcome.tutorial)}</button><button class="button" data-do="welcomeClose">${esc(t().welcome.look)}</button></div>`,
  });
  dialog.querySelector("button").focus();
}
export const closeWelcome = () => dialog?.close();
