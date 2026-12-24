import { choices, legal, matches, memoryOf, missing, play, say, start, used } from "./engine.js";
import { strings } from "./strings.js";

const app = document.querySelector("#app");
const live = document.querySelector("#live");

const storage = {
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

let lang = storage.get("lang", navigator.language?.startsWith("fr") ? "fr" : "en");
let levels = [];
let recordings = {};
let state = null; // the current game, or null outside a mission
let onNotebook = false;
let hintsShown = 0;
let picked = {}; // half-filled calls, for tools with several arguments
let seenChoices = new Set(); // choices already on screen, to point out the new ones
let shownRun = 0;

const t = () => strings[lang];
const esc = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const text = (value) => esc(say(value, lang));
const isPassed = (run) => run.stars >= 2;
const isFinished = (level) => level.id in storage.get("best", {});

const starsHtml = (n) =>
  `<span class="stars" role="img" aria-label="${esc(t().stars(n))}">${[1, 2, 3].map((i) => `<i class="${i <= n ? "on" : ""}">★</i>`).join("")}</span>`;

const argLabel = (level, arg, value) => text(level.args[arg].values[value]);
const callHtml = (level, { tool, args = {} }) =>
  [`<code>${esc(tool)}</code>`, ...Object.entries(args).map(([arg, value]) => argLabel(level, arg, value))].join(" · ");

function headerHtml(middle = "") {
  return `<header class="top">
    <a class="brand" href="#/">${esc(t().title)}</a>
    ${middle}
    <a class="notebook-link" href="#/notebook">${esc(t().notebook)} <small>${levels.filter(isFinished).length}/${levels.length}</small></a>
    <button class="lang" data-do="lang" lang="${lang === "en" ? "fr" : "en"}">${lang === "en" ? "Français" : "English"}</button>
  </header>`;
}

/* Home */

function homeHtml() {
  const best = storage.get("best", {});
  const nextLevel = levels.find((level) => !(best[level.id] >= 2)) ?? levels[0];
  const started = Object.keys(best).length > 0;
  return `${headerHtml()}
  <main class="home">
    <section class="hero">
      <div>
        <h1>${esc(t().title)}</h1>
        <p class="pitch">${esc(t().pitch)}</p>
        <a class="button main" href="#/${nextLevel.id}">${esc(started ? t().resume : t().start)}</a>
      </div>
      <a class="window preview" href="#/${levels[0].id}" tabindex="-1" aria-hidden="true">
        ${["system", "user"].map((kind) => blockHtml({ kind, text: levels[0][kind].text })).join("")}
        <span class="caret"></span>
      </a>
    </section>
    <section>
      <h2>${esc(t().missions)}</h2>
      <ol class="missions">
        ${levels
          .map(
            (level, i) => `<li><a href="#/${level.id}">
              <b>${i + 1}</b>
              <strong>${text(level.title)}</strong>
              <span>${text(level.teaser)}</span>
              <span class="concept">${text(level.concept)}${level.coach ? ` (${esc(t().guided)})` : ""}</span>
              ${level.id in best ? starsHtml(best[level.id]) : `<em>${esc(t().notPlayed)}</em>`}
            </a></li>`,
          )
          .join("")}
      </ol>
    </section>
  </main>`;
}

/* Notebook */

const lessonHtml = (level) => `<h3>${text(level.lesson.title)}</h3>
  <p>${text(level.lesson.text)}</p>
  <h4>${esc(t().tips)}</h4>
  <ul class="tips">${level.lesson.tips.map((tip) => `<li>${text(tip)}</li>`).join("")}</ul>
  <h4>${esc(t().rule)}</h4>
  <p class="rule">${text(level.lesson.rule)}</p>`;

function notebookHtml() {
  const some = levels.some(isFinished);
  return `${headerHtml()}
  <main class="end notebook">
    <section class="verdict">
      <h1>${esc(t().notebook)}</h1>
      <p>${esc(t().notebookIntro)}</p>
      ${some ? `<div class="row"><button class="button main" data-do="rules">${esc(t().copyRules)}</button></div><p class="hint">${esc(t().rulesHint)}</p>` : ""}
    </section>
    ${levels
      .map((level, i) =>
        isFinished(level)
          ? `<section class="page"><h2>${i + 1}. ${text(level.concept)}</h2>${lessonHtml(level)}</section>`
          : `<section class="page locked"><h2>${i + 1}. ${text(level.concept)}</h2>
              <p>${esc(t().locked)} <a href="#/${level.id}">${esc(t().playIt)}</a></p></section>`,
      )
      .join("")}
  </main>`;
}

/* Game */

function blockHtml(block, { memory = false, waiting = false } = {}) {
  const origin = block.kind === "tool" ? `${esc(t().tool)} · ${callHtml(state.level, block.call)}` : esc(t()[block.kind]);
  // Untranslated texts are files and terminal output.
  const code = typeof block.text === "string";
  const buttons = ["forget", "summarise"]
    .filter((type) => memory && legal(state, { type, id: block.id }))
    .map((type) => `<button class="quiet" data-do="${type}" data-id="${block.id}">${esc(t()[type])}</button>`);
  return `<article class="block ${block.kind} ${waiting ? "waiting" : ""}" ${block.id ? `id="block-${block.id}" tabindex="-1"` : ""}>
    <h3>${origin}${block.summarised ? ` <small>(${esc(t().summarised)})</small>` : ""}</h3>
    <p class="${code ? "code" : ""}">${text(block.text)}</p>
    ${buttons.length ? `<div class="memory">${buttons.join("")}</div>` : ""}
  </article>`;
}

function gaugeHtml() {
  const { capacity } = state.level;
  const segments = state.blocks.map((b) => `<i class="${b.kind}" style="height:${(100 * b.tokens) / capacity}%"></i>`);
  return `<div class="gauge ${state.pending ? "full" : ""}" aria-hidden="true">${segments.join("")}</div>`;
}

function toolHtml(tool) {
  const { level } = state;
  const args = tool.args ?? [];
  const chosen = picked[tool.name] ?? {};
  const single = args.length === 1;

  const groups = args.map((arg) => {
    const values = choices(state, tool, arg);
    if (!values.length) return `<p class="unknown">${text(level.args[arg].unknown ?? t().empty)}</p>`;
    const chips = values.map((value) => {
      const fresh = seenChoices.size > 0 && !seenChoices.has(`${arg}:${value}`);
      const pressed = single ? "" : `aria-pressed="${chosen[arg] === value}"`;
      return `<button class="chip ${fresh ? "fresh" : ""}" ${pressed} data-do="${single ? "call" : "pick"}" data-tool="${tool.name}" data-arg="${arg}" data-value="${esc(value)}">${argLabel(level, arg, value)}</button>`;
    });
    return `<div class="chips">${chips.join("")}</div>`;
  });

  const ready = legal(state, { type: "call", tool: tool.name, args: chosen });
  const run = single
    ? ""
    : `<button class="button ${args.length ? "" : "small"}" data-do="call" data-tool="${tool.name}" ${ready ? "" : "disabled"}>${esc(t().run)}</button>`;
  return `<li class="action ${args.length ? "" : "bare"}">
    <div><code>${esc(tool.name)}</code><span>${text(tool.about)}</span></div>
    ${groups.join("")}${run}
  </li>`;
}

function helpHtml() {
  const { level, flags } = state;
  const coach = level.coach?.find((step) => matches(step.when, flags));
  const hints = level.hints.slice(0, hintsShown);
  const more = hintsShown < level.hints.length;
  return `<div class="help">
    ${coach ? `<p class="coach">${text(coach.text)}</p>` : ""}
    ${hints.map((hint) => `<p class="coach">${text(hint)}</p>`).join("")}
    ${more && !coach ? `<button class="quiet" data-do="hint">${esc(hintsShown ? t().anotherHint : t().hint)}</button>` : ""}
  </div>`;
}

function gameHtml() {
  const { level, pending } = state;
  const memory = Boolean(pending) || level.tools.some((tool) => tool.results?.some((r) => r.summary));
  const steps = `<p class="steps ${state.stepsLeft <= 2 ? "low" : ""}">
    <span aria-hidden="true">${Array.from({ length: level.steps }, (_, i) => `<i class="${i < state.stepsLeft ? "on" : ""}"></i>`).join("")}</span>
    ${esc(t().stepsLeft(state.stepsLeft))}</p>`;
  return `${headerHtml(steps)}
  <main class="game">
    <h1 class="sr-only">${text(level.title)}</h1>
    <section class="window" aria-label="${esc(t().window)}">
      ${gaugeHtml()}
      <div class="inside">
        <div class="window-head">
          <h2>${esc(t().window)}</h2>
          <p>${esc(memory ? t().memoryHint : t().windowHint)}</p>
          <p class="count">${esc(t().tokens(used(state), level.capacity))}</p>
        </div>
        <div class="blocks">
          ${state.blocks.map((block) => blockHtml(block, { memory })).join("")}
          ${
            pending
              ? `<div class="overflow">
                  <h3>${esc(t().fullTitle)}</h3>
                  <p>${esc(t().full(missing(state)))}</p>
                  ${blockHtml(pending, { waiting: true })}
                  <button class="quiet" data-do="discard">${esc(t().discard)}</button>
                </div>`
              : ""
          }
        </div>
      </div>
    </section>
    <section class="tools" aria-label="${esc(t().tools)}">
      <h2>${esc(t().tools)}</h2>
      ${
        pending
          ? `<p class="hint">${esc(t().waiting)}</p>`
          : `<p class="hint">${esc(t().toolsHint)}</p>${helpHtml()}<ul>${level.tools.map(toolHtml).join("")}</ul>`
      }
    </section>
  </main>`;
}

/* End */

function aiHtml(level) {
  const recording = recordings[level.id];
  if (!recording) return "";
  const { runs, model } = recording;
  const run = runs[shownRun] ?? runs[0];
  const ending = level.endings[run.ending];
  return `<section class="ai" id="ai">
    <h2>${esc(t().ai)}</h2>
    <p>${esc(t().aiResult(model, runs.filter(isPassed).length, runs.length))}</p>
    <p class="hint">${esc(t().aiPick)}</p>
    <div class="runs">${runs
      .map(
        (r, i) =>
          `<button class="${isPassed(r) ? "pass" : "fail"}" data-do="run" data-id="${i}" aria-pressed="${r === run}" aria-label="${esc(t().game(i + 1, r.stars))}">${r.stars}★</button>`,
      )
      .join("")}</div>
    <h3>${ending ? text(ending.title) : esc(t().unfinished)}</h3>
    <ol class="moves">${run.moves
      .map(
        (move) => `<li><b>${move.type === "call" ? "" : `${esc(t().moves[move.type])} `}${callHtml(level, move.type === "call" ? move : move.call)}</b>
          <q lang="en">${esc(move.reason?.trim() || "…")}</q></li>`,
      )
      .join("")}</ol>
  </section>`;
}

function hoodHtml() {
  const lines = state.history
    .filter((move) => move.type === "call")
    .map(({ tool, args }) => JSON.stringify({ tool, input: args }));
  return `<section>
    <h2>${esc(t().hood)}</h2>
    <p>${esc(t().hoodIntro)}</p>
    <pre class="hood">${esc(lines.join("\n"))}</pre>
    <p>${esc(t().hoodCost(state.turns, state.tokensRead, used(state)))}</p>
  </section>`;
}

function endHtml() {
  const { level, ending } = state;
  const next = levels[levels.indexOf(level) + 1];
  const goOn = next
    ? `<a class="button main" href="#/${next.id}">${esc(t().next)}</a>`
    : `<a class="button main" href="#/notebook">${esc(t().notebook)}</a>`;
  return `${headerHtml()}
  <main class="end">
    <section class="verdict">
      ${starsHtml(ending.stars)}
      <h1 tabindex="-1" id="verdict">${text(ending.title)}</h1>
      <p>${text(ending.text)}</p>
      <div class="row"><button class="button" data-do="retry">${esc(t().retry)}</button>${goOn}</div>
    </section>
    <section>
      <h2>${esc(t().realWorld)}</h2>
      <ul class="facts">${level.facts
        .filter((fact) => matches(fact.when, state.flags))
        .map((fact) => {
          const memory = memoryOf(state, fact);
          return `<li class="${memory}"><span>${text(fact.text)}</span><em>${esc(t().memory[memory])}</em></li>`;
        })
        .join("")}</ul>
    </section>
    <section class="lesson">
      <h2>${esc(t().lesson)}</h2>
      ${lessonHtml(level)}
    </section>
    ${hoodHtml()}
    ${aiHtml(level)}
    <div class="row"><button class="button" data-do="share">${esc(t().share)}</button>${goOn}</div>
  </main>`;
}

/* Wiring */

function render() {
  document.documentElement.lang = lang;
  const page = state ? say(state.level.title, lang) : onNotebook ? t().notebook : "";
  document.title = page ? `${page} · ${t().title}` : t().title;
  document.body.className = state?.ending || onNotebook ? "lights-on" : "";
  // Keep each column where the player left it.
  const scroll = document.querySelector(".inside")?.scrollTop ?? 0;
  app.innerHTML = onNotebook ? notebookHtml() : !state ? homeHtml() : state.ending ? endHtml() : gameHtml();
  const inside = document.querySelector(".inside");
  if (inside) inside.scrollTop = scroll;
}

function rememberChoices() {
  seenChoices = new Set(
    state.level.tools.flatMap((tool) => (tool.args ?? []).flatMap((arg) => choices(state, tool, arg).map((v) => `${arg}:${v}`))),
  );
}

function act(action) {
  if (!legal(state, action)) return;
  rememberChoices();
  play(state, action);
  picked = {};
  if (state.ending) {
    const best = storage.get("best", {});
    best[state.level.id] = Math.max(best[state.level.id] ?? 0, state.ending.stars);
    storage.set("best", best);
  }
  render();
  if (state.ending) {
    window.scrollTo(0, 0);
    document.querySelector("#verdict").focus();
    return;
  }
  const target = state.pending ? document.querySelector(".overflow") : action.type === "call" && document.querySelector(".blocks > .block:last-child");
  if (target) {
    target.scrollIntoView({ block: "nearest" });
    target.querySelector("h3")?.closest("[tabindex]")?.focus({ preventScroll: true });
  }
  live.textContent = state.pending ? `${t().fullTitle}. ${t().full(missing(state))}` : t().added;
}

function open(id) {
  const level = levels.find((l) => l.id === id);
  state = level ? start(level) : null;
  onNotebook = id === "notebook";
  hintsShown = 0;
  picked = {};
  seenChoices = new Set();
  shownRun = 0;
  render();
  window.scrollTo(0, 0);
}

async function copy(message, button) {
  try {
    await navigator.clipboard.writeText(message);
    button.textContent = t().copied;
  } catch {
    button.textContent = t().copyFailed;
  }
}

function share(button) {
  const { level, ending } = state;
  const runs = recordings[level.id]?.runs;
  const ai = runs && { passed: runs.filter(isPassed).length, total: runs.length };
  const message = t().shareText(say(level.title, lang), ending.stars, ai, `${location.origin}${location.pathname}`);
  return copy(message, button);
}

function copyRules(button) {
  const rules = levels.filter(isFinished).map((level) => `- ${say(level.lesson.rule, lang)}`);
  return copy([t().rulesTitle, "", ...rules, ""].join("\n"), button);
}

const actions = {
  lang() {
    lang = lang === "en" ? "fr" : "en";
    storage.set("lang", lang);
    render();
    document.querySelector("[data-do=lang]").focus();
  },
  call({ tool, arg, value }) {
    act({ type: "call", tool, args: arg ? { [arg]: value } : (picked[tool] ?? {}) });
  },
  pick({ tool, arg, value }) {
    picked[tool] = { ...picked[tool], [arg]: value };
    render();
    document.querySelector(`[data-do=pick][data-arg="${arg}"][data-value="${value}"]`).focus({ preventScroll: true });
  },
  forget: ({ id }) => act({ type: "forget", id: Number(id) }),
  summarise: ({ id }) => act({ type: "summarise", id: Number(id) }),
  discard: () => act({ type: "discard" }),
  retry: () => open(state.level.id),
  run({ id }) {
    shownRun = Number(id);
    document.querySelector("#ai").outerHTML = aiHtml(state.level);
    document.querySelector(`[data-do=run][data-id="${id}"]`).focus({ preventScroll: true });
  },
  share: (_, button) => share(button),
  rules: (_, button) => copyRules(button),
  hint() {
    hintsShown++;
    render();
    live.textContent = say(state.level.hints[hintsShown - 1], lang);
    document.querySelector("[data-do=hint]")?.focus({ preventScroll: true });
  },
};

app.addEventListener("click", (event) => {
  const button = event.target.closest("[data-do]");
  if (button) actions[button.dataset.do](button.dataset, button);
});

const loadJson = async (path) => {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return response.json();
};

const route = () => open(location.hash.replace(/^#\//, ""));

try {
  const ids = await loadJson("levels/index.json");
  levels = await Promise.all(ids.map((id) => loadJson(`levels/${id}.json`)));
  // A new level can be played before anyone has recorded a model on it.
  const found = await Promise.all(ids.map((id) => loadJson(`recordings/${id}.json`).catch(() => null)));
  recordings = Object.fromEntries(ids.map((id, i) => [id, found[i]]));
  window.addEventListener("hashchange", route);
  route();
} catch (error) {
  console.error(error);
  app.innerHTML = `<p class="error">${esc(t().loadError)}</p>`;
}
