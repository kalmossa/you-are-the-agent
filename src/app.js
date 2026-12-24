import { dailyLevel } from "./daily.js";
import { choices, legal, matches, memoryOf, missing, play, say, start, used } from "./engine.js";
import { drawLicence } from "./licence.js";
import { followPointer, mascot } from "./mascot.js";
import { endingsHtml, experimentHtml, homeHtml, lessonHtml, licenceHtml, moodOf, notebookHtml, rank, round, warmupHtml } from "./pages.js";
import { decide, labEndHtml, labHtml, nextStage, shipLab, startLab, tryLab } from "./office.js";
import { average, best, dailyGameOf, dailyResult, done, exercises, finished, isPassed, levels, load, loadOffice, myStars, recordingOf, saveDaily, saveEnding, saveWork, streak, today, warmup, workStars } from "./progress.js";
import { scene } from "./scenes.js";
import { setSound, sounds } from "./sound.js";
import { addressOf, esc, lang, number, starsHtml, storage, t, text, useLang } from "./ui.js";

const app = document.querySelector("#app");
const live = document.querySelector("#live");
const calm = matchMedia("(prefers-reduced-motion: reduce)");

let soundOn = storage.get("sound", true);
let page = "home"; // a key of `pages`, "mission" or "lab"
let state = null; // the current game
let lab = null; // the current exercise of the office
let picked = {}; // half-filled calls, for tools with several arguments
let seenChoices = new Set(); // choices already on screen, to point out the new ones
let writing = null; // id of the block being written, for the animation
let quip = null; // what the agent has just said: { mood, text }
let hintsShown = 0;
let shownRun = 0;
let watching = null; // a recorded game being replayed: { run, index, mine: the player's own game }
let lightsOff = false; // the result has just come: the room is still dark
let busy = false; // an animation is about to change the game

const isDaily = (level) => level.id === "daily";
const argLabel = (level, arg, value) => text(level.args[arg].values[value]);
/** "Read a mail · Lina": the tool in plain words, then what it was used on. */
const callHtml = (level, { tool, args = {} }) =>
  [text(level.tools.find(({ name }) => name === tool).about), ...Object.entries(args).map(([arg, value]) => argLabel(level, arg, value))].join(" · ");
/** Models answer in English. The French version is a translation, kept next to the original. */
const reasonOf = ({ reason, reasonFr }) => ((lang === "fr" && reasonFr) || reason || "…").trim();

function headerHtml(middle = "") {
  const language = (code, name) => `<button data-do="lang" data-value="${code}" lang="${code}" aria-label="${name}" aria-pressed="${lang === code}">${code.toUpperCase()}</button>`;
  return `<header class="top">
    <a class="brand" href="#/">${esc(t().title)}</a>
    ${middle}
    <nav>
      <a href="#/notebook">${esc(t().notebook)} <small>${finished().length + done().length}/${levels.length + exercises.length}</small></a>
      <span class="langs">${language("en", "English")}${language("fr", "Français")}</span>
      <button class="link" data-do="sound" aria-pressed="${soundOn}" aria-label="${esc(t().sound)}" title="${esc(soundOn ? t().soundOn : t().soundOff)}">
        <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path d="M4 9.5v5h3.5l5 4v-13l-5 4z" fill="currentColor"/><path d="${soundOn ? "M16 9a4 4 0 0 1 0 6M18.5 6.5a7.7 7.7 0 0 1 0 11" : "M16.5 9.5l5 5M21.5 9.5l-5 5"}"/>
        </svg></button>
    </nav>
  </header>`;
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
    <div><strong>${text(tool.about)}</strong><code>${esc(tool.name)}</code></div>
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
    return `${ending ? scene(level.id, { lit: true, outcome: ending.scene, mood: moodOf[ending.scene] }) : ""}
      ${starsHtml(run.stars, true)}
      <h2 tabindex="-1" id="watch-end">${ending ? text(ending.title) : esc(t().unfinished)}</h2>
      ${ending ? `<p class="outcome">${text(ending.text)}</p>` : ""}
      <div class="row">${back("main")}</div>`;
  }
  return `<h2>${esc(t().watching(index + 1, run.moves.length))}</h2>
    <div class="companion">${mascot(state.pending ? "full" : "think")}
      <div class="says"><p class="bubble">${esc(reasonOf(move))}</p></div>
    </div>
    <p class="choice">${moveHtml(level, move)}</p>
    <div class="row"><button class="button main" data-do="step">${esc(t().nextMove)}</button>${back("")}</div>`;
}

function gameHtml() {
  const { level, pending } = state;
  const memory = !watching && (Boolean(pending) || isDaily(level) || level.tools.some((tool) => tool.results?.some((r) => r.summary)));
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
  move.type === "call" ? callHtml(level, move) : `${esc(t().moves[move.type])} <q>${callHtml(level, move.call)}</q>`;

function aiHtml(level) {
  const recording = recordingOf(level);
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
          <q>${esc(reasonOf(move))}</q></li>`,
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

/** One square per move: blue for a tool, yellow for the memory, then how it ended. */
const trace = ({ history, ending }) =>
  history.map(({ type }) => (type === "call" ? "🟦" : "🟨")).join("") + ["🟥", "🟧", "🟨", "🟩"][ending.stars];

function timeLeft() {
  const now = new Date();
  const minutes = Math.ceil((new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1) - now) / 60_000);
  return t().nextChallenge(Math.floor(minutes / 60), minutes % 60);
}

/** The first try of the day, next to the only try of the AI. */
function dailyHtml(level) {
  const mine = dailyResult(level.number);
  const ai = dailyGameOf(level.number);
  const row = (name, result) => `<li><strong>${esc(name)}</strong>${starsHtml(result.stars)}<span class="trace">${result.trace}</span></li>`;
  return `<section>
    <h2>${esc(t().dailyTitle(level.number))}</h2>
    <ul class="daily-result">${row(t().firstTry, mine)}${ai ? row(t().theAi, ai) : ""}</ul>
    <p>${esc(t().streak(streak()))} ${esc(timeLeft())}</p>
    <div class="row"><button class="button main" data-do="shareDaily">${esc(t().share)}</button></div>
  </section>`;
}

function endHtml() {
  const { level, ending } = state;
  const next = isDaily(level) ? null : levels[levels.indexOf(level) + 1];
  const toOffice = !next && !isDaily(level) && done().length < exercises.length;
  // After a failure, playing again is the better next step.
  const [retryStyle, goOnStyle] = isPassed(ending) ? ["", "main"] : ["main", ""];
  const [target, label] = next ? [`#/${next.id}`, t().next] : isDaily(level) ? ["#/", t().backHome] : ["#/licence", t().getLicence];
  const goOn = `<a class="button ${goOnStyle}" href="${target}">${esc(label)}</a>${toOffice ? `<a class="button" href="#/${exercises[0].id}">${esc(t().office.go)}</a>` : ""}`;
  return `${headerHtml()}
  <main class="end">
    <section class="verdict">
      <div class="curtain ${lightsOff ? "lights" : ""}">${scene(level.id, { lit: true, outcome: ending.scene, mood: moodOf[ending.scene] })}</div>
      ${starsHtml(ending.stars, true)}
      <h1 tabindex="-1" id="verdict">${text(ending.title)}</h1>
      <p>${text(ending.text)}</p>
      <div class="after">
        <h2>${esc(t().after)}</h2>
        ${ending.after.map((message, i) => `<p style="--i:${i}"><b>${text(message.from)}</b><span>${text(message.text)}</span></p>`).join("")}
      </div>
      <div class="row"><button class="button ${retryStyle}" data-do="retry">${esc(t().retry)}</button>${goOn}</div>
    </section>
    ${isDaily(level) ? dailyHtml(level) : ""}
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
    ${
      isDaily(level)
        ? ""
        : `<section class="lesson"><h2>${esc(t().lesson)}</h2>${lessonHtml(level)}</section>
           ${aiHtml(level)}
           <section>${endingsHtml(level, ending)}</section>`
    }
    ${hoodHtml()}
    ${isDaily(level) ? "" : `<div class="row"><button class="button" data-do="share">${esc(t().share)}</button>${goOn}</div>`}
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

const pages = { home: homeHtml, notebook: notebookHtml, experiment: experimentHtml, licence: licenceHtml };
const isPlaying = () => (page === "lab" ? !lab.ending : page === "mission" && Boolean(watching || !state.ending));
const nameOf = () => (page === "mission" ? say(state.level.title, lang) : page === "lab" ? say(lab.exercise.title, lang) : { home: "", notebook: t().notebook, experiment: t().experiment, licence: t().licence }[page]);
const contentHtml = () => {
  if (page === "mission") return isPlaying() ? gameHtml() : endHtml();
  return headerHtml() + (page === "lab" ? (lab.ending ? labEndHtml(lab, lightsOff) : labHtml(lab, hintsShown)) : pages[page]());
};

function render() {
  const name = nameOf();
  document.title = name ? `${name} · ${t().title}` : t().title;
  document.body.className = page === "home" || isPlaying() ? "" : "lights-on";
  // Keep the window where the player left it.
  const scrolls = [".inside", ".bench"].map((name) => [name, document.querySelector(name)?.scrollTop ?? 0]);
  app.innerHTML = contentHtml();
  for (const [name, top] of scrolls) document.querySelector(name)?.scrollTo(0, top);
  if (page === "licence") paintLicence();
}

function paintLicence() {
  const canvas = document.querySelector("#licence");
  if (!canvas) return;
  drawLicence(canvas, {
    title: t().licence,
    url: addressOf(lang).replace(/^https?:\/\//, "").replace(/\/$/, ""),
    name: storage.get("name", "") || t().anonymous,
    rank: rank(),
    score: t().points(myStars(), 3 * levels.length),
    office: done().length ? t().office.score(workStars(), 3 * exercises.length) : "",
    you: t().you,
    ai: t().theAi,
    mood: myStars() >= 7 ? "happy" : "idle",
    missions: levels.map((level) => ({ title: say(level.title, lang), you: best()[level.id], ai: average(level) === null ? "" : number(average(level)) })),
  });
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
  const { level, ending } = state;
  if (isDaily(level)) saveDaily(level.number, { stars: ending.stars, trace: trace(state) });
  else saveEnding(level, ending);
  turnOnLights(ending);
}

/** The result page: the room lights up, then the stars come one by one. */
function turnOnLights(ending) {
  lightsOff = true;
  render();
  lightsOff = false;
  window.scrollTo(0, 0);
  document.querySelector("#verdict").focus({ preventScroll: true });
  sounds.lights();
  const start = 1.1;
  for (let i = 0; i < ending.stars; i++) sounds.star(i, start + i * 0.22);
  if (ending.stars === 3) {
    sounds.win(start + 0.7);
    celebrate();
  }
  if (ending.stars === 0) sounds.fail(start);
}

async function open(target) {
  const exercise = exercises.find(({ id }) => id === target);
  if (exercise) await loadOffice();
  lab = exercise ? startLab(exercise) : null;
  const level = target === "daily" ? dailyLevel(today()) : levels.find(({ id }) => id === target);
  page = lab ? "lab" : level ? "mission" : target in pages ? target : "home";
  state = level ? start(level) : null;
  picked = {};
  quip = null;
  hintsShown = 0;
  shownRun = 0;
  seenChoices = new Set();
  watching = null;
  Object.assign(round, { index: 0, word: null });
  render();
  window.scrollTo(0, 0);
  if (target === "office") document.querySelector("#office").scrollIntoView();
}

/** An exercise has ended: keep the result, then light the room. */
function finishLab() {
  const ending = lab.exercise.endings[lab.ending];
  saveWork(lab.exercise, ending);
  turnOnLights(ending);
}

function renderWarmup(mood) {
  document.querySelector("#warmup").outerHTML = warmupHtml();
  document.querySelector("#warmup .button, #warmup .chip").focus({ preventScroll: true });
  document.querySelector(".stage > .mascot").outerHTML = mascot(mood);
}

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
  lang({ value }) {
    storage.set("lang", value);
    useLang(value);
    quip = null;
    Object.assign(round, { index: 0, word: null });
    render();
    document.querySelector(`[data-do=lang][data-value=${value}]`).focus();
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
    renderWarmup(right ? "happy" : "think");
  },
  round() {
    Object.assign(round, { index: round.index + 1, word: null });
    sounds.click();
    renderWarmup("idle");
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
  retry: () => open(lab ? lab.exercise.id : state.level.id),
  set({ id, value }) {
    lab.settings[id] = JSON.parse(value);
    sounds.click();
    render();
    document.querySelector(`[data-do=set][data-id="${id}"]${lab.exercise.id === "inbox" ? "" : `[data-value="${CSS.escape(value)}"]`}`).focus({ preventScroll: true });
  },
  try() {
    tryLab(lab);
    sounds.summarise();
    render();
    document.querySelector("[data-do=try]").focus({ preventScroll: true });
    // On a phone, the results are below the choices.
    if (innerWidth < 832) document.querySelector(".report").scrollIntoView({ behavior: calm.matches ? "auto" : "smooth" });
    else document.querySelector(".report .inside").scrollTo(0, 0);
  },
  ship() {
    shipLab(lab);
    finishLab();
  },
  decide({ id }) {
    decide(lab, id);
    if (lab.reply.right) sounds.star(1, 0);
    else sounds.full();
    render();
    document.querySelector("#reply").focus({ preventScroll: true });
    document.querySelector("#reply").scrollIntoView({ block: "nearest" });
  },
  nextStage() {
    nextStage(lab);
    sounds.click();
    if (lab.ending) return finishLab();
    hintsShown = 0;
    render();
    window.scrollTo(0, 0);
  },
  shareLab(_, button) {
    copy(t().office.shareText(say(lab.exercise.title, lang), lab.exercise.endings[lab.ending].stars, `${addressOf(lang)}#/${lab.exercise.id}`), button);
  },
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
    watching = { run: recordingOf(state.level).runs[shownRun], index: 0, mine: state };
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
    const runs = recordingOf(level)?.runs;
    const ai = runs && { passed: runs.filter(isPassed).length, total: runs.length };
    copy(t().shareText(say(level.title, lang), ending.stars, ai, addressOf(lang)), button);
  },
  shareDaily(_, button) {
    const { number: day } = state.level;
    const ai = dailyGameOf(day);
    copy(t().shareDailyText(day, dailyResult(day), ai, `${addressOf(lang)}#/daily`), button);
  },
  shareAll(_, button) {
    const you = levels.map((level) => square(best()[level.id])).join("");
    const ai = levels.map((level) => (average(level) === null ? "⬜" : square(average(level)))).join("");
    copy(t().shareAllText(rank(), myStars(), 3 * levels.length, you, ai, addressOf(lang)), button);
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

const route = () => open(location.hash.replace(/^#\//, ""));

useLang(lang);
setSound(soundOn);
try {
  await load();
  addEventListener("hashchange", route);
  followPointer();
  route();
} catch (error) {
  console.error(error);
  app.innerHTML = `<p class="error">${esc(t().loadError)}</p>`;
}
