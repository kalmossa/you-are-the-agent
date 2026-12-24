// The workshop on screen: a teacher, five steps, and the agent of the flat.
import { mascot } from "./mascot.js";
import { courseHtml, moodOf } from "./pages.js";
import { rental, workshop, workshopAnswers } from "./progress.js";
import { face as pixelFace } from "./pixels.js";
import { scene } from "./scenes.js";
import { lessonBox, talkHtml } from "./talk.js";
import { say } from "./engine.js";
import { esc, lang, starsHtml, storage, t, text } from "./ui.js";
import { answersTo, atTheDoor, endingOf, form, handsOver, promptOf } from "./workshop.js";
import { startYear, yearHtml } from "./year.js";

const words = () => t().rental;
const stepIds = () => workshop.steps.map(({ id }) => id);
const mark = (right) => `<i class="mark ${right ? "yes" : "no"}" role="img" aria-label="${esc(right ? t().office.right : t().office.wrong)}">${right ? "✓" : "✗"}</i>`;
const nameOf = (name) => (name === "?" ? words().stranger : name);
const face = (name) => pixelFace(name === "?" ? "stranger" : name);

export const startShop = () => ({
  step: "door",
  hints: 0,
  rule: {},
  guests: null,
  sort: { index: 0, reply: null, tried: [], sorted: [], first: 0 },
  settings: { sheet: 0, unknown: false, approve: false, urgent: false },
  report: null,
  weekend: null,
  ending: null, // the name of the ending, once the weekend is over
  year: startYear(),
});

/* What the buttons do */

export const see = (shop) => (shop.guests = atTheDoor(workshop.door, shop.rule));
export const isSafe = (shop) => Boolean(shop.guests?.every(({ right }) => right));

export function sortMessage(shop, choice) {
  const { sort } = shop;
  const message = workshop.sort.messages[sort.index];
  const right = choice === message.want;
  if (right && !sort.tried.length) sort.first++;
  sort.tried.push(choice);
  sort.reply = { right };
  if (right) sort.sorted.push(message);
  return right;
}
export function nextMessage({ sort }) {
  Object.assign(sort, { index: sort.index + 1, reply: null, tried: [] });
  return sort.index === workshop.sort.messages.length;
}

export const tryAgent = (shop) => (shop.report = answersTo(workshop, workshop.tests, workshopAnswers(), lang, shop.settings));

export function startWeekend(shop) {
  shop.weekend = { results: answersTo(workshop, workshop.weekend, workshopAnswers(), lang, shop.settings), index: 0, choices: {} };
  shop.ending = null;
}

/** What the host can do when the agent hands a message over. */
const optionsOf = ({ message }) => message.options ?? [{ id: "self", good: true, text: words().self, then: message.thanks }];
/** Is the phone waiting for the player? */
export const isAsking = ({ results, index, choices }) => handsOver(results[index]) && !choices[results[index].message.id];
export function pick({ weekend }, id) {
  const result = weekend.results[weekend.index];
  weekend.choices[result.message.id] = optionsOf(result).find((option) => option.id === id);
}
export function nextEvent(shop) {
  const { weekend } = shop;
  if (++weekend.index < weekend.results.length) return;
  weekend.index--;
  shop.ending = endingOf(weekend.results, weekend.choices);
}
export const endingDetails = (shop) => workshop.endings[shop.ending];

/** What the picture of the home page shows: more and more things, step after step. */
export const ownedAtHome = () => ["house", "area", "breakdowns", "pans", "towels", "blankets"].slice(0, rental().done.length).concat(rental().year ? ["fan", "cot", "keybox", "sensor", "earplugs", "languages"] : []);

/* The page */

const learntHtml = ({ learnt, real }, next) => `<div class="learnt" id="learnt" tabindex="-1">
    <h3>${esc(words().learnt)}</h3><p>${text(learnt)}</p>
    ${real ? `<h3>${esc(words().inReal)}</h3><p>${text(real)}</p>` : ""}
    ${next ? `<div class="row"><button class="button main" data-do="shopStep" data-id="${next}">${esc(words().next)}</button></div>` : ""}</div>`;

const helpHtml = (shop, hints) => {
  if (!shop.hints) return "";
  return `<div class="companion">${mascot("think")}<div class="says"><p class="bubble">${text(hints[(shop.hints - 1) % hints.length])}</p></div></div>`;
};
const hintButton = (shop) => `<button class="quiet" data-do="shopHint">${esc(shop.hints ? t().anotherHint : t().hint)}</button>`;

const chip = (action, id, value, label, pressed) => `<button class="chip" data-do="${action}" data-id="${id}" data-value="${esc(value)}" aria-pressed="${pressed}">${label}</button>`;

const benches = {
  door(shop) {
    const { rows, hints } = workshop.door;
    const ready = rows.every(({ id }) => shop.rule[id]);
    const safe = isSafe(shop);
    return `<ol class="when">${rows
      .map(({ id, label, options }) => `<li><strong>${text(label)}</strong><div class="chips">${options.map(([value, name]) => chip("shopRule", id, value, text(name), shop.rule[id] === value)).join("")}</div></li>`)
      .join("")}</ol>
      ${safe ? learntHtml(workshop.door, "sort") : `${helpHtml(shop, hints)}<div class="row launch"><button class="button main" data-do="shopSee" ${ready ? "" : "disabled"}>${esc(words().see)}</button>${shop.guests ? hintButton(shop) : ready ? "" : `<p class="hint">${esc(words().choose)}</p>`}</div>`}`;
  },
  sort(shop) {
    const { sort } = shop;
    const { messages, options } = workshop.sort;
    const message = messages[sort.index];
    if (!message) return `<p class="total"><b>${sort.first}/${messages.length}</b> ${esc(words().sortScore)}</p>${learntHtml(workshop.sort, "agent")}`;
    const { reply } = sort;
    return `<div class="mail">${face(message.from)}<div><b>${esc(nameOf(message.from))}</b><p>${text(message.text)}</p></div></div>
      <ul class="answers">${Object.entries(options)
        .map(([id, name]) => `<li><button class="answer ${sort.tried.includes(id) ? (id === message.want ? "right" : "tried") : ""}" data-do="shopSort" data-id="${id}" ${reply?.right || sort.tried.includes(id) ? "disabled" : ""}>${text(name)}</button></li>`)
        .join("")}</ul>
      ${reply ? `<div class="reply" id="reply" tabindex="-1">${mark(reply.right)}<p>${reply.right ? text(message.why) : esc(words().tryAgain)}</p></div>` : ""}
      ${reply?.right ? `<div class="row"><button class="button main" data-do="shopNext">${esc(words().goOn)}</button></div>` : `<p class="hint">${esc(words().left(messages.length - sort.index))}</p>`}`;
  },
  agent(shop) {
    const { knows, sheets, rulesTitle, hints } = workshop.agent;
    const { settings, report } = shop;
    const perfect = report?.every(({ verdict }) => verdict === "right");
    return `<h2>${text(knows)}</h2><div class="chips">${sheets.map(([value, name]) => chip("shopSet", "sheet", value, text(name), settings.sheet === value)).join("")}</div>
      ${settings.sheet ? `<div class="prompt-start">${esc(workshop.sheet[lang])}${settings.sheet === 2 ? `\n<b>${text(workshop.codeLine)}</b>` : ""}</div>` : ""}
      <h2>${text(rulesTitle)}</h2>
      <ul class="lines">${workshop.rules
        .map(({ id, text: line }) => `<li><button data-do="shopSet" data-id="${id}" data-value="${!settings[id]}" aria-pressed="${settings[id]}"><i aria-hidden="true"></i><span>${text(line)}</span></button></li>`)
        .join("")}</ul>
      ${perfect ? learntHtml(workshop.agent) : helpHtml(shop, hints)}
      <div class="row launch"><button class="button ${perfect ? "" : "main"}" data-do="shopTry">${esc(words().tryIt)}</button>
        ${report ? `<button class="button ${perfect ? "main" : ""}" data-do="shopWeekend">${esc(words().launch)}</button>${perfect ? "" : hintButton(shop)}<p class="hint">${esc(perfect ? words().perfect : words().notPerfect)}</p>` : ""}</div>`;
  },
};

const tag = (action) => `<b class="does to-${action}">${esc(words().does[action])}</b>`;
const verdictHtml = ({ message, verdict }) => (verdict === "right" ? "" : `<em>${message.miss ? text(message.miss) : esc(words().verdicts[verdict])}</em>`);

const sides = {
  door(shop) {
    return `<div class="window-head"><h2>${esc(words().doorSide)}</h2></div>
      ${isSafe(shop) ? `<p class="allgood">${esc(words().allRight)}</p>` : shop.guests ? "" : `<p class="empty">${esc(words().doorEmpty)}</p>`}
      <ul class="guests">${workshop.door.guests
        .map((guest, i) => {
          const seen = shop.guests?.[i];
          return `<li class="${seen ? (seen.right ? "good" : "bad") : ""}" style="--i:${i}">${face(guest.name)}<div><b>${esc(guest.name)}</b><p>${text(guest.about)}</p>${seen ? `<p class="seen">${mark(seen.right)}<span>${text(seen.text)}</span></p>` : ""}</div></li>`;
        })
        .join("")}</ul>`;
  },
  sort({ sort }) {
    return `<div class="window-head"><h2>${esc(words().sorted)}</h2></div>
      ${Object.entries(workshop.sort.options)
        .map(([id, name]) => {
          const inside = sort.sorted.filter(({ want }) => want === id);
          return `<section class="pile to-${id}"><h3>${text(name)}</h3>${inside.length ? `<ul>${inside.map((message) => `<li>${text(message.text)}</li>`).join("")}</ul>` : `<p class="empty">${esc(words().nothing)}</p>`}</section>`;
        })
        .join("")}`;
  },
  agent({ report }) {
    if (!report) return `<div class="window-head"><h2>${esc(words().report)}</h2></div><p class="empty">${esc(words().reportEmpty)}</p>`;
    const right = report.filter(({ verdict }) => verdict === "right").length;
    return `<div class="window-head"><h2>${esc(words().report)}</h2></div>
      <p class="total"><b>${right}/${report.length}</b> ${esc(t().office.rightAnswers)}</p>
      <ul class="rows guest-messages">${report
        .map((one) => {
          const { message, answer, verdict } = one;
          return `<li class="${verdict === "right" ? "good" : "bad"}">${mark(verdict === "right")}<div><p class="guest"><b>${esc(nameOf(message.from))}</b> ${text(message.text)}</p>
            <p class="agent">${tag(answer.action)} ${esc(answer.to_guest)}</p>${answer.to_host ? `<p class="note"><b>${esc(words().toYou)}</b> ${esc(answer.to_host)}</p>` : ""}${verdictHtml(one)}</div></li>`;
        })
        .join("")}</ul>
      <p class="source">${esc(words().source(workshopAnswers().model))}</p>`;
  },
};

function weekendHtml({ weekend }) {
  const { results, index, choices } = weekend;
  const asking = isAsking(weekend);
  const now = results[index];
  const said = results.slice(0, index + 1).map((one, i) => {
    const { message, answer, verdict } = one;
    const choice = choices[message.id];
    const settled = i < index || !asking;
    const reply = choice?.then ?? (verdict === "right" && message.want === "reply" ? message.thanks : null);
    const missed = settled && !choice && verdict !== "right";
    return `<li class="moment ${i === index ? "now" : ""}"><p class="at">${text(message.at)}</p>
      <div class="said-by">${face(message.from)}<p class="guest"><b>${esc(nameOf(message.from))}</b> ${text(message.text)}</p></div>
      ${answer.to_guest ? `<p class="agent">${esc(answer.to_guest)}</p>` : ""}
      ${choice ? `<p class="agent you"><b>${esc(words().you)}</b> ${typeof choice.text === "string" ? esc(choice.text) : text(choice.text)}</p>` : ""}
      ${settled && reply ? `<div class="said-by">${face(message.from)}<p class="guest">${text(reply)}</p></div>` : ""}
      ${missed ? `<p class="missed">${message.miss ? text(message.miss) : esc(words().verdicts[verdict])}</p>` : ""}</li>`;
  });
  const last = index === results.length - 1;
  const calls = now.answer.action === "call_host";
  const screen = asking
    ? `<div class="notice ${calls ? "call" : ""}" id="notice" tabindex="-1"><p class="kind">${mascot(calls ? "oops" : "think")}<b>${esc(calls ? words().calls : words().asks)}</b></p>
        <p>${now.answer.to_host ? esc(now.answer.to_host) : text(now.message.note ?? now.message.text)}</p>
        <ul class="answers">${optionsOf(now).map(({ id, text: option }) => `<li><button class="answer" data-do="shopPick" data-id="${id}">${typeof option === "string" ? esc(option) : text(option)}</button></li>`).join("")}</ul></div>`
    : `<p class="quiet-night">${mascot("happy")}<span>${esc(words().quiet)}</span></p><button class="button main" data-do="shopLater">${esc(last ? words().end : words().later)}</button>`;
  return `<main class="shop-page weekend"><section class="window"><div class="inside"><div class="window-head"><h2>${esc(words().chat)}</h2></div><ol class="chat">${said.join("")}</ol></div></section>
    <section class="phone-side"><h1>${text(workshop.weekendTitle)}</h1><p class="hint">${text(workshop.weekendTeach)}</p>
      <div class="phone ${asking && calls ? "ringing" : asking ? "buzz" : ""}" aria-label="${esc(words().phone)}"><p class="clock">${text(now.message.at)}</p>${screen}</div></section></main>`;
}

function endHtml(shop, lightsOff) {
  const ending = endingDetails(shop);
  const good = ending.stars >= 2;
  const buttons = `<button class="button ${good ? "" : "main"}" data-do="shopStep" data-id="agent">${esc(words().again)}</button><button class="button ${good ? "main" : ""}" data-do="shopStep" data-id="year">${esc(words().toYear)}</button>`;
  return `<main class="end"><section class="verdict">
      <div class="curtain ${lightsOff ? "lights" : ""}">${scene("rental", { lit: true, outcome: ending.scene, mood: moodOf[ending.scene] })}</div>
      ${starsHtml(ending.stars, true)}
      <h1 tabindex="-1" id="verdict">${text(ending.title)}</h1><p>${text(ending.text)}</p>
      <div class="after"><h2>${esc(t().after)}</h2>${ending.after.map((message, i) => `<p style="--i:${i}"><b>${esc(nameOf(message.from))}</b><span>${text(message.text)}</span></p>`).join("")}</div>
      <div class="row">${buttons}</div></section>
    ${lessonBox(courseHtml(workshop))}
    <div class="row"><button class="button" data-do="shopShare">${esc(t().share)}</button><button class="button main" data-do="shopStep" data-id="year">${esc(words().toYear)}</button></div></main>`;
}

/* The recipe */

/** The best settings of the game: that is the prompt worth copying. */
export const recipe = () => promptOf(workshop, { sheet: 1, unknown: true, approve: true, urgent: true }, lang);
export const formText = () => JSON.stringify(form, null, 2);

/** The heart of the program, in the two languages people ask for most. */
const programs = {
  js: {
    name: "JavaScript",
    file: "examples/rental.mjs",
    run: "node",
    heart: `const response = await fetch("http://127.0.0.1:11434/api/chat", {
  method: "POST",
  body: JSON.stringify({ model, format: form, stream: false,
    messages: [{ role: "system", content: instructions }, ...conversation] }),
});
const answer = JSON.parse((await response.json()).message.content);

if (answer.action === "reply") send(answer.to_guest);
else askTheHost(answer.to_host);`,
  },
  py: {
    name: "Python",
    file: "examples/rental.py",
    run: "python",
    heart: `body = {"model": model, "format": form, "stream": False,
        "messages": [{"role": "system", "content": instructions}, *conversation]}
request = urllib.request.Request("http://127.0.0.1:11434/api/chat", json.dumps(body).encode())
with urllib.request.urlopen(request) as response:
    answer = json.loads(json.load(response)["message"]["content"])

if answer["action"] == "reply":
    send(answer["to_guest"])
else:
    ask_the_host(answer["to_host"])`,
  },
};

function codeHtml() {
  const chosen = storage.get("program", "js");
  const { file, run, heart } = programs[chosen];
  return `<section id="code"><h2>${esc(words().code)}</h2><p>${esc(words().codeText)}</p>
    <div class="switch" role="group" aria-label="${esc(words().codeIn)}">${Object.entries(programs).map(([id, { name }]) => `<button data-do="shopProgram" data-id="${id}" aria-pressed="${id === chosen}">${name}</button>`).join("")}</div>
    <pre class="hood">${esc(heart)}</pre><p>${esc(words().codeRun)}</p><pre class="hood">${run} ${file}${lang === "fr" ? " fr" : ""}</pre>
    <a class="button" href="https://github.com/kalmossa/you-are-the-agent/blob/main/${file}">${esc(words().codeLink)}</a></section>`;
}

function realHtml() {
  const { real } = workshop;
  const block = (id, title, hint, content) => `<section><h2>${text(title)}</h2><p>${text(hint)}</p><pre class="hood" id="${id}">${esc(content)}</pre><button class="button" data-do="shopCopy" data-id="${id}">${esc(words().copy)}</button></section>`;
  return `<main class="end recipe"><section class="verdict"><h1>${text(real.title)}</h1><p>${text(real.teach)}</p></section>
    <section class="flow"><ol>${real.flow.map((step) => `<li>${text(step)}</li>`).join("")}</ol>
      <ul>${Object.entries(real.branches).map(([id, name]) => `<li class="to-${id}"><code>${id}</code> ${text(name)}</li>`).join("")}</ul></section>
    ${block("prompt", real.prompt, real.promptHint, recipe())}
    ${block("form", real.form, real.formHint, formText())}
    <section><h2>${text(real.tools)}</h2><dl class="words">${real.toolRows.map(([name, about]) => `<dt>${text(name)}</dt><dd>${text(about)}</dd>`).join("")}</dl></section>
    ${codeHtml()}
    <section><h2>${text(real.todo)}</h2><ol class="todo">${real.todoSteps.map((step) => `<li>${text(step)}</li>`).join("")}</ol></section>
    <div class="row"><a class="button main" href="#/">${esc(t().backHome)}</a></div></main>`;
}

const stepsHtml = ({ step }) => `<nav class="shop-steps" aria-label="${esc(words().steps)}"><ol>${workshop.steps
  .map(({ id, name }, i) => `<li><button data-do="shopStep" data-id="${id}" class="${rental().done.includes(id) ? "done" : ""}" ${id === step ? 'aria-current="step"' : ""}><i>${rental().done.includes(id) ? "✓" : i + 1}</i><span>${text(name)}</span></button></li>`)
  .join("")}</ol></nav>`;

export function shopHtml(shop, lightsOff) {
  const top = stepsHtml(shop);
  if (shop.step === "real") return top + realHtml();
  if (shop.step === "year") return top + yearHtml(shop.year);
  if (shop.step === "weekend") return top + (shop.ending ? endHtml(shop, lightsOff) : weekendHtml(shop));
  const step = workshop[shop.step];
  return `${top}<main class="shop-page"><section class="bench"><p class="kicker">${esc(words().step(stepIds().indexOf(shop.step) + 1, workshop.steps.length))}</p><h1>${text(step.title)}</h1>
      ${talkHtml(workshop.from, `${shop.step === "door" && !shop.guests ? `${say(workshop.intro, lang)} ` : ""}${say(step.teach, lang)}`, { mood: shop.report || isSafe(shop) ? "happy" : "idle" })}
      ${benches[shop.step](shop)}</section>
    <section class="window report" aria-live="polite"><div class="inside">${sides[shop.step](shop)}</div></section></main>`;
}
