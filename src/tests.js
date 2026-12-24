// The page of the tests: one chapter, the exam, or the questions that were missed.
import { listen, questionHtml, toReview } from "./quiz.js";
import { course, keepCourse } from "./storage.js";

const place = document.querySelector("#tests");
const mix = (list) => list.map((one) => [Math.random(), one]).sort(([a], [b]) => a - b).map(([, one]) => one);
const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

export async function open(t) {
  const { questions, chapters, lessons, exam } = await (await fetch("../questions.json")).json();
  let timer;

  function menu() {
    clearInterval(timer);
    const { tests } = course();
    const waiting = toReview();
    const best = (id) => (tests[id] === undefined ? "" : `<small>${t.bestScore(tests[id])}</small>`);
    place.innerHTML = `<section><h2>${t.examTitle}</h2><p>${t.examText(exam.questions, exam.minutes)}</p>${tests.exam === undefined ? "" : `<p>${t.bestScore(tests.exam)}</p>`}<p class="row"><button class="button main" data-test="exam">${t.start}</button></p></section>
      <section><h2>${t.byChapter}</h2><p>${t.byChapterText}</p><div class="picks">${chapters.map(({ id, title }, n) => `<button data-test="${id}">${n + 1}. ${title}${best(id)}</button>`).join("")}</div></section>
      <section><h2>${t.review}</h2><p>${t.reviewText}</p>${waiting.length ? `<p class="row"><button class="button main" data-test="review">${t.reviewCount(waiting.length)}</button></p>` : `<p><strong>${t.reviewNone}</strong></p>`}</section>`;
  }

  /** The exam takes questions from every chapter, in proportion to its length. */
  function pick(id) {
    if (id === "review") return mix(questions.filter((q) => toReview().includes(q.id))).slice(0, 20);
    if (id !== "exam") return mix(questions.filter((q) => chapters.find((chapter) => chapter.id === id).lessons.includes(q.lesson))).slice(0, 10);
    const byLesson = mix(Object.keys(lessons)).map((lesson) => mix(questions.filter((q) => q.lesson === lesson))[0]);
    const chosen = chapters.flatMap((chapter) => byLesson.filter((q) => chapter.lessons.includes(q.lesson)).slice(0, 3));
    return mix([...chosen, ...byLesson.filter((q) => !chosen.includes(q))].slice(0, exam.questions));
  }

  function run(id) {
    const list = pick(id);
    const results = [];
    const end = Date.now() + exam.minutes * 60_000;

    function show() {
      const n = results.length;
      place.innerHTML = `<div class="test-bar"><span>${t.questionOf(n + 1, list.length)}</span>${id === "exam" ? `<span id="time"></span>` : ""}<button class="link" data-quit>${t.quit}</button></div>
        <div class="gauge-line"><i style="width:${(100 * n) / list.length}%"></i></div>${questionHtml(list[n])}<p class="score row" hidden><button class="button main" data-next>${n + 1 < list.length ? t.nextQuestion : t.seeResult}</button><a href="../${list[n].lesson}/" target="_blank">${lessons[list[n].lesson]}</a></p>`;
      const question = place.querySelector(".q");
      listen(question, (right) => {
        results.push(right);
        document.querySelector("#live").textContent = right ? t.right : t.wrong;
        place.querySelector(".score").hidden = false;
        place.querySelector("[data-next]").focus();
      });
      place.querySelector("[data-next]").addEventListener("click", () => (results.length < list.length ? show() : finish()));
      if (n) question.querySelector("button").focus();
      tick();
    }

    function tick() {
      const time = place.querySelector("#time");
      if (!time) return;
      const left = Math.round((end - Date.now()) / 1000);
      if (left <= 0) finish(t.timeUp);
      else time.textContent = t.timeLeft(clock(left));
    }

    function finish(note = "") {
      clearInterval(timer);
      const score = Math.round((100 * results.filter(Boolean).length) / list.length);
      if (id !== "review") keepCourse({ tests: { ...course().tests, [id]: Math.max(score, course().tests[id] ?? 0) } });
      const again = [...new Set(list.filter((_, n) => !results[n]).map((q) => q.lesson))];
      place.innerHTML = `<p class="result">${score}%</p><h2 tabindex="-1">${note ? `${note} ` : ""}${id === "review" ? "" : `${score >= 80 ? t.passed : t.failed}. `}${t.score(results.filter(Boolean).length, list.length)}</h2>
        ${id === "exam" && score >= 80 ? `<p class="won">${t.wonHat} <a href="${document.querySelector(".two-parts a:last-child").href}account">${t.wearIt}</a></p>` : ""}
        ${again.length ? `<h3>${t.toRead}</h3><ul class="subjects">${again.map((lesson) => `<li><a href="../${lesson}/">${lessons[lesson]}</a></li>`).join("")}</ul>` : `<p>${t.noMistake}</p>`}
        <p class="row">${id === "review" ? "" : `<button class="button main" data-test="${id}">${t.retry}</button>`}<button class="button" data-quit>${t.tests}</button></p>`;
      place.querySelector("h2").focus();
    }

    clearInterval(timer);
    timer = setInterval(tick, 1000);
    show();
  }

  place.addEventListener("click", ({ target }) => {
    const button = target.closest("[data-test], [data-quit]");
    if (!button) return;
    if (button.dataset.test) run(button.dataset.test);
    else menu();
    scrollTo({ top: 0 });
  });
  const asked = location.hash.slice(1);
  if (chapters.some(({ id }) => id === asked)) run(asked);
  else menu();
}
