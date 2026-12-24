// Dark by default, light if you ask for it: for the course and for the game.
import { storage } from "./storage.js";

/** One name is hidden by the style, so that the page can be written before it knows the theme. */
export const themeButton = (t) =>
  `<button class="theme-switch" type="button" data-theme-button aria-label="${t.theme}" title="${t.theme}"><svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/></svg><span class="to-light">${t.light}</span><span class="to-dark">${t.dark}</span></button>`;

const root = globalThis.document?.documentElement;
const paint = () => {
  if (storage.get("theme", "dark") === "light") root.dataset.theme = "light";
  else delete root.dataset.theme;
};

export function followTheme() {
  paint();
  root.ownerDocument.addEventListener("click", ({ target }) => {
    if (!target.closest("[data-theme-button]")) return;
    storage.set("theme", root.dataset.theme === "light" ? "dark" : "light");
    paint();
  });
  // Another tab has changed it.
  addEventListener("storage", paint);
}
