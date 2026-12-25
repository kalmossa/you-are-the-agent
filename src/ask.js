// "Ask Yasmine": the search runs here, in the browser; a model writes the answer, through the relay (relay/worker.js).
// Without the relay, or when its free share of the day is used up, she shows the lessons that talk about it.
import { face } from "./pixels.js";
import { engine, gather, isLost } from "./search.js";

const home = globalThis.location?.hostname === "localhost";
export const relay = home ? "http://localhost:4310" : "https://yasmine.kalmossa.workers.dev";
const first = 6;
const most = 12;
const esc = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The little layout a model uses: lists, bold, code. Everything is escaped first. links: { number: address } */
export function layout(text, links = {}) {
  const inline = (line) =>
    esc(line)
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/\s*\[(\d+)\]/g, (_, n) => (links[n] ? ` <a class="ref" href="${esc(links[n].href)}" title="${esc(links[n].title)}">${links[n].n}</a>` : ""));
  const html = [];
  for (const line of text.split(/\n+/).filter((one) => one.trim())) {
    const item = line.match(/^\s*(?:[-*•]|\d+[.)])\s+(.*)/);
    if (item && Array.isArray(html.at(-1))) html.at(-1).push(item[1]);
    else html.push(item ? [item[1]] : line.replace(/^#+\s*/, ""));
  }
  return html.map((part) => (Array.isArray(part) ? `<ul>${part.map((one) => `<li>${inline(one)}</li>`).join("")}</ul>` : `<p>${inline(part)}</p>`)).join("");
}

const here = globalThis.document?.documentElement.dataset.page === "lesson" ? document.documentElement.dataset.id : undefined;

const smallTalk = /^\W*(merci|bravo|super|cool|ok|salut|bonjour|coucou|[cç]a va|thanks?|thank you|great|hi|hello|hey)\b/i;

export function open(t, lang, folder) {
  const a = t.ask;
  const panel = document.createElement("section");
  panel.id = "yasmine";
  panel.setAttribute("aria-label", a.title);
  panel.innerHTML = `<header>${face("Yasmine", "happy")}<h2>${esc(a.title)}</h2><button type="button" class="shut" aria-label="${esc(a.close)}">×</button></header>
    <div class="talks" tabindex="0" role="log" aria-label="${esc(a.title)}"><div class="hers"><p>${esc(a.hello)}</p><ul class="ideas">${a.ideas.map((idea) => `<li><button type="button">${esc(idea)}</button></li>`).join("")}</ul></div></div>
    <form><label class="sr-only" for="question">${esc(a.label)}</label><textarea id="question" rows="2" maxlength="400" placeholder="${esc(a.label)}" required></textarea><button class="button main">${esc(a.send)}</button><small>${esc(a.note)}</small></form>`;
  document.body.append(panel);

  const talks = panel.querySelector(".talks");
  const form = panel.querySelector("form");
  const field = panel.querySelector("textarea");
  const send = form.querySelector("button");
  const live = document.querySelector("#live");
  const add = (kind, html) => {
    const place = Object.assign(document.createElement("div"), { className: kind, innerHTML: html });
    talks.append(place);
    talks.scrollTop = talks.scrollHeight;
    return place;
  };

  let find;
  const before = [];
  const passages = new Map();
  /** The search needs the text of the lessons: it's read once, with the first question. */
  const search = async (words, keep) => {
    if (!find) {
      const response = await fetch(`${folder}passages.json`);
      if (!response.ok) throw new Error(response.status);
      const all = await response.json();
      for (const passage of all) passages.set(passage.id, passage);
      find = engine(all);
    }
    return find(words, keep).map(({ id }) => id);
  };
  const lessonOf = (id) => passages.get(id).word ?? id.split("#")[0];
  const titleOf = (id) => {
    const lesson = lessonOf(id);
    return passages.get(`${lesson}#0`)?.title ?? passages.get(id).title;
  };
  const lessons = (ids) => [...new Map(ids.map((id) => [lessonOf(id), { href: `${folder}${lessonOf(id)}/`, title: titleOf(id) }])).values()];
  const linksHtml = (title, list) => (list.length ? `<div class="found-in"><b>${esc(title)}</b><ol>${list.map(({ href, title: name }) => `<li><a href="${href}">${esc(name)}</a></li>`).join("")}</ol></div>` : "");

  const call = async (question, ids) => {
    if (!relay) throw new Error("off");
    const response = await fetch(relay, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ lang, question, before, page: here, passages: ids }), signal: AbortSignal.timeout(home ? 120000 : 30000) });
    if (response.status === 429) throw new Error("slow");
    if (!response.ok) throw new Error(response.status);
    return response.json();
  };

  async function ask(question) {
    add("mine", `<p>${esc(question)}</p>`);
    const place = add("hers", `<p class="step dots">${esc(a.looking)}</p>`);
    const step = (text) => (place.querySelector(".step").textContent = text);
    let ids = [];
    try {
      await search(question, first);
      ids = gather(find, question, { before: before.at(-1)?.question, here, keep: first, all: [...passages.keys()] });
      let reply = await call(question, ids);
      if (reply.search) {
        step(a.again(reply.search));
        const seen = ids.length;
        ids = [...new Set([...ids, ...(await search(reply.search, most))])].slice(0, seen + first);
        // The relay only offers the search once: "none" tells it that this was it.
        while (ids.length <= first) ids.push(`none#${ids.length}`);
        reply = await call(question, ids);
      }
      const named = lessons(isLost(question) ? ["before-you-start#0", "how-to-use-this#0"] : find(question, 3).filter((one) => one.named).map(({ id }) => id));
      const cited = Object.values(reply.sources ?? {});
      const list = lessons(cited);
      const links = Object.fromEntries(Object.entries(reply.sources ?? {}).map(([n, id]) => [n, { ...list.find(({ href }) => href === `${folder}${lessonOf(id)}/`), n: list.findIndex(({ href }) => href === `${folder}${lessonOf(id)}/`) + 1 }]));
      place.insertAdjacentHTML("beforeend", layout(reply.text ?? "", links) + (cited.length ? linksHtml(a.sources, list) : named.length ? linksHtml(a.near, named) : reply.kind === "chat" || smallTalk.test(question) ? "" : `<p class="step">${esc(a.unsure)}</p>`));
      before.push({ question, answer: (reply.text ?? "").replace(/\s*\[\d+\]/g, "").slice(0, 700) || "…" });
      if (before.length > 3) before.shift();
    } catch (error) {
      const near = lessons(ids.filter((id) => passages.has(id))).slice(0, 4);
      place.insertAdjacentHTML("beforeend", `<p>${esc(error.message === "slow" ? a.slow : near.length ? a.off : a.nothing)}</p>${linksHtml(a.near, near)}`);
    }
    place.querySelector(".dots").remove();
    place.classList.add("said");
    live.textContent = [...place.querySelectorAll("p:not(.step), li")].map(({ textContent }) => textContent).join(" ");
    // The start of a long answer matters more than its end.
    talks.scrollTop = Math.min(place.offsetTop - talks.offsetTop - 8, talks.scrollHeight);
  }

  let busy = false;
  const submit = async (question) => {
    if (busy || !question.trim()) return;
    busy = send.disabled = true;
    field.value = "";
    await ask(question.trim());
    busy = send.disabled = false;
    if (matchMedia("(hover: hover)").matches) field.focus();
  };
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    submit(field.value);
  });
  field.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" || event.shiftKey || event.isComposing) return;
    event.preventDefault();
    submit(field.value);
  });
  panel.querySelector(".ideas").addEventListener("click", ({ target }) => target.closest("button") && submit(target.textContent));

  const button = document.querySelector("#ask");
  const show = (yes) => {
    panel.hidden = !yes;
    button.hidden = yes;
    button.setAttribute("aria-expanded", yes);
    (yes ? field : button).focus();
  };
  panel.querySelector(".shut").addEventListener("click", () => show(false));
  panel.addEventListener("keydown", ({ key }) => key === "Escape" && show(false));
  show(true);
  return show;
}
