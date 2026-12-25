// The year on screen: get the flat ready, press play, and watch the guests come and go.
import { height, paintFlat, spotOf, spots, width } from "./flat.js";
import { coin, face, hearts, icon, pixelStars } from "./pixels.js";
import { season, seasonAnswers } from "./progress.js";
import { averageOf, canPick, effortOf, endingOf, isNight, isTrouble, lessonsOf, optionsOf, plan, promptParts, resultOf, rings, timeOf, totalOf } from "./season.js";
import { lessonBox, talkHtml } from "./talk.js";
import { esc, lang, number, starsHtml, t, text } from "./ui.js";

const words = () => t().year;
const partOf = (year) => season.seasons[year.part];
const improvement = (id) => season.improvements.find((one) => one.id === id);
const nameOf = (guest) => (guest === "?" ? t().rental.stranger : guest);
const faceName = (guest) => (guest === "?" ? "stranger" : guest);

/** phase: "prepare", then "run", then "review", for each season. */
export const startYear = () => ({ part: 0, phase: "prepare", owned: [], picked: [], years: [], ending: null });
export const isRunning = (year) => year?.phase === "run" && !year.ending;

/* What the buttons do */

export const eveningsLeft = ({ picked }) => season.evenings - picked.length;
export function pickItem(year, id) {
  if (year.owned.includes(id)) return;
  if (year.picked.includes(id)) year.picked = year.picked.filter((one) => one !== id);
  else if (eveningsLeft(year)) year.picked.push(id);
}

export function startSeason(year) {
  year.owned.push(...year.picked);
  year.picked = [];
  Object.assign(year, {
    phase: "run",
    results: plan(partOf(year), year.owned, seasonAnswers(), lang),
    index: 0,
    clock: 7, // hours since the first day of the season
    speed: 1,
    energy: season.energy,
    choices: {},
    log: [],
    asking: null, // the phone is ringing
    trouble: null, // something went wrong, and nobody called
    hold: 0, // the clock waits a little, to let the player read
    x: spots.out,
  });
}

const over = () => season.days * 24;

/** Moves the clock, but never past what happens next. Returns "ring", "trouble", "fine", "end" or null. */
export function advance(year, hours) {
  if (year.asking || year.trouble) return null;
  const next = year.results[year.index];
  const limit = next ? timeOf(next.event) : over();
  year.clock = Math.min(year.clock + hours, limit);
  if (year.clock < limit) return null;
  if (!next) return "end";
  year.index++;
  year.log.push(next);
  if (rings(next)) {
    year.asking = next;
    year.tired = year.energy <= 0;
    return "ring";
  }
  if (isTrouble(next)) {
    year.trouble = next;
    return "trouble";
  }
  return "fine";
}

/** Straight to the next time the player is needed. */
export function skip(year) {
  let news = null;
  while (news === null || news === "fine") news = advance(year, Infinity);
  year.hold = 0;
  return news;
}

export const answersFor = (year) => optionsOf(year.asking, season);
export function answer(year, id) {
  const { asking } = year;
  year.choices[asking.event.id] = answersFor(year).find((option) => option.id === id);
  year.energy = Math.max(0, year.energy - effortOf(asking));
  year.asking = null;
}
export const goOn = (year) => (year.trouble = null);

export function endSeason(year) {
  year.years.push(resultOf(season, partOf(year), year.results, year.choices));
  year.phase = "review";
}
export function nextSeason(year) {
  if (++year.part === season.seasons.length) {
    year.part--;
    year.ending = endingOf(year.years);
  } else year.phase = "prepare";
}
export const yearEnding = (year) => season.endings[year.ending];

/* The picture */

const dayOf = (year) => Math.min(season.days, Math.floor(year.clock / 24) + 1);
const hourOf = (year) => (year.clock >= over() ? 20 : year.clock % 24);

/** Who is in the flat, and where they are heading. */
function guestOf(year) {
  const { clock } = year;
  const stay = partOf(year).stays.find(({ visitor, from, to, arrives = 16 }) => !visitor && clock >= (from - 1) * 24 + arrives && clock < (to - 1) * 24 + 11);
  if (!stay) return null;
  const now = year.asking ?? year.trouble;
  const outside = now?.event.id === "battery";
  const leaving = clock > (stay.to - 1) * 24 + 10;
  const upset = Boolean(now) && now.event.guest === stay.guest;
  return { name: stay.guest, to: outside ? spots.door : leaving ? spots.out : spotOf(hourOf(year)), upset };
}

/** Moves the guest a little closer to where they are going, then paints. */
export function paintYear(year, canvas, time, passed) {
  const guest = guestOf(year);
  const last = year.log.at(-1);
  if (guest?.name !== year.inside) Object.assign(year, { inside: guest?.name, x: spots.out });
  const gap = guest ? guest.to - year.x : 0;
  const stride = (passed / 1000) * 70 * Math.max(1, year.speed);
  year.x += Math.sign(gap) * Math.min(Math.abs(gap), stride);
  const there = Math.abs(gap) <= stride;
  const showsNews = year.hold > 0 && last?.event.guest === guest?.name;
  paintFlat(canvas.getContext("2d"), {
    season: partOf(year).id,
    hour: hourOf(year),
    owned: year.owned,
    guest: guest?.name ?? null,
    x: year.x,
    walking: !there,
    asleep: Boolean(guest) && there && guest.to === spots.bed && !guest.upset,
    agent: year.asking || year.trouble ? "alert" : year.hold > 0 && last?.answer ? "busy" : "idle",
    mood: guest?.upset ? "worried" : showsNews ? "happy" : null,
    time,
  });
}

/** Without any movement: for the pages where nothing happens. */
export function paintStill(canvas, year) {
  const still = year.ending ? { season: "winter", hour: 18.6, guest: year.years.length && yearEnding(year).stars === 0 ? null : "Yasmine", mood: "happy" } : { season: partOf(year).id, hour: 10 };
  paintFlat(canvas.getContext("2d"), { ...still, owned: [...year.owned, ...year.picked], x: spots.table, time: 4200 });
}

// One day lasts three seconds, or one when nobody is there.
const dayLength = 3000;
/** One step of the simulation. Returns the news, if there is any. */
export function tick(year, passed) {
  if (!year.speed || year.asking || year.trouble) return null;
  if (year.hold > 0) {
    year.hold -= passed * year.speed;
    return null;
  }
  const pace = guestOf(year) ? 1 : 3;
  const news = advance(year, (passed / dayLength) * 24 * year.speed * pace);
  if (news === "fine") year.hold = 2600;
  return news;
}

/* The page */

const clockText = (year) => words().clock(text(partOf(year).name), dayOf(year), Math.floor(hourOf(year)));
const canvasHtml = () => `<canvas id="flat" width="${width}" height="${height}" role="img" aria-label="${esc(words().picture)}"></canvas>`;

/** The part of the page that changes all the time is updated by hand, without drawing the page again. */
export function refresh(year) {
  const clock = document.querySelector("#clock");
  if (!clock) return;
  clock.textContent = clockText(year);
  document.querySelector(".needle").style.left = `${(100 * year.clock) / over()}%`;
}

const monthHtml = (year) => {
  const { stays } = partOf(year);
  const place = (from, to) => `left:${(100 * from) / season.days}%;width:${(100 * (to - from)) / season.days}%`;
  const news = (year.log ?? []).map((result) => `<i class="news ${kindOf(result)}" style="left:${(100 * timeOf(result.event)) / over()}%"></i>`).join("");
  return `<div class="month" aria-hidden="true">${stays.filter(({ visitor }) => !visitor).map(({ guest, from, to }) => `<span class="stay" style="${place(from - 0.4, to - 0.5)}">${face(guest)}<b>${esc(guest)}</b></span>`).join("")}${news}<i class="needle" style="left:${(100 * year.clock) / over()}%"></i></div>`;
};

const kindOf = (result) => (isTrouble(result) ? "bad" : rings(result) ? "ring" : "fine");

const messageHtml = (result) => {
  const { event, answer: reply } = result;
  const meaning = event.meaning ? `<small>${text(event.meaning)}</small>` : "";
  return `<p class="guest"><b>${esc(nameOf(event.guest))}</b> ${text(event.text)}${meaning}</p>${reply?.to_guest ? `<p class="agent"><b>${esc(words().agent)}</b> ${esc(reply.to_guest)}</p>` : ""}`;
};
const missOf = ({ event, verdict }) => (verdict === "foreign" ? words().foreign(event.guest) : text(event.miss));

const logHtml = (year) => {
  if (!year.log.length) return `<p class="empty">${esc(words().logEmpty)}</p>`;
  return `<ol class="log">${year.log
    .map((result, i) => {
      const { event, verdict } = result;
      const choice = year.choices[event.id];
      const waiting = result === year.asking;
      return `<li class="${kindOf(result)} ${i === year.log.length - 1 ? "now" : ""}"><p class="at">${esc(words().at(event.day, Math.floor(event.hour)))} ${verdict === "avoided" ? icon(event.item) : ""}</p>
        ${verdict === "avoided" ? `<p>${text(event.fixed)}</p>` : messageHtml(result)}
        ${choice ? `<p class="agent you"><b>${esc(t().rental.you)}</b> ${text(choice.text)}</p><p class="guest">${text(choice.then ?? event.thanks)}</p>` : ""}
        ${verdict === "answered" && event.thanks ? `<p class="guest">${text(event.thanks)}</p>` : ""}
        ${isTrouble(result) ? `<p class="missed">${missOf(result)}</p>` : ""}
        ${waiting ? `<p class="hint">${esc(words().waiting)}</p>` : ""}</li>`;
    })
    .reverse()
    .join("")}</ol>`;
};

const speedButton = (year, speed, label, name) => `<button data-do="yearSpeed" data-id="${speed}" aria-pressed="${year.speed === speed}" aria-label="${esc(name)}">${label}</button>`;

function controlsHtml(year) {
  const last = year.log.at(-1);
  return `<div class="controls"><div class="speeds" role="group" aria-label="${esc(words().speed)}">${speedButton(year, 0, "❚❚", words().pause)}${speedButton(year, 1, "×1", words().normal)}${speedButton(year, 3, "×3", words().fast)}</div>
      <button class="button main" data-do="yearSkip">${esc(words().skip)}</button></div>
    ${last && !rings(last) && !isTrouble(last) ? latelyHtml(last) : `<p class="hint">${text(season.goal)}</p>`}`;
}

/** What has just happened, without anybody calling the host. */
const latelyHtml = ({ event, verdict }) => `<div class="lately">${face(faceName(event.guest), "happy")}<div><p>${text(verdict === "avoided" ? event.fixed : (event.thanks ?? event.text))}</p>
    <p class="hint">${esc(verdict === "avoided" ? words().avoided : words().answered)}</p></div>${verdict === "avoided" ? icon(event.item) : ""}</div>`;

function callHtml(year) {
  const { event, answer: reply, verdict } = year.asking;
  const night = isNight(event);
  const why = verdict === "bothered" ? words().bothered : year.tired ? words().tired : night ? words().night : "";
  const buttons = `<ul class="answers">${answersFor(year)
    .map((option) => `<li><button class="answer" data-do="yearAnswer" data-id="${option.id}" ${canPick(option, year.tired) ? "" : "disabled"}>${text(option.text)}</button></li>`)
    .join("")}</ul>`;
  const said = typeof event.text === "string" ? `${event.text} (${words().means} ${event.meaning[lang]})` : event.text[lang];
  return talkHtml(faceName(event.guest), said, {
    mood: "worried",
    label: nameOf(event.guest),
    id: "notice",
    more: `<p class="note"><b>${esc(reply.action === "call_host" ? t().rental.calls : t().rental.asks)}</b> ${esc(reply.to_host || reply.to_guest)}</p>${why ? `<p class="why">${esc(why)}</p>` : ""}${buttons}`,
  });
}

const troubleHtml = (year) => {
  const { event, answer: reply } = year.trouble;
  return talkHtml(faceName(event.guest), event.text[lang] ?? event.text, {
    mood: "worried",
    label: nameOf(event.guest),
    id: "notice",
    more: `<p class="note"><b>${esc(words().agent)}</b> ${esc(reply.to_guest)}</p><p class="missed">${missOf(year.trouble)}</p><div class="row"><button class="button main" data-do="yearGoOn">${esc(t().rental.goOn)}</button></div>`,
  });
};

const hudHtml = (year) => `<div class="hud"><span id="clock">${esc(clockText(year))}</span><span title="${esc(words().energy)}">${hearts(year.energy, season.energy)}<span class="sr-only">${esc(words().energyLeft(year.energy))}</span></span></div>`;

const runHtml = (year) => `<main class="shop-page year"><section class="frame">
    <div class="screen">${canvasHtml()}${hudHtml(year)}</div>
    ${monthHtml(year)}
    <div class="panel">${year.asking ? callHtml(year) : year.trouble ? troubleHtml(year) : controlsHtml(year)}</div>
  </section>
  <section class="window journal"><div class="inside"><div class="window-head"><h2>${esc(words().journal)}</h2></div><div aria-live="polite">${logHtml(year)}</div><p class="source">${esc(t().rental.source(seasonAnswers().model))}</p></div></section></main>`;

function prepareHtml(year) {
  const part = partOf(year);
  const left = eveningsLeft(year);
  const card = ({ id, name, about }) => {
    const owned = year.owned.includes(id);
    const picked = year.picked.includes(id);
    return `<li><button class="stuff" data-do="yearPick" data-id="${id}" aria-pressed="${picked || owned}" ${owned || (!picked && !left) ? "disabled" : ""}>${icon(id)}<span><b>${text(name)}</b><small>${owned ? esc(words().ready) : text(about)}</small></span></button></li>`;
  };
  const written = year.picked.filter((id) => promptParts.includes(id));
  return `<main class="shop-page year prepare"><section class="bench">
      <h1>${text(part.name)}</h1>
      ${talkHtml("Yasmine", `${year.part ? "" : `${season.teach[lang]} `}${season.advice[part.id][lang]}`)}
      <h2>${esc(words().bookings)}</h2>
      <ul class="bookings">${part.stays.filter(({ visitor }) => !visitor).map(({ guest, from, to, note }) => `<li>${face(guest)}<div><b>${esc(guest)}</b> <small>${esc(words().dates(from, to))}</small><p>${text(note)}</p></div></li>`).join("")}</ul>
    </section>
    <section class="frame"><div class="screen">${canvasHtml()}</div>
      <div class="panel"><div class="evenings"><div><h2>${esc(words().get)}</h2><p class="hint">${esc(words().evenings(left))}</p></div><button class="button main" data-do="yearStart" ${left ? "disabled" : ""}>${esc(words().start(text(part.name).toLowerCase()))}</button></div>
        <ul class="stuffs">${season.improvements.map(card).join("")}</ul>
        ${written.length ? `<div class="written"><h3>${esc(words().written)}</h3>${written.map((id) => `<p>${esc(season.pages[id][lang])}</p>`).join("")}</div>` : ""}</div></section></main>`;
}

const statsHtml = (years) => {
  const nights = totalOf(years, "nights");
  return `<ul class="stats"><li><b>${number(averageOf(years))} ${pixelStars(Math.round(averageOf(years)))}</b>${esc(words().rating)}</li>
    <li><b>${totalOf(years, "rings")}</b>${esc(words().rings(totalOf(years, "rings"), nights))}</li>
    <li><b>${totalOf(years, "avoided")}</b>${esc(words().without(totalOf(years, "avoided")))}</li>
    <li><b>${number(totalOf(years, "money"))} € ${coin()}</b>${esc(words().earned)}</li></ul>`;
};

function reviewHtml(year) {
  const part = partOf(year);
  const result = year.years.at(-1);
  const missing = lessonsOf(year.results).filter((id) => !year.owned.includes(id));
  const last = year.part === season.seasons.length - 1;
  const comment = (stars, i) => season.reviews[stars][i % season.reviews[stars].length];
  return `<main class="end year-review"><section class="verdict"><h1 tabindex="-1" id="verdict">${esc(words().endOf(text(part.name).toLowerCase()))}</h1>${statsHtml([result])}</section>
    <section><h2>${esc(words().reviews)}</h2><ul class="bookings">${result.stays.map(({ guest, stars }, i) => `<li>${face(guest, stars >= 4 ? "happy" : "worried")}<div><b>${esc(guest)}</b>${pixelStars(stars)}<span class="sr-only">${stars}/5</span><p>${text(comment(stars, i))}</p></div></li>`).join("")}</ul></section>
    <section class="recap">${talkHtml("Yasmine", season.recap[missing.length ? "some" : "nothing"][lang], {
      mood: missing.length ? "think" : "happy",
      more: missing.length ? `<ul class="stuffs">${missing.map((id) => `<li class="stuff">${icon(id)}<span><b>${text(improvement(id).name)}</b><small>${text(improvement(id).about)}</small></span></li>`).join("")}</ul>` : "",
    })}
    <div class="row"><button class="button main" data-do="yearNext">${esc(last ? words().finish : words().prepare(text(season.seasons[year.part + 1].name).toLowerCase()))}</button></div></section></main>`;
}

function endHtml(year) {
  const ending = yearEnding(year);
  const good = ending.stars >= 2;
  return `<main class="end year-end"><section class="verdict"><div class="frame"><div class="screen">${canvasHtml()}</div></div>
      ${starsHtml(ending.stars, true)}
      <h1 tabindex="-1" id="verdict">${text(ending.title)}</h1><p>${text(ending.text)}</p>${statsHtml(year.years)}
      <div class="row"><button class="button ${good ? "" : "main"}" data-do="yearAgain">${esc(words().again)}</button><button class="button ${good ? "main" : ""}" data-do="shopStep" data-id="real">${esc(t().rental.toReal)}</button><button class="button" data-do="yearShare">${esc(t().share)}</button></div></section>
    ${lessonBox(`<h3>${text(season.lesson.title)}</h3><p>${text(season.lesson.text)}</p><h4>${esc(t().tips)}</h4><ul class="tips">${season.lesson.tips.map((tip) => `<li>${text(tip)}</li>`).join("")}</ul>`)}</main>`;
}

export function yearHtml(year) {
  if (year.ending) return endHtml(year);
  return { prepare: prepareHtml, run: runHtml, review: reviewHtml }[year.phase](year);
}
