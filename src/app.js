import { choices, legal, matches, memoryOf, missing, play, say, start, used } from "./engine.js";
import { drawLicence } from "./licence.js";
import { followPointer, mascot } from "./mascot.js";
import { setSound, sounds } from "./sound.js";
import { strings } from "./strings.js";

const app = document.querySelector("#app");
const live = document.querySelector("#live");
const calm = matchMedia("(prefers-reduced-motion: reduce)");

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
let soundOn = storage.get("sound", true);
let levels = [];
let recordings = {};
let warmup = null;

let page = "home"; // "home", "notebook", "licence" or "mission"
let state = null; // the current game
let picked = {}; // half-filled calls, for tools with several arguments
let seenChoices = new Set(); // choices already on screen, to point out the new ones
let writing = null; // id of the block being written, for the animation
let quip = null; // what the agent has just said: { mood, text }
let hintsShown = 0;
let shownRun = 0;
let watching = null; // a recorded game being replayed: { run, index, mine: the player's own game }
let busy = false; // an animation is about to change the game
let round = { index: 0, word: null }; // the warm-up on the home page

const t = () => strings[lang];
const esc = (text) => String(text).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const text = (value) => esc(say(value, lang));
const number = (value) => value.toLocaleString(lang, { maximumFractionDigits: 1 });

const isPassed = (run) => run.stars >= 2;
const best = () => storage.get("best", {});
const isFinished = (level) => level.id in best();
const finished = () => levels.filter(isFinished);
const average = (level) => {
  const runs = recordings[level.id]?.runs;
  return runs ? runs.reduce((sum, run) => sum + run.stars, 0) / runs.length : null;
};
const total = (list, score) => list.reduce((sum, level) => sum + (score(level) ?? 0), 0);

const starsHtml = (n, big = false) =>
  `<span class="stars ${big ? "big" : ""}" role="img" aria-label="${esc(t().stars(n))}">${[1, 2, 3].map((i) => `<i class="${i <= n ? "on" : ""}">★</i>`).join("")}</span>`;

const argLabel = (level, arg, value) => text(level.args[arg].values[value]);
const callHtml = (level, { tool, args = {} }) =>
  [`<code>${esc(tool)}</code>`, ...Object.entries(args).map(([arg, value]) => argLabel(level, arg, value))].join(" · ");

function headerHtml(middle = "") {
  const other = lang === "en" ? "fr" : "en";
  return `<header class="top">
    <a class="brand" href="#/">${esc(t().title)}</a>
    ${middle}
    <nav>
      <a href="#/notebook">${esc(t().notebook)} <small>${finished().length}/${levels.length}</small></a>
      <button class="link" data-do="lang" lang="${other}" aria-label="${lang === "en" ? "Français" : "English"}">${other.toUpperCase()}</button>
      <button class="link" data-do="sound" aria-pressed="${soundOn}" aria-label="${esc(t().sound)}" title="${esc(soundOn ? t().soundOn : t().soundOff)}">
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M4 9.5v5h3.5l5 4v-13l-5 4z" fill="currentColor"/><path d="${soundOn ? "M16 9a4 4 0 0 1 0 6M18.5 6.5a7.7 7.7 0 0 1 0 11" : "M16.5 9.5l5 5M21.5 9.5l-5 5"}"/>
        </svg></button>
    </nav>
  </header>`;
}

/* Home */

function warmupHtml() {
  const rounds = warmup[lang];
  const { prompt, words, note } = rounds[round.index];
  const top = Math.max(...Object.values(words));
  const last = round.index === rounds.length - 1;
  const answer = `<ul class="chances">${Object.entries(words)
    .sort(([, a], [, b]) => b - a)
    .map(
      ([word, chance]) => `<li class="${word === round.word ? "yours" : ""}">
        <span>${esc(word)}</span><i style="--chance:${chance / top}"></i><b>${number(chance)} %</b></li>`,
    )
    .join("")}</ul>
    <p class="note">${esc(note)}</p>
    ${last ? `<a class="button main" href="#/${levels[0].id}">${esc(t().firstMission)}</a>` : `<button class="button" data-do="round">${esc(t().nextWord)}</button>`}`;
  return `<div class="window warmup" id="warmup">
    <p class="kicker"><strong>${esc(t().warmup)}</strong> ${round.index + 1}/${rounds.length}</p>
    <p>${esc(t().warmupAsk)}</p>
    <p class="sentence">${esc(prompt)} <span class="slot">${round.word ? esc(round.word) : ""}</span></p>
    ${
      round.word
        ? answer
        : `<div class="chips">${Object.keys(words)
            .map((word) => `<button class="chip" data-do="word" data-value="${esc(word)}">${esc(word)}</button>`)
            .join("")}</div>`
    }
    <p class="source">${esc(t().warmupSource(warmup.model))}</p>
  </div>`;
}

function duelHtml() {
  const played = finished();
  if (!played.length) return "";
  const you = total(played, (level) => best()[level.id]);
  const ai = total(played, average);
  return `<p class="duel"><span>${esc(t().you)} <b>${you}</b></span><span>${esc(t().theAi)} <b>${number(ai)}</b></span></p>`;
}

function homeHtml() {
  const next = levels.find((level) => !(best()[level.id] >= 2)) ?? levels[0];
  const all = finished().length === levels.length;
  return `${headerHtml()}
  <main class="home">
    <section class="hero">
      <div>
        <h1>${esc(t().title)}</h1>
        <p class="pitch">${esc(t().pitch)}</p>
        <a class="button main" href="#/${next.id}">${esc(finished().length ? t().resume : t().start)}</a>
      </div>
      <div class="stage">${mascot("idle")}${warmupHtml()}</div>
    </section>
    <section>
      <div class="missions-head"><h2>${esc(t().missions)}</h2>${duelHtml()}</div>
      <ol class="missions">
        ${levels
          .map((level, i) => {
            const ai = average(level);
            return `<li class="${level.final ? "final" : ""}"><a href="#/${level.id}">
              <b>${i + 1}</b>
              <strong>${text(level.title)}</strong>
              <span>${text(level.teaser)}</span>
              <span class="concept">${text(level.concept)}${level.coach ? ` (${esc(t().guided)})` : ""}</span>
              <span class="score">${isFinished(level) ? starsHtml(best()[level.id]) : `<em>${esc(t().notPlayed)}</em>`}
                ${isFinished(level) && ai !== null ? `<small>${esc(t().aiAverage(number(ai)))}</small>` : ""}</span>
            </a></li>`;
          })
          .join("")}
      </ol>
      <p class="licence-link">${all ? `<a class="button main" href="#/licence">${esc(t().getLicence)}</a>` : esc(t().licenceLater)}</p>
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
  return `${headerHtml()}
  <main class="end notebook">
    <section class="verdict">
      <h1>${esc(t().notebook)}</h1>
      <p>${esc(t().notebookIntro)}</p>
      ${finished().length ? `<div class="row"><button class="button main" data-do="rules">${esc(t().copyRules)}</button></div><p class="hint">${esc(t().rulesHint)}</p>` : ""}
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

/* Licence */

const score = () => total(levels, (level) => best()[level.id]);
const rank = () => t().ranks.findLast(([from]) => score() >= from)[1];

function licenceHtml() {
  const missingLevels = levels.filter((level) => !isFinished(level));
  const body = missingLevels.length
    ? `<p>${esc(t().licenceLater)}</p><div class="row"><a class="button main" href="#/${missingLevels[0].id}">${esc(t().resume)}</a></div>`
    : `<p>${esc(t().licenceIntro)}</p>
      <label class="name">${esc(t().yourName)} <input id="name" maxlength="30" autocomplete="off" value="${esc(storage.get("name", ""))}" /></label>
      <canvas id="licence" width="1200" height="630" role="img" aria-label="${esc(`${t().licence}. ${rank()}. ${t().points(score(), 3 * levels.length)}`)}"></canvas>
      <div class="row">
        <button class="button main" data-do="download">${esc(t().download)}</button>
        <button class="button" data-do="shareAll">${esc(t().share)}</button>
      </div>`;
  return `${headerHtml()}<main class="end licence"><section class="verdict"><h1>${esc(t().licence)}</h1>${body}</section></main>`;
}

function paintLicence() {
  const canvas = document.querySelector("#licence");
  if (!canvas) return;
  drawLicence(canvas, {
    title: t().licence,
    url: siteUrl().replace(/^https?:\/\//, "").replace(/\/$/, ""),
    name: storage.get("name", "") || t().anonymous,
    rank: rank(),
    score: t().points(score(), 3 * levels.length),
    you: t().you,
    ai: t().theAi,
    mood: score() >= 7 ? "happy" : "idle",
    missions: levels.map((level) => ({
      title: say(level.title, lang),
      you: best()[level.id],
      ai: average(level) === null ? "–" : number(average(level)),
    })),
  });
}

/* Game */

/** Tokens appear one after the other, as they do when a model reads or writes. */
function tokensHtml(value) {
  const tokens = value.match(/[\s\S]{1,4}/g) ?? [];
  const step = Math.min(16, 750 / tokens.length);
  return tokens.map((token, i) => `<span class="token t${i % 4}" style="animation-delay:${Math.round(i * step)}ms">${esc(token)}</span>`).join("");
}

function blockHtml(block, { memory = false, waiting = false } = {}) {
  const origin = block.kind === "tool" ? `${esc(t().tool)} · ${callHtml(state.level, block.call)}` : esc(t()[block.kind]);
  // Untranslated texts are files and terminal output.
  const code = typeof block.text === "string";
  const fresh = block.id === writing;
  const buttons = ["forget", "summarise"]
    .filter((type) => memory && legal(state, { type, id: block.id }))
    .map((type) => `<button class="quiet" data-do="${type}" data-id="${block.id}">${esc(t()[type])}</button>`);
  return `<article class="block ${block.kind} ${waiting ? "waiting" : ""} ${fresh ? "fresh" : ""}" id="block-${block.id}" tabindex="-1">
    <h3>${origin}${block.summarised ? ` <small>(${esc(t().summarised)})</small>` : ""}</h3>
    <p class="${code ? "code" : ""}">${fresh ? tokensHtml(say(block.text, lang)) : text(block.text)}</p>
    ${buttons.length ? `<div class="memory">${buttons.join("")}</div>` : ""}
  </article>`;
}

function gaugeHtml() {
  const { capacity } = state.level;
  const segments = state.blocks.map(
    (b) => `<i class="${b.kind} ${b.id === writing ? "fresh" : ""}" style="height:${(100 * b.tokens) / capacity}%"></i>`,
  );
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
    : `<button class="button" data-do="call" data-tool="${tool.name}" ${ready ? "" : "disabled"}>${esc(t().run)}</button>`;
  return `<li class="action ${args.length ? "" : "bare"}">
    <div><code>${esc(tool.name)}</code><span>${text(tool.about)}</span></div>
    ${groups.join("")}${run}
  </li>`;
}

/** The agent comments on the game, guides the first mission, and gives the hints. */
function companionHtml() {
  const { level, flags, pending } = state;
  const coach = level.coach?.find((step) => matches(step.when, flags));
  const hint = hintsShown > 0 ? level.hints[(hintsShown - 1) % level.hints.length] : null;
  const says = pending
    ? { mood: "full", text: t().quips.full(missing(state)) }
    : (quip ?? (coach ? { mood: "idle", text: say(coach.text, lang) } : hint && { mood: "think", text: say(hint, lang) }));
  const low = !says && state.stepsLeft <= 2 ? { mood: "oops", text: t().quips.low(state.stepsLeft) } : says;
  return `<div class="companion">
    ${mascot(low?.mood ?? "idle")}
    <div class="says">
      ${low ? `<p class="bubble">${esc(low.text)}</p>` : ""}
      ${pending || coach ? "" : `<button class="quiet" data-do="hint">${esc(hintsShown ? t().anotherHint : t().hint)}</button>`}
    </div>
  </div>`;
}

/** Replays a recorded game: what the model said, the move it picked, then the result in the window. */
function watchHtml() {
  const { run, index } = watching;
  const { level, ending } = state;
  const move = run.moves[index];
  const back = (style) => `<button class="button ${style}" data-do="stopWatching">${esc(t().backToResult)}</button>`;
  if (!move) {
    return `<div class="companion">${mascot(moodAfter(run.stars))}${starsHtml(run.stars, true)}</div>
      <h2 tabindex="-1" id="watch-end">${ending ? text(ending.title) : esc(t().unfinished)}</h2>
      ${ending ? `<p class="outcome">${text(ending.text)}</p>` : ""}
      <div class="row">${back("main")}</div>`;
  }
  return `<h2>${esc(t().watching(index + 1, run.moves.length))}</h2>
    <div class="companion">${mascot(state.pending ? "full" : "think")}
      <div class="says"><p class="bubble" lang="en">${esc(move.reason?.trim() || "…")}</p></div>
    </div>
    <p class="choice">${moveHtml(level, move)}</p>
    <div class="row"><button class="button main" data-do="step">${esc(t().nextMove)}</button>${back("")}</div>`;
}

function gameHtml() {
  const { level, pending } = state;
  const memory = !watching && (Boolean(pending) || level.tools.some((tool) => tool.results?.some((r) => r.summary)));
  const steps = `<p class="steps ${state.stepsLeft <= 2 ? "low" : ""}">
    <span aria-hidden="true">${Array.from({ length: level.steps }, (_, i) => `<i class="${i < state.stepsLeft ? "on" : ""}"></i>`).join("")}</span>
    ${esc(t().stepsLeft(state.stepsLeft))}</p>`;
  return `${headerHtml(steps)}
  <main class="game ${watching ? "watching" : ""}">
    <h1 class="sr-only">${text(level.title)}</h1>
    <section class="window ${pending ? "shake" : ""}" aria-label="${esc(t().window)}">
      ${gaugeHtml()}
      <div class="inside">
        <div class="window-head">
          <h2>${esc(watching ? t().itsWindow : t().window)}</h2>
          ${watching ? "" : `<p>${esc(memory ? t().memoryHint : t().windowHint)}</p>`}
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
                  ${watching ? "" : `<button class="quiet" data-do="discard">${esc(t().discard)}</button>`}
                </div>`
              : ""
          }
        </div>
      </div>
    </section>
    <section class="tools" aria-label="${esc(t().tools)}">
      ${
        watching
          ? watchHtml()
          : `${companionHtml()}
             <h2>${esc(t().tools)}</h2>
             <p class="hint">${esc(pending ? t().waiting : t().toolsHint)}</p>
             ${pending ? "" : `<ul>${level.tools.map(toolHtml).join("")}</ul>`}`
      }
    </section>
  </main>`;
}

/* End */

const moveHtml = (level, move) =>
  move.type === "call" ? callHtml(level, move) : `${esc(t().moves[move.type])} ${callHtml(level, move.call)}`;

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
    <button class="button main" data-do="watch">${esc(t().watch)}</button>
    <ol class="moves">${run.moves
      .map(
        (move) => `<li><b>${moveHtml(level, move)}</b>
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

const moodAfter = (stars) => (stars === 3 ? "happy" : stars === 2 ? "idle" : "oops");

function endHtml() {
  const { level, ending } = state;
  const next = levels[levels.indexOf(level) + 1];
  // After a failure, playing again is the better next step.
  const [retryStyle, goOnStyle] = isPassed(ending) ? ["", "main"] : ["main", ""];
  const goOn = next
    ? `<a class="button ${goOnStyle}" href="#/${next.id}">${esc(t().next)}</a>`
    : `<a class="button ${goOnStyle}" href="#/licence">${esc(t().getLicence)}</a>`;
  return `${headerHtml()}
  <main class="end">
    <section class="verdict">
      <div class="result">${mascot(moodAfter(ending.stars))}${starsHtml(ending.stars, true)}</div>
      <h1 tabindex="-1" id="verdict">${text(ending.title)}</h1>
      <p>${text(ending.text)}</p>
      <div class="after">
        <h2>${esc(t().after)}</h2>
        ${ending.after.map((message, i) => `<p style="--i:${i}"><b>${text(message.from)}</b><span>${text(message.text)}</span></p>`).join("")}
      </div>
      <div class="row"><button class="button ${retryStyle}" data-do="retry">${esc(t().retry)}</button>${goOn}</div>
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
    ${aiHtml(level)}
    ${hoodHtml()}
    <div class="row"><button class="button" data-do="share">${esc(t().share)}</button>${goOn}</div>
  </main>`;
}

/** A perfect game makes it rain tokens. */
function celebrate() {
  if (calm.matches) return;
  const rain = document.createElement("div");
  rain.className = "rain";
  rain.setAttribute("aria-hidden", "true");
  rain.innerHTML = Array.from({ length: 44 }, (_, i) => {
    const random = (from, to) => (from + Math.random() * (to - from)).toFixed(2);
    return `<i class="t${i % 4}" style="left:${random(0, 100)}%;width:${random(0.8, 2.6)}rem;animation-delay:${random(0, 0.9)}s;animation-duration:${random(1.6, 3)}s;--turn:${random(-220, 220)}deg"></i>`;
  }).join("");
  document.body.append(rain);
  setTimeout(() => rain.remove(), 4200);
}

/* Wiring */

const views = {
  home: homeHtml,
  notebook: notebookHtml,
  licence: licenceHtml,
  mission: () => (state.ending && !watching ? endHtml() : gameHtml()),
};

function render() {
  const name = { home: "", notebook: t().notebook, licence: t().licence, mission: state && say(state.level.title, lang) }[page];
  document.documentElement.lang = lang;
  document.title = name ? `${name} · ${t().title}` : t().title;
  document.body.className = page === "home" || (page === "mission" && (watching || !state.ending)) ? "" : "lights-on";
  // Keep the window where the player left it.
  const scroll = document.querySelector(".inside")?.scrollTop ?? 0;
  app.innerHTML = views[page]();
  const inside = document.querySelector(".inside");
  if (inside) inside.scrollTop = scroll;
  if (page === "licence") paintLicence();
}

function rememberChoices() {
  seenChoices = new Set(
    state.level.tools.flatMap((tool) => (tool.args ?? []).flatMap((arg) => choices(state, tool, arg).map((v) => `${arg}:${v}`))),
  );
}

/** Shows a block leaving the window, or being squeezed, before the game changes. */
async function animateBlock(id, type) {
  const block = document.querySelector(`#block-${id}`);
  sounds[type]();
  if (calm.matches || !block) return;
  const height = `${block.offsetHeight}px`;
  const frames =
    type === "forget"
      ? [
          { height, opacity: 1, transform: "none", overflow: "hidden" },
          { height, opacity: 0, transform: "translateX(-2.5rem) rotate(-1.5deg)", overflow: "hidden", offset: 0.55 },
          { height: 0, opacity: 0, padding: 0, transform: "translateX(-2.5rem) rotate(-1.5deg)", overflow: "hidden" },
        ]
      : [{ transform: "none" }, { transform: "scaleY(0.35)", opacity: 0.4 }];
  const duration = type === "forget" ? 320 : 220;
  block.animate(frames, { duration, easing: "ease-in", fill: "forwards" });
  // Not the animation's own promise: it may never settle in a hidden tab.
  await new Promise((resolve) => setTimeout(resolve, duration));
}

function commentOn(action, before) {
  const { quips } = t();
  if (action.type === "forget") return { mood: "happy", text: quips.forget };
  if (action.type === "summarise") return { mood: "think", text: quips.summarise };
  if (action.type === "discard") return { mood: "think", text: quips.discard };
  const now = (state.pending ?? state.blocks.at(-1)).text;
  return before.some((old) => say(old, "en") === say(now, "en") && say(old, "en").length > 20) ? { mood: "oops", text: quips.repeat } : null;
}

async function act(action) {
  if (busy || !legal(state, action)) return;
  const game = state;
  if (action.type === "forget" || action.type === "summarise") {
    busy = true;
    await animateBlock(action.id, action.type);
    busy = false;
    if (state !== game) return; // the player left the mission in the meantime
  }
  rememberChoices();
  const before = state.blocks.map((block) => block.text);
  const waiting = state.pending;
  play(state, action);
  picked = {};
  if (watching) watching.index++;
  if (state.ending) return watching ? showWatchEnd() : showEnding();

  quip = watching ? null : commentOn(action, before);
  writing = action.type === "call" ? (state.pending ?? state.blocks.at(-1)).id : action.type === "summarise" ? action.id : waiting?.id;
  render();
  if (action.type === "call") {
    const length = say((state.pending ?? state.blocks.at(-1)).text, lang).length;
    if (state.pending) sounds.full();
    else if (!calm.matches) sounds.write(Math.min((length / 4) * 0.016, 0.75));
  }
  writing = null;

  const target = state.pending ? document.querySelector(".overflow") : action.type === "call" && document.querySelector(".blocks > .block:last-child");
  if (target) {
    target.scrollIntoView({ block: "nearest" });
    if (!state.pending && !watching) target.focus({ preventScroll: true });
  }
  if (watching && !watching.run.moves[watching.index]) return showWatchEnd();
  document.querySelector("[data-do=step]")?.focus({ preventScroll: true });
  live.textContent = state.pending ? `${t().fullTitle}. ${t().full(missing(state))}` : t().added;
}

function showWatchEnd() {
  render();
  document.querySelector("#watch-end").focus({ preventScroll: true });
  if (watching.run.stars === 0) sounds.fail();
  for (let i = 0; i < watching.run.stars; i++) sounds.star(i, 0.25 + i * 0.22);
}

function showEnding() {
  const { stars } = state.ending;
  storage.set("best", { ...best(), [state.level.id]: Math.max(best()[state.level.id] ?? 0, stars) });
  render();
  window.scrollTo(0, 0);
  document.querySelector("#verdict").focus();
  for (let i = 0; i < stars; i++) sounds.star(i, 0.25 + i * 0.22);
  if (stars === 3) {
    sounds.win(0.95);
    celebrate();
  }
  if (stars === 0) sounds.fail();
}

function open(target) {
  const level = levels.find((l) => l.id === target);
  page = level ? "mission" : ["notebook", "licence"].includes(target) ? target : "home";
  state = level ? start(level) : null;
  picked = {};
  quip = null;
  hintsShown = 0;
  shownRun = 0;
  seenChoices = new Set();
  round = { index: 0, word: null };
  watching = null;
  render();
  window.scrollTo(0, 0);
}

function renderWarmup() {
  document.querySelector("#warmup").outerHTML = warmupHtml();
  document.querySelector("#warmup .button, #warmup .chip").focus({ preventScroll: true });
}

const siteUrl = () => `${location.origin}${location.pathname}`;

async function copy(message, button) {
  try {
    await navigator.clipboard.writeText(message);
    button.textContent = t().copied;
  } catch {
    button.textContent = t().copyFailed;
  }
}

const square = (stars) => (stars >= 2.5 ? "🟩" : stars >= 1 ? "🟨" : "🟥");

const actions = {
  lang() {
    lang = lang === "en" ? "fr" : "en";
    storage.set("lang", lang);
    quip = null;
    round = { index: 0, word: null };
    render();
    document.querySelector("[data-do=lang]").focus();
  },
  sound() {
    soundOn = !soundOn;
    storage.set("sound", soundOn);
    setSound(soundOn);
    sounds.click();
    render();
    document.querySelector("[data-do=sound]").focus();
  },
  word({ value }) {
    round.word = value;
    const { words } = warmup[lang][round.index];
    const right = words[value] === Math.max(...Object.values(words));
    sounds.star(right ? 2 : 0, 0);
    renderWarmup();
    document.querySelector(".stage > .mascot").outerHTML = mascot(right ? "happy" : "think");
  },
  round() {
    round = { index: round.index + 1, word: null };
    sounds.click();
    renderWarmup();
    document.querySelector(".stage > .mascot").outerHTML = mascot("idle");
  },
  call({ tool, arg, value }) {
    act({ type: "call", tool, args: arg ? { [arg]: value } : (picked[tool] ?? {}) });
  },
  pick({ tool, arg, value }) {
    picked[tool] = { ...picked[tool], [arg]: value };
    sounds.click();
    render();
    document.querySelector(`[data-do=pick][data-tool="${tool}"][data-arg="${arg}"][data-value="${value}"]`).focus({ preventScroll: true });
  },
  forget: ({ id }) => act({ type: "forget", id: Number(id) }),
  summarise: ({ id }) => act({ type: "summarise", id: Number(id) }),
  discard: () => act({ type: "discard" }),
  retry: () => open(state.level.id),
  hint() {
    hintsShown++;
    quip = null;
    sounds.click();
    render();
    live.textContent = document.querySelector(".bubble").textContent;
    document.querySelector("[data-do=hint]").focus({ preventScroll: true });
  },
  run({ id }) {
    shownRun = Number(id);
    document.querySelector("#ai").outerHTML = aiHtml(state.level);
    document.querySelector(`[data-do=run][data-id="${id}"]`).focus({ preventScroll: true });
  },
  watch() {
    watching = { run: recordings[state.level.id].runs[shownRun], index: 0, mine: state };
    state = start(state.level);
    render();
    window.scrollTo(0, 0);
    document.querySelector("[data-do=step]").focus({ preventScroll: true });
  },
  step() {
    act(watching.run.moves[watching.index]);
  },
  stopWatching() {
    state = watching.mine;
    watching = null;
    writing = null;
    render();
    document.querySelector("#ai").scrollIntoView();
    document.querySelector("[data-do=watch]").focus({ preventScroll: true });
  },
  share(_, button) {
    const { level, ending } = state;
    const runs = recordings[level.id]?.runs;
    const ai = runs && { passed: runs.filter(isPassed).length, total: runs.length };
    copy(t().shareText(say(level.title, lang), ending.stars, ai, siteUrl()), button);
  },
  shareAll(_, button) {
    const you = levels.map((level) => square(best()[level.id])).join("");
    const ai = levels.map((level) => (average(level) === null ? "⬜" : square(average(level)))).join("");
    copy(t().shareAllText(rank(), score(), 3 * levels.length, you, ai, siteUrl()), button);
  },
  rules(_, button) {
    const rules = finished().map((level) => `- ${say(level.lesson.rule, lang)}`);
    copy([t().rulesTitle, "", ...rules, ""].join("\n"), button);
  },
  download() {
    const link = document.createElement("a");
    link.download = "agent-licence.png";
    link.href = document.querySelector("#licence").toDataURL("image/png");
    link.click();
  },
};

app.addEventListener("click", (event) => {
  const button = event.target.closest("[data-do]");
  if (button) actions[button.dataset.do](button.dataset, button);
});

app.addEventListener("input", (event) => {
  if (event.target.id !== "name") return;
  storage.set("name", event.target.value);
  paintLicence();
});

const loadJson = async (path) => {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`${path}: ${response.status}`);
  return response.json();
};

const route = () => open(location.hash.replace(/^#\//, ""));

try {
  setSound(soundOn);
  const ids = await loadJson("levels/index.json");
  [warmup, ...levels] = await Promise.all([loadJson("levels/warmup.json"), ...ids.map((id) => loadJson(`levels/${id}.json`))]);
  // A new level can be played before anyone has recorded a model on it.
  const found = await Promise.all(ids.map((id) => loadJson(`recordings/${id}.json`).catch(() => null)));
  recordings = Object.fromEntries(ids.map((id, i) => [id, found[i]]));
  addEventListener("hashchange", route);
  followPointer();
  route();
} catch (error) {
  console.error(error);
  app.innerHTML = `<p class="error">${esc(t().loadError)}</p>`;
}
