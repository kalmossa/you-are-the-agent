// The page about the project: what it is, how it is made, and by whom.
import { average, chapters, exercises, levels, resultInAll, school, workshop } from "./progress.js";
import { talkHtml } from "./talk.js";
import { courseAddress, esc, number, t } from "./ui.js";

const home = "https://github.com/kalmossa/you-are-the-agent";

export function aboutHtml() {
  const words = t().about;
  const list = (rows) => `<dl class="words">${rows.map(([name, about]) => `<dt>${esc(name)}</dt><dd>${esc(about)}</dd>`).join("")}</dl>`;
  const link = ([href, name]) => `<a class="button" href="${href}">${esc(name)}</a>`;
  return `<main class="end about"><section class="verdict"><h1>${esc(words.title)}</h1></section>
    <section>${talkHtml("Yasmine", words.hello, { mood: "happy" })}</section>
    <section><h2>${esc(words.learn)}</h2><ol class="todo"><li><a href="${courseAddress()}"><b>${esc(t().doors.course)}</b></a> ${esc(t().doors.courseText(chapters.length, chapters.flatMap(({ lessons }) => lessons).length))}</li>${words.steps(school.length, levels.length, workshop.steps.length, exercises.length).map(([href, name, about]) => `<li><a href="#/${href}"><b>${esc(name)}</b></a> ${esc(about)}</li>`).join("")}</ol>
      <div class="row"><button class="button main" data-do="tutorial">${esc(words.tutorial)}</button></div></section>
    <section><h2>${esc(words.real)}</h2><p>${esc(words.realText(number(levels.reduce((sum, level) => sum + average(level), 0)), 3 * levels.length, resultInAll("plain").games))}</p><div class="row">${link(["#/experiment", words.experiment])}</div></section>
    <section><h2>${esc(words.made)}</h2>${list(words.madeRows)}</section>
    <section><h2>${esc(words.who)}</h2><p>${esc(words.whoText)}</p><div class="row">${[[home, t().seeCode], [`${home}/issues`, words.idea], ["film.html", t().film]].map(link).join("")}</div></section></main>`;
}
