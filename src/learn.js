// The scripts of the course pages. The pages are complete without them: they add the progress, the quizzes and the demos.
import { words } from "./course-words.js";
import { listen, reset } from "./quiz.js";
import { course, keepCourse, storage } from "./storage.js";
import { followTheme } from "./theme.js";

const page = document.documentElement;
const t = words[page.lang];
const $$ = (selector, inside = document) => [...inside.querySelectorAll(selector)];
page.classList.add("js");

/* On every page */

followTheme();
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

/* Yasmine. Her script is only loaded when somebody calls her. */

const askButton = document.querySelector("#ask");
let showYasmine;
askButton?.addEventListener("click", async () => {
  if (showYasmine) return showYasmine(true);
  askButton.disabled = true;
  try {
    const { open } = await import("./ask.js");
    showYasmine = open(t, page.lang, new URL(document.querySelector(".two-parts a").href).pathname);
  } finally {
    askButton.disabled = false;
  }
});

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
    const chapters = $$(".chapter");
    for (const chapter of chapters) {
      const mine = $$("[data-lesson]", chapter);
      const n = mine.filter((lesson) => done.includes(lesson.dataset.lesson)).length;
      if (n) chapter.querySelector(".so-far").textContent = t.soFar(n, mine.length);
      chapter.classList.toggle("all-done", n === mine.length);
    }

    // Only the chapter you're in is open, or the one the address asks for.
    let current = next?.closest(".chapter");
    const fold = document.querySelector("#fold");
    const relabel = () => (fold.textContent = chapters.every((chapter) => chapter.open) ? t.foldUp : t.unfold);
    const show = () => {
      const asked = chapters.find(({ id }) => `#${id}` === location.hash);
      if (asked) current = asked;
      for (const chapter of chapters) chapter.open = chapter === current;
      asked?.scrollIntoView();
    };
    show();
    addEventListener("hashchange", show);
    // The same link twice doesn't change the address.
    for (const link of $$('.map a[href^="#"]')) link.addEventListener("click", () => link.hash === location.hash && show());
    fold.addEventListener("click", () => {
      const open = !chapters.every((chapter) => chapter.open);
      for (const chapter of chapters) chapter.open = open;
      relabel();
    });
    for (const chapter of chapters) chapter.addEventListener("toggle", relabel);

    const go = document.querySelector("#go");
    if (done.length && next) {
      go.textContent = t.resume;
      go.href = next.querySelector("a").href;
    }
    filter(lessons, (lesson) => `${lesson.textContent} ${lesson.dataset.words} ${lesson.closest(".chapter").querySelector("h3").textContent}`, () => {
      const asked = document.querySelector("#find").value.trim();
      for (const chapter of chapters) {
        chapter.hidden = !chapter.querySelector("li:not([hidden])");
        chapter.open = asked ? !chapter.hidden : chapter === current;
      }
      for (const part of $$(".part")) part.hidden = !part.querySelector(".chapter:not([hidden])");
      relabel();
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
