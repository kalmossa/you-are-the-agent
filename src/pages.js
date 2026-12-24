// Every page except the game itself: the building, the notebook, the experiment and the licence.
import { mascot } from "./mascot.js";
import { average, best, compared, dailyResult, done, exercises, finished, isDone, isFinished, levels, myStars, resultOf, resultInAll, recordingOf, roomOf, seenEndings, streak, today, total, warmup, work, workStars } from "./progress.js";
import { experiment, library, scene } from "./scenes.js";
import { esc, lang, number, starsHtml, storage, t, text } from "./ui.js";

export const moodOf = { good: "happy", waiting: "think", bad: "oops" };
const litRoom = (id, outcome) => scene(id, { lit: true, outcome, mood: moodOf[outcome] });

/* Warm-up */

export const round = { index: 0, word: null };

export function warmupHtml() {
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

/* The building */

function roomHtml(level, i, isNext) {
  const done = isFinished(level);
  return `<li><a class="${isNext ? "next" : ""}" href="#/${level.id}">
    <span class="pane">${done ? litRoom(level.id, roomOf(level)) : scene(level.id)}</span>
    <strong>${i + 1}. ${text(level.title)}</strong>
    <span>${text(level.teaser)}</span>
    <span class="concept">${text(level.concept)}${level.coach ? ` (${esc(t().guided)})` : ""}</span>
    ${
      done
        ? `<span class="score">${starsHtml(best()[level.id])} <small>${esc(t().endingsFound(seenEndings(level).length, level.endings.length))}</small></span>`
        : `<span class="score"><em>${esc(isNext ? t().playNow : t().notPlayed)}</em></span>`
    }
  </a></li>`;
}

function deskHtml(exercise, i, isNext) {
  const result = work()[exercise.id];
  return `<li><a class="${isNext ? "next" : ""}" href="#/${exercise.id}">
    <span class="pane">${result ? litRoom(exercise.id, result.scene) : scene(exercise.id)}</span>
    <strong>${i + 1}. ${text(exercise.title)}</strong>
    <span>${text(exercise.teaser)}</span>
    <span class="concept">${text(exercise.concept)}</span>
    <span class="score">${result ? starsHtml(result.stars) : `<em>${esc(isNext ? t().playNow : t().office.notDone)}</em>`}</span>
  </a></li>`;
}

function officeHtml(missionsLeft) {
  const next = missionsLeft ? null : exercises.find((exercise) => !(work()[exercise.id]?.stars >= 2));
  return `<div class="floor"><div class="landing"><h2 id="office">${esc(t().office.title)}</h2><p>${esc(t().office.intro)}</p></div>
    <ol class="rooms">${exercises.map((exercise, i) => deskHtml(exercise, i, exercise === next)).join("")}</ol></div>`;
}

function shopsHtml() {
  const day = today();
  const result = dailyResult(day);
  const plain = resultInAll("plain");
  const rules = resultInAll("rules");
  return `<ul class="shops">
    <li><a class="shop daily" href="#/daily">
      <span class="pane">${scene("daily", { lit: true, outcome: result ? (result.stars >= 2 ? "good" : "waiting") : null, mood: result ? (result.stars >= 2 ? "happy" : "think") : "idle" })}</span>
      <strong>${esc(t().dailyTitle(day))}</strong>
      <span>${esc(t().dailyTeaser)}</span>
      <span class="score">${result ? `${starsHtml(result.stars)} <small>${esc(t().streak(streak()))}</small>` : `<em>${esc(t().playNow)}</em>`}</span>
    </a></li>
    <li><a class="shop" href="#/notebook">
      <span class="pane">${library(levels.map(isFinished))}</span>
      <strong>${esc(t().notebook)}</strong>
      <span>${esc(t().notebookTeaser)}</span>
      <span class="score"><small>${esc(t().pages(finished().length + done().length, levels.length + exercises.length))}</small></span>
    </a></li>
    <li><a class="shop" href="#/experiment">
      <span class="pane">${experiment(plain.passed / plain.games, rules.passed / rules.games)}</span>
      <strong>${esc(t().experiment)}</strong>
      <span>${esc(t().experimentTeaser)}</span>
      <span class="score"><small>${esc(t().experimentGames(plain.games + rules.games))}</small></span>
    </a></li>
  </ul>`;
}

export function homeHtml() {
  const next = levels.find((level) => !(best()[level.id] >= 2));
  const played = finished();
  const all = played.length === levels.length;
  const nextWork = exercises.find((exercise) => !(work()[exercise.id]?.stars >= 2));
  const main = next ? `<a class="button main" href="#/${next.id}">${esc(played.length ? t().resume : t().start)}</a>` : `<a class="button main" href="#/${nextWork ? nextWork.id : "licence"}">${esc(nextWork ? t().office.go : t().getLicence)}</a>`;
  return `<main class="home">
    <section class="hero">
      <div>
        <h1>${esc(t().title)}</h1>
        <p class="pitch">${esc(t().pitch)}</p>
        <div class="row">${main}<a class="button" href="#/office">${esc(t().office.see)}</a></div>
        <p class="watch"><a href="film.html">${esc(t().film)}</a></p>
      </div>
      <div class="stage">${mascot("idle")}${warmupHtml()}</div>
    </section>
    <section class="city" aria-labelledby="missions">
      <div class="roof" aria-hidden="true"><i class="moon"></i><i class="chimney"></i><i class="antenna"></i>
        <p class="board"><span>${esc(t().you)} <b>${total(played, (level) => best()[level.id])}</b></span><span>${esc(t().theAi)} <b>${number(total(played, average))}</b></span></p>
      </div>
      <div class="building">
        <div class="landing"><h2 id="missions">${esc(t().missions)}</h2>
          <p>${esc(t().roomsLit(played.length, levels.length))} ${all ? `<a href="#/licence">${esc(t().getLicence)}</a>` : ""}</p></div>
        <ol class="rooms">${levels.map((level, i) => roomHtml(level, i, level === next)).join("")}</ol>
        ${officeHtml(Boolean(next))}
        <h2 class="sr-only">${esc(t().groundFloor)}</h2>
        ${shopsHtml()}
      </div>
    </section>
  </main>
  <footer class="street"><p>${esc(t().openSource)} <a href="https://github.com/kalmossa/you-are-the-agent">${esc(t().seeCode)}</a></p></footer>`;
}

/* Notebook */

export const courseHtml = (exercise) => `<h3>${text(exercise.lesson.title)}</h3>
  <p>${text(exercise.lesson.text)}</p>
  <h4>${esc(t().tips)}</h4>
  <ul class="tips">${exercise.lesson.tips.map((tip) => `<li>${text(tip)}</li>`).join("")}</ul>
  <h4>${esc(t().office.words)}</h4>
  <dl class="words">${exercise.words.map(([word, meaning]) => `<dt>${text(word)}</dt><dd>${text(meaning)}</dd>`).join("")}</dl>`;

export const lessonHtml = (level) => `<h3>${text(level.lesson.title)}</h3>
  <p>${text(level.lesson.text)}</p>
  <h4>${esc(t().tips)}</h4>
  <ul class="tips">${level.lesson.tips.map((tip) => `<li>${text(tip)}</li>`).join("")}</ul>
  <h4>${esc(t().rule)}</h4>
  <p class="rule">${text(level.lesson.rule)}</p>`;

/** Every ending of a mission: the ones already met, then a question mark for each of the others. */
export function endingsHtml(level, current) {
  const seen = seenEndings(level);
  return `<h3 class="endings-title">${esc(t().endingsFound(seen.length, level.endings.length))}</h3>
    <ul class="endings">${seen
      .map((i) => level.endings[i])
      .map((ending) => `<li class="${ending === current ? "current" : ""}">${litRoom(level.id, ending.scene)}<strong>${text(ending.title)}</strong>${starsHtml(ending.stars)}</li>`)
      .join("")}</ul>
    <p class="missing" role="img" aria-label="${esc(t().endingsMissing(level.endings.length - seen.length))}">${"<i>?</i>".repeat(level.endings.length - seen.length)}</p>`;
}

export const notebookHtml = () => `<main class="end notebook">
    <section class="verdict">
      <h1>${esc(t().notebook)}</h1>
      <p>${esc(t().notebookIntro)}</p>
      ${finished().length ? `<div class="row"><button class="button main" data-do="rules">${esc(t().copyRules)}</button></div><p class="hint">${esc(t().rulesHint)}</p>` : ""}
    </section>
    ${levels
      .map(
        (level, i) => `<section class="page ${isFinished(level) ? "" : "locked"}"><h2>${i + 1}. ${text(level.concept)}</h2>
          ${isFinished(level) ? lessonHtml(level) : `<p>${esc(t().locked)} <a href="#/${level.id}">${esc(t().playIt)}</a></p>`}
          ${endingsHtml(level)}</section>`,
      )
      .join("")}
    <section class="page"><h2>${esc(t().office.title)}</h2><p>${esc(t().office.notebook)}</p></section>
    ${exercises
      .map(
        (exercise, i) => `<section class="page ${isDone(exercise) ? "" : "locked"}"><h2>${i + 1}. ${text(exercise.concept)}</h2>
          ${isDone(exercise) ? courseHtml(exercise) : `<p>${esc(t().office.locked)} <a href="#/${exercise.id}">${esc(t().office.doIt)}</a></p>`}</section>`,
      )
      .join("")}
  </main>`;

/* Experiment */

export function experimentHtml() {
  const plain = resultInAll("plain");
  const rules = resultInAll("rules");
  const bar = (result, kind, key = "passed") => `<div class="bar ${kind}"><span><i style="--part:${result[key] / result.games}"></i></span><b>${result[key]}/${result.games}</b></div>`;
  const columns = `<p class="columns" aria-hidden="true"><span>${esc(t().without)}</span><span>${esc(t().withRules)}</span></p>`;
  const row = (name, left, right, key) => `<li><strong>${name}</strong>${bar(left, "plain", key)}${bar(right, "rules", key)}</li>`;
  return `<main class="end experiment">
    <section class="verdict">
      <h1>${esc(t().experimentQuestion)}</h1>
      <p>${esc(t().experimentIntro(recordingOf(compared()[0]).model))}</p>
      ${columns}
      <ul class="bars">${["passed", "accidents", "outOfSteps"].map((key) => row(esc(t().results[key]), plain, rules, key)).join("")}</ul>
    </section>
    <section>
      <h2>${esc(t().whatItMeans)}</h2>
      ${t().experimentLessons.map((lesson) => `<p>${esc(lesson)}</p>`).join("")}
    </section>
    <section>
      <h2>${esc(t().byMission)}</h2>
      ${columns}
      <ul class="bars">${compared().map((level) => row(text(level.title), resultOf("plain", level), resultOf("rules", level))).join("")}</ul>
      <h3>${esc(t().redoIt)}</h3>
      <pre class="hood">npm run record -- --rules</pre>
    </section>
  </main>`;
}

/* Licence */

export const rank = () => t().ranks.findLast(([from]) => myStars() >= from)[1];

export function licenceHtml() {
  const left = levels.filter((level) => !isFinished(level));
  const body = left.length
    ? `<p>${esc(t().licenceLater)}</p><div class="row"><a class="button main" href="#/${left[0].id}">${esc(t().resume)}</a></div>`
    : `<p>${esc(t().licenceIntro)}</p>
      <label class="name">${esc(t().yourName)} <input id="name" maxlength="30" autocomplete="off" value="${esc(storage.get("name", ""))}" /></label>
      <canvas id="licence" width="1200" height="630" role="img" aria-label="${esc(`${t().licence}. ${rank()}. ${t().points(myStars(), 3 * levels.length)}`)}"></canvas>
      <div class="row">
        <button class="button main" data-do="download">${esc(t().download)}</button>
        <button class="button" data-do="shareAll">${esc(t().share)}</button>
      </div>`;
  return `<main class="end licence"><section class="verdict"><h1>${esc(t().licence)}</h1>${body}</section></main>`;
}
