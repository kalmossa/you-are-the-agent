// The scripts of the course pages. The pages are complete without them: they add the progress, the quizzes and the demos.
import { words } from "./course-words.js";
import { listen, reset } from "./quiz.js";
import { course, keepCourse, storage } from "./storage.js";

const page = document.documentElement;
const t = words[page.lang];
const $$ = (selector, inside = document) => [...inside.querySelectorAll(selector)];
page.classList.add("js");

/* On every page */

document.querySelector(".lamp").addEventListener("click", () => {
  const off = page.dataset.lamp !== "off";
  if (off) page.dataset.lamp = "off";
  else delete page.dataset.lamp;
  storage.set("lamp", !off);
});
document.querySelector(".other-lang").addEventListener("click", ({ currentTarget }) => storage.set("lang", currentTarget.dataset.lang));

function showProgress() {
  const { done } = course();
  for (const place of $$("[data-lesson]")) place.classList.toggle("done", done.includes(place.dataset.lesson));
  return done;
}
showProgress();

for (const listing of $$(".listing:not(.output)")) {
  const button = Object.assign(document.createElement("button"), { className: "copy", type: "button", textContent: t.copy });
  button.addEventListener("click", async () => {
    await navigator.clipboard.writeText(listing.querySelector("code").textContent);
    button.textContent = t.copied;
    document.querySelector("#live").textContent = t.copied;
    setTimeout(() => (button.textContent = t.copy), 1500);
  });
  listing.append(button);
}

const demos = $$("[data-demo]");
if (demos.length) import("./demos.js").then(({ start }) => demos.forEach((place) => start(place, page.lang)));

/** Hides what doesn't hold the words that are typed. Accents and capitals don't matter. */
const plain = (value) => value.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
export function filter(items, textOf, after = () => {}) {
  document.querySelector("#find").addEventListener("input", ({ target }) => {
    const asked = plain(target.value).split(/\s+/).filter(Boolean);
    for (const item of items) item.hidden = !asked.every((word) => plain(textOf(item)).includes(word));
    after();
  });
}

/* Each kind of page */

const pages = {
  lesson() {
    const rail = document.querySelector(".rail details");
    const narrow = matchMedia("(max-width: 62rem)");
    const fold = () => (rail.open = !narrow.matches);
    narrow.addEventListener("change", fold);
    fold();

    const id = page.dataset.id;
    const questions = $$(".check .q");
    const score = document.querySelector(".score");
    let results = [];
    questions.forEach((question) =>
      listen(question, (right) => {
        results.push(right);
        document.querySelector("#live").textContent = right ? t.right : t.wrong;
        if (results.length < questions.length) return;
        const n = results.filter(Boolean).length;
        const passed = n >= questions.length - 1;
        const { done } = course();
        if (passed && !done.includes(id)) keepCourse({ done: [...done, id] });
        showProgress();
        score.hidden = false;
        score.innerHTML = `${t.score(n, questions.length)} ${passed ? t.scoreGood : t.scoreBad}${n < questions.length ? `<button class="link" type="button">${t.retry}</button>` : ""}`;
        score.focus({ preventScroll: true });
      }),
    );
    score.addEventListener("click", ({ target }) => {
      if (!target.closest("button")) return;
      results = [];
      questions.forEach(reset);
      score.hidden = true;
      questions[0].scrollIntoView({ block: "center" });
    });
  },

  map() {
    const done = showProgress();
    const lessons = $$(".chapter [data-lesson]");
    document.querySelector("#count").textContent = t.read(done.length, lessons.length);
    const next = lessons.find((lesson) => !done.includes(lesson.dataset.lesson));
    const go = document.querySelector("#go");
    if (done.length && next) {
      go.textContent = t.resume;
      go.href = next.querySelector("a").href;
    }
    filter(lessons, (lesson) => `${lesson.textContent} ${lesson.dataset.words} ${lesson.closest(".chapter").querySelector("h2").textContent}`, () => {
      for (const chapter of $$(".chapter")) chapter.hidden = !chapter.querySelector("li:not([hidden])");
      document.querySelector("#nothing").hidden = lessons.some((lesson) => !lesson.hidden);
    });
  },

  resources() {},
  roadmap() {},
  glossary: () => filter($$(".glossary > div"), (term) => term.textContent),
  quiz: () => import("./tests.js").then(({ open }) => open(t)),
  interview: () => import("./interview.js").then(({ open }) => open(t)),
};
pages[page.dataset.page]();
