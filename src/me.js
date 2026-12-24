// The player's own pages: the account and the settings.
import { accounts, countStars, current, starsOf, wardrobe } from "./account.js";
import { colors, hats, mascot, plainLook } from "./mascot.js";
import { esc, lang, save, storage, t } from "./ui.js";

const words = () => t().account;

/** What is being filled in, asked or opened: { name, look, isNew, sure, link: the save of another device, broken }. */
export let form = null;
export function openForm(more = {}) {
  const account = current();
  form = { name: account?.name ?? save.get("name", ""), look: account?.look ?? plainLook, isNew: !account, sure: null, ...more };
}

const lookHtml = () => {
  const mine = [...wardrobe(), "flower"];
  return `<div class="look">
    <div class="fitting">${mascot("happy", { look: form.look, tall: true })}</div>
    <div><h3 id="color">${esc(words().color)}</h3>
      <div class="colors" role="group" aria-labelledby="color">${Object.entries(colors)
        .map(([name, value]) => `<button data-do="look" data-id="color" data-value="${name}" style="--color:${value}" aria-label="${esc(words().colors[name])}" aria-pressed="${form.look.color === name}"></button>`)
        .join("")}</div>
      <h3 id="hat">${esc(words().hat)}</h3>
      <div class="hats" role="group" aria-labelledby="hat">${Object.keys(hats)
        .map((hat) => {
          const [name, how] = words().hats[hat];
          const open = mine.includes(hat);
          return `<button data-do="look" data-id="hat" data-value="${hat}" aria-pressed="${form.look.hat === hat}" ${open ? "" : "disabled"}>${mascot("idle", { look: { color: form.look.color, hat }, tall: true })}<span>${esc(open ? name : how)}</span></button>`;
        })
        .join("")}</div></div></div>`;
};

const formHtml = () => `<section class="card-form">
    <label class="name">${esc(words().name)} <input id="nickname" maxlength="20" autocomplete="off" value="${esc(form.name)}" /></label>
    ${lookHtml()}
    <div class="row"><button class="button main" data-do="saveAccount">${esc(form.isNew ? words().create : words().save)}</button><p class="hint" id="form-note" role="status"></p></div>
  </section>`;

const playersHtml = () => {
  const me = current();
  const list = Object.entries(accounts()).map(([id, account]) => ({ id, ...account, stars: starsOf(id) })).sort((a, b) => b.stars - a.stars);
  if (!list.length) return "";
  return `<section><h2>${esc(words().who)}</h2><ul class="players">${list
    .map(({ id, name, look, stars }) => `<li>${mascot("idle", { look, tall: true })}<strong>${esc(name)}</strong><span>${esc(words().stars(stars))}</span>${id === me?.id ? `<em>${esc(words().playing)}</em>` : `<button class="button" data-do="playAs" data-id="${id}">${esc(words().play)}</button>`}</li>`)
    .join("")}</ul>
    <div class="row">${me ? `<button class="button" data-do="newAccount">${esc(words().another)}</button><button class="button" data-do="playAs" data-id="">${esc(words().asGuest)}</button>` : ""}</div></section>`;
};

/** A dangerous button asks once more before it does anything. */
const sureHtml = (id, action, label, sure) =>
  form?.sure === id
    ? `<div class="row"><button class="button danger" data-do="${action}">${esc(sure)}</button><button class="button" data-do="ask" data-id="">${esc(t().settings.cancel)}</button></div>`
    : `<button class="button" data-do="ask" data-id="${id}">${esc(label)}</button>`;

export function accountHtml() {
  const me = current();
  if (form.broken) return `<main class="end account"><section class="verdict"><h1>${esc(words().title)}</h1><p>${esc(words().badLink)}</p><div class="row"><a class="button main" href="#/">${esc(t().backHome)}</a></div></section></main>`;
  if (form.link) {
    const { name, look } = form.link;
    return `<main class="end account"><section class="verdict"><div class="fitting">${mascot("happy", { look, tall: true })}</div><h1>${esc(words().openTitle(name))}</h1>
      <p>${esc(words().openText(countStars(form.link)))}</p><div class="row"><button class="button main" data-do="installAccount">${esc(words().openIt)}</button><a class="button" href="#/">${esc(t().settings.cancel)}</a></div></section></main>`;
  }
  const isNew = form.isNew;
  return `<main class="end account"><section class="verdict"><h1>${esc(isNew ? words().create : words().title)}</h1><p>${esc(isNew ? words().why : words().stars(starsOf(me.id)))}</p><p class="privacy">${esc(words().privacy)}</p></section>
    ${formHtml()}
    ${
      isNew
        ? ""
        : `<section><h2>${esc(words().move)}</h2><p>${esc(words().moveText)}</p><div class="row"><button class="button" data-do="copySave">${esc(words().copyLink)}</button></div></section>`
    }
    ${playersHtml()}
    ${isNew ? "" : `<section><h2>${esc(words().remove)}</h2><p>${esc(words().removeText)}</p>${sureHtml("remove", "removeAccount", words().remove, words().removeIt)}</section>`}
  </main>`;
}

/* Settings */

export const sizes = [100, 115, 130];
export function applySettings() {
  const { style, dataset } = document.documentElement;
  style.fontSize = `${sizes[storage.get("size", 0)] ?? 100}%`;
  dataset.motion = storage.get("motion", true) ? "on" : "off";
}

export function settingsHtml() {
  const s = t().settings;
  const group = (id, title, options, value) => `<li><h2 id="set-${id}">${esc(title)}</h2><div class="switch" role="group" aria-labelledby="set-${id}">${options
    .map(([one, name, more = ""]) => `<button data-do="setting" data-id="${id}" data-value="${esc(JSON.stringify(one))}" aria-pressed="${value === one}" ${more}>${esc(name)}</button>`)
    .join("")}</div></li>`;
  const yesNo = [[true, s.on], [false, s.off]];
  return `<main class="end settings"><section class="verdict"><h1>${esc(s.title)}</h1></section>
    <section><ul class="switches">
      ${group("lang", s.language, [["fr", "Français", 'lang="fr"'], ["en", "English", 'lang="en"']], lang)}
      ${group("sound", s.sound, yesNo, storage.get("sound", true))}
      ${group("motion", s.motion, yesNo, storage.get("motion", true))}
      ${group("size", s.size, s.sizes.map((name, i) => [i, name]), storage.get("size", 0))}
      <li><h2>${esc(s.tutorial)}</h2><button class="button" data-do="tutorial">${esc(s.tutorialGo)}</button></li>
      <li><h2>${esc(s.tour)}</h2><button class="button" data-do="tourAgain" ${save.get("tour", false) ? "" : "disabled"}>${esc(save.get("tour", false) ? s.tourAgain : s.tourReady)}</button></li>
      <li><h2>${esc(words().title)}</h2><a class="button" href="#/account">${esc(current()?.name ?? words().create)}</a></li>
    </ul></section>
    <section><h2>${esc(s.about)}</h2><p>${esc(s.aboutText)}</p><div class="row"><a class="button" href="#/about">${esc(t().about.title)}</a><a class="button" href="film.html">${esc(t().film)}</a></div></section>
    <section><h2>${esc(s.erase)}</h2><p>${esc(s.eraseText)}</p>${sureHtml("erase", "eraseAll", s.eraseIt, s.sure)}</section>
  </main>`;
}
