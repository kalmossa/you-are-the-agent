// What every page needs: the language, the saved progress of the browser, and small pieces of HTML.
import { say } from "./engine.js";
import { strings } from "./strings.js";

/** Address of the project. The English site is there, the French one in fr/. */
export const root = new URL("..", import.meta.url).href;
export const addressOf = (language) => root + (language === "fr" ? "fr/" : "");

export const storage = {
  get(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(`you-are-the-agent:${key}`)) ?? fallback;
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    try {
      localStorage.setItem(`you-are-the-agent:${key}`, JSON.stringify(value));
    } catch {
      // Private browsing: the game still works, the stars just aren't kept.
    }
  },
};

// The French address always opens in French. Elsewhere: the last choice, then the language of the browser.
const isFrenchPage = /\/fr\/(index\.html)?$/.test(location.pathname);
export let lang = isFrenchPage ? "fr" : storage.get("lang", navigator.language?.startsWith("fr") ? "fr" : "en");

/** Keeps the address and the language together, so that a copied link opens in the right one. */
export function useLang(next) {
  lang = next;
  document.documentElement.lang = next;
  if (location.origin + location.pathname !== addressOf(next)) history.replaceState(null, "", addressOf(next) + location.hash);
}

export const t = () => strings[lang];
// French puts a space before some signs: it must not end up alone at the start of a line.
export const esc = (text) => String(text).replace(/ (?=[:;?!»€%](\s|$|[.,)]))/g, "\u00a0").replace(/(\d) (?=\d{3}(\D|$))/g, "$1\u00a0").replace(/« /g, "«\u00a0").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
export const text = (value) => esc(say(value, lang));
export const number = (value) => value.toLocaleString(lang, { maximumFractionDigits: 1 });

export const starsHtml = (n, big = false) =>
  `<span class="stars ${big ? "big" : ""}" role="img" aria-label="${esc(t().stars(n))}">${[1, 2, 3].map((i) => `<i class="${i <= n ? "on" : ""}">★</i>`).join("")}</span>`;
