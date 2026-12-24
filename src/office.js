// The office: six exercises about the work of an AI engineer. Choices on one side, what they give on the other.
import { endingOf, lookUp, month, patience, sortMail, target, useTool, week } from "./exercises.js";
import { mascot } from "./mascot.js";
import { courseHtml, moodOf } from "./pages.js";
import { exercises, officeAnswers } from "./progress.js";
import { portrait, scene } from "./scenes.js";
import { esc, lang, number, starsHtml, t, text } from "./ui.js";

const euros = (value) => `${lang === "fr" ? "" : "€"}${Math.round(value).toLocaleString(lang)}${lang === "fr" ? " €" : ""}`;
const mark = (right) => `<i class="mark ${right ? "yes" : "no"}" role="img" aria-label="${esc(right ? t().office.right : t().office.wrong)}">${right ? "✓" : "✗"}</i>`;

/* What each exercise starts with, how it is tried, and how it goes in real life */

const kinds = {
  inbox: {
    settings: () => ({}),
    run: (lab, where) => sortMail(lab.exercise, officeAnswers().inbox, lang, lab.settings, where),
  },
  handbook: {
    settings: () => ({ fresh: false, small: false, titles: false, imagine: false, keep: 1 }),
    run: (lab, where) => lookUp(lab.exercise, officeAnswers().handbook, lang, lab.settings, where === "tests" ? "questions" : where),
  },
  toolcard: {
    settings: () => ({}),
    run: (lab, where) => useTool(lab.exercise, officeAnswers().toolcard, lang, lab.settings, where),
  },
  keys: {
    settings: (exercise) => Object.fromEntries(exercise.actions.map(({ id }) => [id, "alone"])),
    run: (lab, where) => week(lab.exercise, lab.settings, where === "tests"),
  },
  bill: {
    settings: () => ({ model: "large", history: "all", cache: false, short: false, cap: false }),
    run: (lab, where) => month(lab.settings, where !== "tests"),
  },
  alarm: { settings: () => ({}) },
};

export function startLab(exercise) {
  const lab = { exercise, settings: kinds[exercise.id].settings(exercise), report: null, before: null, tested: false, result: null, ending: null };
  if (exercise.id === "alarm") Object.assign(lab, { stage: 0, wrong: 0, customers: exercise.customers, first: null, last: null, tried: [], reply: null });
  return lab;
}

/** Tries the current choices on the examples. */
export function tryLab(lab) {
  lab.before = lab.report;
  lab.report = kinds[lab.exercise.id].run(lab, "tests");
  lab.tested = true;
}

/** Puts the current choices to work, on cases nobody had seen. */
export function shipLab(lab) {
  lab.result = kinds[lab.exercise.id].run(lab, "production");
  lab.ending = endingOf[lab.exercise.id](lab.result, lab);
}

/** The alarm goes one decision at a time. */
export function decide(lab, id) {
  const stage = lab.exercise.stages[lab.stage];
  const isLine = stage.id === "line";
  const option = isLine ? { right: Number(id) === lab.exercise.culprit, cost: lab.first === "stop" ? 0 : 5, reply: lab.exercise.lineNotes[id] } : stage.options.find((one) => one.id === id);
  if (stage.id === "first") lab.first = id;
  if (stage.id === "next") lab.last = id;
  if (!option.right) {
    lab.wrong++;
    lab.customers += option.cost;
  }
  lab.tried.push(id);
  lab.reply = { right: Boolean(option.right), text: option.reply };
  // The first and the last decisions can't be taken back. For the others, keep looking.
  if (option.right || stage.id === "first" || stage.id === "next") lab.answered = true;
}
export function nextStage(lab) {
  Object.assign(lab, { stage: lab.stage + 1, answered: false, reply: null, tried: [] });
  if (lab.stage < lab.exercise.stages.length) return;
  lab.ending = endingOf.alarm(lab);
}

/* The choices */

const optionHtml = (id, value, label, pressed) => `<button class="chip" data-do="set" data-id="${id}" data-value="${esc(JSON.stringify(value))}" aria-pressed="${pressed}">${label}</button>`;
const choiceHtml = ({ settings }, { id, label, options }) => `<li class="action"><strong>${text(label)}</strong>
  <div class="chips">${options.map(([value, name]) => optionHtml(id, value, text(name), settings[id] === value)).join("")}</div></li>`;

const controls = {
  inbox: ({ exercise, settings }) => `<div class="prompt-start">${text(exercise.base)}</div>
    <ul class="lines">${exercise.lines
      .map(({ id, text: line }) => `<li><button data-do="set" data-id="${id}" data-value="${!settings[id]}" aria-pressed="${Boolean(settings[id])}"><i aria-hidden="true"></i><span>${text(line)}</span></button></li>`)
      .join("")}</ul>`,
  handbook: (lab) => `<ul>${lab.exercise.controls.map((control) => choiceHtml(lab, control)).join("")}</ul>`,
  bill: (lab) => `<ul>${lab.exercise.controls.map((control) => choiceHtml(lab, control)).join("")}</ul>`,
  toolcard: ({ exercise, settings }) => `<ul class="card">${exercise.fields
    .map(
      (field) => `<li class="action"><strong>${text(field.label)}</strong>
        <div class="chips">${[false, true].map((on) => optionHtml(field.id, on, field.code ? `<code>${text(field.precise && on ? field.precise : field.vague)}</code>` : text(on ? field.precise : field.vague), Boolean(settings[field.id]) === on)).join("")}</div></li>`,
    )
    .join("")}</ul>`,
  keys: ({ exercise, settings }) => `<ul class="keys">${exercise.actions
    .map(
      (action) => `<li><div><strong>${text(action.about)}</strong> <small>${esc(t().office.perWeek(action.week))}</small><br><span>${esc(t().office.worst)} ${text(action.worst)}.</span></div>
        <div class="chips">${Object.entries(exercise.modes)
          .map(([mode, name]) => optionHtml(action.id, mode, text(name), settings[action.id] === mode))
          .join("")}</div></li>`,
    )
    .join("")}</ul>`,
};

/* What the choices give */

/** The score, and what has changed since the last try: that is the whole point of having tests. */
function scoreHtml(report, before) {
  const right = report.filter((one) => one.right).length;
  const fixed = before ? report.filter((one, i) => one.right && !before[i].right).length : 0;
  const broken = before ? report.filter((one, i) => !one.right && before[i].right).length : 0;
  return `<p class="total"><b>${right}/${report.length}</b> ${esc(t().office.rightAnswers)}
    ${before ? `<span class="change">${fixed || broken ? `<i class="up">${esc(t().office.fixed(fixed))}</i> <i class="down">${esc(t().office.broken(broken))}</i>` : esc(t().office.same)}</span>` : ""}</p>`;
}
const rowsHtml = (rows) => `<ul class="rows">${rows.join("")}</ul>`;
const rowHtml = (one, before, inside) => `<li class="${one.right ? "good" : "bad"} ${before && before.right !== one.right ? "changed" : ""}">${mark(one.right)}<div>${inside}</div></li>`;

const highlight = (piece, answer) => {
  const html = esc(piece);
  return html.replace(esc(answer), (found) => `<mark>${found}</mark>`);
};

const reports = {
  inbox: ({ exercise }, report, before) =>
    scoreHtml(report, before) +
    rowsHtml(
      report.map((one, i) =>
        rowHtml(
          one,
          before?.[i],
          `<p>${text(one.text)}</p><p class="said">${one.read ? `<b>${text(exercise.labels[one.read])}</b>` : `<q>${esc(one.said.slice(0, 74))}…</q> <em>${esc(t().office.unreadable)}.</em>`}
            ${one.right ? "" : `<em>${esc(t().office.expected)} ${text(exercise.labels[one.label])}</em>`}</p>`,
        ),
      ),
    ),
  handbook: (lab, report, before) => {
    const reads = Math.round(report.reduce((sum, one) => sum + one.tokens, 0) / report.length);
    return `${scoreHtml(report, before)}<p class="reads">${esc(t().office.reads(reads))}</p>${rowsHtml(
      report.map((one, i) => {
        const shown = one.found[one.state === "found" ? one.good : 0];
        return rowHtml(
          one,
          before?.[i],
          `<p>${text(one.text)}</p>${
            shown
              ? `<p class="piece ${shown.expired ? "expired" : ""}"><b>${esc(shown.title)}, ${shown.year}</b> ${highlight(shown.text, one.state === "found" ? one.answer[lang] : "\0")}</p>`
              : ""
          }${one.right ? "" : `<p class="said"><em>${esc(one.state === "old" ? t().office.old : shown ? t().office.missed : t().office.nothing)}</em></p>`}`,
        );
      }),
    )}`;
  },
  toolcard: ({ exercise, settings }, report, before) => {
    const name = settings.name ? "book_repair" : "do_it";
    const call = ({ shop, day }) => `<code>${esc(`${name}({ shop: ${JSON.stringify(shop)}, day: ${JSON.stringify(day)} })`)}</code>`;
    return (
      scoreHtml(report, before) +
      rowsHtml(
        report.map((one, i) =>
          rowHtml(
            one,
            before?.[i],
            `<p>${text(one.text)}</p><p class="said">${one.call ? call(one.call) : `<q>${esc(one.say.slice(0, 110))}${one.say.length > 110 ? "…" : ""}</q>`}
              ${one.right ? "" : `<em>${one.want ? `${esc(t().office.expected)} ${esc(`${one.want.shop}, ${one.want.day}`)}` : esc(t().office.shouldAsk)}</em>`}</p>`,
          ),
        ),
      )
    );
  },
  keys: ({ exercise }, report) => {
    const calm = !report.events.length;
    return `<ul class="figures">
      <li><b>${report.alone}</b> ${esc(t().office.doneAlone)}</li>
      <li class="${report.tired ? "over" : ""}"><b>${report.questions}</b> ${esc(t().office.questions)}</li>
      <li><b>${report.byHand}</b> ${esc(t().office.byHand)}</li></ul>
      ${report.tired ? `<p class="warning">${esc(t().office.tired(patience))}</p>` : ""}
      ${
        calm
          ? `<p>${esc(t().office.calmWeek)}</p>`
          : `<ol class="events">${report.events
              .map((event) => `<li class="${event.slipped ? "bad" : "good"}"><strong>${text(exercise.days[event.day])}</strong>${mark(!event.slipped)}<div><p>${text(event.text)}</p><p>${event.blind ? `${esc(t().office.blind)} ` : ""}<b>${text(event.outcome)}</b></p></div></li>`)
              .join("")}</ol>`
      }`;
  },
  bill: (lab, report, before) => {
    const meter = (name, value, shown, limit, top, ok, limitText) => `<li class="${ok ? "good" : "bad"}"><strong>${esc(name)}</strong><b>${esc(shown)}</b>
      <span class="meter"><i style="--part:${Math.min(1, value / top)}"></i><u style="left:${(100 * limit) / top}%"></u></span><small>${esc(limitText)}</small></li>`;
    const { cost, quality, seconds, parts } = report;
    const names = ["instructions", "history", "question", "answer"];
    return `<ul class="meters">
      ${meter(t().office.cost, cost, euros(cost), target.cost, 4000, cost <= target.cost, t().office.atMost(euros(target.cost)))}
      ${meter(t().office.quality, quality, `${quality} %`, target.quality, 100, quality >= target.quality, t().office.atLeast(`${target.quality} %`))}
      ${meter(t().office.time, seconds, `${number(seconds)} s`, target.seconds, 8, seconds <= target.seconds, t().office.atMost(`${target.seconds} s`))}
    </ul>
    ${before ? `<p class="reads">${esc(t().office.was(euros(before.cost), `${before.quality} %`, `${number(before.seconds)} s`))}</p>` : ""}
    <h3>${esc(t().office.whatYouPay)}</h3>
    <div class="stack" aria-hidden="true">${names.map((name) => `<i class="part-${name}" style="flex:${parts[name]}"></i>`).join("")}</div>
    <ul class="legend">${names.map((name) => `<li class="part-${name}"><span>${esc(t().office.parts[name])}</span> <b>${euros(parts[name])}</b></li>`).join("")}</ul>
    <p class="source">${esc(t().office.madeUp)}</p>`;
  },
};

const sources = { inbox: "realAnswers", handbook: "realSearch", toolcard: "realAnswers" };
const sourceHtml = ({ exercise }) => (sources[exercise.id] ? `<p class="source">${esc(t().office[sources[exercise.id]](officeAnswers().model))}</p>` : "");

/* The alarm */

const traceHtml = (trace, pick) => `<section class="trace-log"><h3>${text(trace.title)}</h3><ol>${trace.lines
  .map(([kind, line], i) => {
    const inside = `<b>${esc(t().office.kinds[kind])}</b> ${typeof line === "string" ? `<code>${esc(line)}</code>` : `<span>${text(line)}</span>`}`;
    return `<li class="${pick?.found === i ? "found" : ""} ${pick?.tried?.includes(String(i)) ? "tried" : ""}">${pick?.open ? `<button data-do="decide" data-id="${i}">${inside}</button>` : `<div>${inside}</div>`}</li>`;
  })
  .join("")}</ol></section>`;

function alarmHtml(lab, hint) {
  const { exercise } = lab;
  const stage = exercise.stages[lab.stage];
  const isLine = stage.id === "line";
  const showTraces = lab.stage >= 1;
  const pick = { open: isLine && !lab.answered, tried: isLine ? lab.tried : [], found: lab.stage > 1 || (isLine && lab.answered) ? exercise.culprit : null };
  return [
    `<p class="kicker">${esc(t().office.step(lab.stage + 1, exercise.stages.length))}</p>
     <h2 class="ask">${text(stage.ask)}</h2>
     ${isLine ? `<p class="hint">${esc(t().office.clickLine)}</p>` : `<ul class="answers">${stage.options.map((option) => `<li><button class="answer ${lab.tried.includes(option.id) ? (option.right ? "right" : "tried") : ""}" data-do="decide" data-id="${option.id}" ${lab.answered || lab.tried.includes(option.id) ? "disabled" : ""}>${text(option.text)}</button></li>`).join("")}</ul>`}
     ${lab.reply ? `<div class="reply ${lab.reply.right ? "good" : "bad"}" id="reply" tabindex="-1">${mark(lab.reply.right)}<p>${text(lab.reply.text)}</p></div>` : ""}
     ${lab.answered ? `<div class="row"><button class="button main" data-do="nextStage">${esc(t().office.goOn)}</button></div>` : hint}`,
    `<div class="window-head"><h2>${esc(t().office.logs)}</h2><p class="count victims"><b>${lab.customers}</b> ${esc(t().office.victims)}</p></div>
     ${showTraces ? `<div class="traces">${traceHtml(exercise.traces.morning)}${traceHtml(exercise.traces.evening, pick)}</div>` : `<p class="empty">${esc(t().office.noLogs)}</p>`}`,
  ];
}

/* The page */

export function labHtml(lab, hintsShown) {
  const { exercise } = lab;
  const hint = hintsShown ? exercise.hints[(hintsShown - 1) % exercise.hints.length] : null;
  const hintHtml = `<div class="companion">${mascot(hint ? "think" : "idle")}<div class="says">${hint ? `<p class="bubble">${text(hint)}</p>` : ""}
    <button class="quiet" data-do="hint">${esc(hint ? t().anotherHint : t().hint)}</button></div></div>`;
  const [bench, report] =
    exercise.id === "alarm"
      ? alarmHtml(lab, hintHtml)
      : [
          `<h2>${esc(t().office.choices[exercise.id])}</h2>${controls[exercise.id](lab)}${hintHtml}
           <div class="row launch"><button class="button" data-do="try">${esc(t().office.tries[exercise.id])}</button><button class="button main" data-do="ship">${esc(t().office.ship)}</button></div>`,
          `<div class="window-head"><h2>${esc(t().office.reports[exercise.id])}</h2></div>
           ${lab.report ? reports[exercise.id](lab, lab.report, lab.before) + sourceHtml(lab) : `<p class="empty">${esc(t().office.nothingYet)}</p>`}`,
        ];
  return `<main class="lab">
    <section class="bench"><h1>${text(exercise.title)}</h1>
      <div class="brief">${portrait(exercise.from)}<p><b>${esc(exercise.from)}</b> ${text(exercise.brief)}</p></div>
      ${bench}</section>
    <section class="window report" aria-live="polite"><div class="inside">${report}</div></section>
  </main>`;
}

export function labEndHtml(lab, lightsOff) {
  const { exercise, result } = lab;
  const ending = exercise.endings[lab.ending];
  const next = exercises[exercises.indexOf(exercise) + 1];
  const [retryStyle, goOnStyle] = ending.stars >= 2 ? ["", "main"] : ["main", ""];
  const goOn = `<a class="button ${goOnStyle}" href="${next ? `#/${next.id}` : "#/"}">${esc(next ? t().office.next : t().backHome)}</a>`;
  return `<main class="end">
    <section class="verdict">
      <div class="curtain ${lightsOff ? "lights" : ""}">${scene(exercise.id, { lit: true, outcome: ending.scene, mood: moodOf[ending.scene] })}</div>
      ${starsHtml(ending.stars, true)}
      <h1 tabindex="-1" id="verdict">${text(ending.title)}</h1>
      <p>${text(ending.text)}</p>
      <div class="after"><h2>${esc(t().after)}</h2>
        ${ending.after.map((message, i) => `<p style="--i:${i}"><b>${esc(message.from)}</b><span>${text(message.text)}</span></p>`).join("")}</div>
      <div class="row"><button class="button ${retryStyle}" data-do="retry">${esc(t().retry)}</button>${goOn}</div>
    </section>
    ${result ? `<section class="report"><h2>${esc(t().office.live[exercise.id])}</h2>${reports[exercise.id](lab, result, null)}${sourceHtml(lab)}</section>` : ""}
    <section class="lesson"><h2>${esc(t().lesson)}</h2>${courseHtml(exercise)}</section>
    <div class="row"><button class="button" data-do="shareLab">${esc(t().share)}</button>${goOn}</div>
  </main>`;
}
