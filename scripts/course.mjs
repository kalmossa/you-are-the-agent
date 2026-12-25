// Builds the pages of the course, in both languages: node scripts/course.mjs
// The sources are in course/. The pages go to learn/ and fr/cours/, one address per lesson.
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { words } from "../src/course-words.js";
import { mark } from "../src/logo.js";
import { mascot } from "../src/mascot.js";
import { face } from "../src/pixels.js";
import { themeButton } from "../src/theme.js";
import { scene } from "../src/scenes.js";
import { codeHtml, esc as escape, inline, nbsp, render } from "./markdown.mjs";

const root = fileURLToPath(new URL("..", import.meta.url));
const site = "https://kalmossa.github.io/you-are-the-agent/";
const repo = "https://github.com/kalmossa/you-are-the-agent";
const read = (path) => readFileSync(join(root, path), "utf8").replace(/\r/g, "");
const json = (path) => JSON.parse(read(path));
const esc = (text) => escape(nbsp(text));

export const languages = ["en", "fr"];
export const chapters = json("course/index.json");
export const parts = json("course/parts.json");
export const allLessons = chapters.flatMap((chapter, c) => chapter.lessons.map((lesson, l) => ({ ...lesson, chapter, c, l })));
const glossary = json("course/glossary.json");
const resources = json("course/resources.json");
const roadmap = json("course/roadmap.json").topics;
export const exam = { questions: 40, minutes: 45 };

/* Reading the sources */

/** "# id", then "key: value" lines, then the text. */
const sections = (source) =>
  source
    .split(/^# (?=[a-z0-9-]+$)/m)
    .slice(1)
    .map((part) => {
      const [id, ...lines] = part.split("\n");
      const about = {};
      while (/^[a-z]+: /.test(lines[0])) {
        const line = lines.shift();
        about[line.slice(0, line.indexOf(":"))] = line.slice(line.indexOf(":") + 2).trim();
      }
      return { id: id.trim(), ...about, body: lines.join("\n").trim() };
    });

/** Always the same order for a question, but the right answer isn't always the first. */
function shuffled(list, seed) {
  let state = [...seed].reduce((sum, letter) => (sum * 31 + letter.charCodeAt(0)) >>> 0, 7);
  const next = () => (state = (state * 1664525 + 1013904223) >>> 0) / 2 ** 32;
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function readQuiz(source, id) {
  const questions = [];
  for (const line of source.split("\n").filter((one) => one.trim())) {
    const text = line.slice(2).trim();
    if (line.startsWith("? ")) questions.push({ id: `${id}-${questions.length + 1}`, lesson: id, ask: text, answers: [] });
    else if (/^[+-] /.test(line)) {
      const at = text.lastIndexOf(" | ");
      if (at < 0) throw new Error(`${id}: an answer has no reason: ${line}`);
      questions.at(-1).answers.push({ text: text.slice(0, at).trim(), why: text.slice(at + 3).trim(), right: line[0] === "+" });
    } else throw new Error(`${id}: not a line of a quiz: ${line}`);
  }
  return questions.map((question) => ({ ...question, answers: shuffled(question.answers, question.id) }));
}

export function readLessons(lang) {
  const lessons = {};
  for (const file of readdirSync(join(root, "course", lang)).filter((name) => /^\d\d-/.test(name)).sort()) {
    for (const { id, title, short, body } of sections(read(`course/${lang}/${file}`))) {
      const at = body.search(/^\? /m);
      const text = (at < 0 ? body : body.slice(0, at)).trim();
      lessons[id] = { id, title, short, file, text, quiz: readQuiz(at < 0 ? "" : body.slice(at), id) };
    }
  }
  return lessons;
}

/** ? question | level | lesson, then - what is expected, = a good answer, ! what worries them */
export const readInterview = (lang) =>
  sections(read(`course/${lang}/interview.md`)).map(({ id: theme, title, body }) => {
    const questions = [];
    for (const line of body.split("\n").filter((one) => one.trim())) {
      const text = line.slice(2).trim();
      if (line.startsWith("? ")) {
        const [ask, level, lesson] = text.split(" | ");
        questions.push({ id: `${theme}-${questions.length + 1}`, theme, ask, level, lesson, points: [] });
      } else if (line.startsWith("- ")) questions.at(-1).points.push(text);
      else if (line.startsWith("= ")) questions.at(-1).sample = text;
      else if (line.startsWith("! ")) questions.at(-1).flag = text;
      else throw new Error(`interview, ${theme}: ${line}`);
    }
    return { id: theme, title, questions };
  });

/** What Yasmine can read: a lesson cut at its headings, without its layout. The glossary is one more page. */
export function readPassages(lang, lessons = readLessons(lang)) {
  const t = words[lang];
  const bare = (text) =>
    text
      .replace(/^```flow$/gm, "")
      .replace(/^```.*$/gm, "")
      .replace(/^@.*\n?/gm, "")
      .replace(/^!(\w+) /gm, (_, kind) => (t[{ answer: "answer" }[kind] ?? kind] ? `${t[{ answer: "answer" }[kind] ?? kind]} : ` : ""))
      .replace(/^(person|model|tool|code|data|stop): /gm, "- ")
      .replace(/^\|[-| ]+\|$\n?/gm, "")
      .replace(/\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]/g, (_, id, label) => label ?? lessons[id].title)
      .replace(/\[([^\]]+)\]\([^)\s]+\)/g, "$1")
      .replace(/\*\*(.+?)\*\*/g, "$1")
      .replace(/\n{2,}/g, "\n")
      .trim();
  const most = 1500;
  const passages = Object.values(lessons).flatMap(({ id, title, short, text }) => {
    const pieces = text.split(/^@links$/m)[0].split(/^## /m).flatMap((part, n) => {
      const [head, body] = n ? [part.slice(0, part.indexOf("\n")), part.slice(part.indexOf("\n") + 1)] : ["", `${short}\n${part}`];
      // Too long for one passage: cut between two paragraphs.
      const cut = [""];
      for (const line of bare(body).split("\n")) {
        if (cut.at(-1) && cut.at(-1).length + line.length > most) cut.push("");
        cut[cut.length - 1] += `${cut.at(-1) && "\n"}${line}`;
      }
      return cut.filter(Boolean).map((one) => ({ head: bare(head), text: one }));
    });
    return pieces.map((piece, n) => ({ id: `${id}#${n}`, title, ...piece }));
  });
  return [...passages, ...glossary.map((entry, n) => ({ id: `${t.glossary}#${n}`, title: entry[lang].word, head: "", text: entry[lang].means, word: entry.lesson }))];
}

/** "# English ~ Français" at the end of a line, or "# ~ Français" under a line of its own. */
function translate(code, lang) {
  const lines = [];
  for (const line of code.split("\n")) {
    if (/^\s*# ~ /.test(line)) {
      if (lang === "fr") lines[lines.length - 1] = line.replace("# ~ ", "# ");
    } else lines.push(line.replace(/(# |""")(.+?) ~ (.+?)("""|$)/, (_, before, en, fr, after) => before + (lang === "fr" ? fr : en) + after));
  }
  return lines.join("\n");
}
export function readCode(name, lang, from, to) {
  let lines = translate(read(`course/code/${name}`), lang).split("\n");
  if (from) {
    const start = lines.findIndex((line) => line.includes(from));
    const end = to ? lines.findIndex((line, i) => i > start && line.includes(to)) : lines.length;
    if (start < 0 || end < 0) throw new Error(`${name}: "${from}" or "${to}" isn't there`);
    lines = lines.slice(start, end);
  }
  return lines.join("\n").trim();
}

/* Writing the pages */

export function build() {
  const pages = new Map();
  const content = Object.fromEntries(languages.map((lang) => [lang, readLessons(lang)]));
  const addresses = [];

  for (const lang of languages) {
    const t = words[lang];
    const lessons = content[lang];
    const other = lang === "fr" ? "en" : "fr";
    const home = lang === "fr" ? "fr/" : "";
    const text = (value) => value[lang];

    /** where: the folder of the page inside the course, "" for its home. */
    const page = (where, { title, about, body, kind, id = "", image = lang === "fr" ? "docs/course.fr.png" : "docs/course.png", data = null, source, otherWhere = where }) => {
      const path = `${t.folder}${where ? `${where}/` : ""}`;
      const up = "../".repeat(path.split("/").length - 1);
      const address = `${site}${path}`;
      const there = `${words[other].folder}${otherWhere ? `${otherWhere}/` : ""}`;
      const course = `${up}${t.folder}`;
      const link = (to, name, here) => `<a href="${course}${to ? `${to}/` : ""}" ${here ? 'aria-current="page"' : ""}>${esc(name)}</a>`;
      const alternates = { [lang]: address, [other]: `${site}${there}` };
      addresses.push(`  <url><loc>${address}</loc>${Object.entries(alternates).map(([code, href]) => `<xhtml:link rel="alternate" hreflang="${code}" href="${href}"/>`).join("")}</url>`);
      pages.set(
        `${path}index.html`,
        `<!doctype html>
<html lang="${lang}" data-page="${kind}"${id ? ` data-id="${id}"` : ""}>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${esc(title)}</title>
    <meta name="description" content="${esc(about)}" />
    <meta name="theme-color" content="#1a1c1f" />
    <link rel="canonical" href="${address}" />
    ${languages.map((code) => `<link rel="alternate" hreflang="${code}" href="${alternates[code]}" />`).join("\n    ")}
    <meta property="og:title" content="${esc(title)}" />
    <meta property="og:description" content="${esc(about)}" />
    <meta property="og:type" content="${kind === "lesson" ? "article" : "website"}" />
    <meta property="og:locale" content="${lang === "fr" ? "fr_FR" : "en_US"}" />
    <meta property="og:url" content="${address}" />
    <meta property="og:image" content="${site}${image}" />
    <meta name="twitter:card" content="summary_large_image" />
    ${data ? `<script type="application/ld+json">${JSON.stringify({ "@context": "https://schema.org", inLanguage: lang, isAccessibleForFree: true, url: address, ...data })}</script>` : ""}
    <link rel="icon" href="${up}docs/icon.svg" type="image/svg+xml" />
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible+Mono:wght@400;600&family=Atkinson+Hyperlegible+Next:ital,wght@0,400;0,600;0,800;1,400&family=Jersey+10&display=swap" />
    <link rel="stylesheet" href="${up}style.css" />
    <link rel="stylesheet" href="${up}course.css" />
    <script>try{if(localStorage.getItem("you-are-the-agent:theme")==='"light"')document.documentElement.dataset.theme="light"}catch{}</script>
  </head>
  <body class="lights-on course">
    <a class="skip" href="#main">${esc(t.skip)}</a>
    <header class="course-top"><div>
      <a class="brand" href="${up}${home}" aria-label="${esc(t.site)}">${mascot("idle", { tall: true })}${mark(lang)}</a>
      <nav class="two-parts" aria-label="${esc(t.site)}"><a href="${course}" aria-current="true">${esc(t.course)}</a><a href="${up}${home}#/">${esc(t.game)}</a></nav>
      <nav class="course-nav">${link(t.quiz, t.tests, kind === "quiz")}${link(t.interview, t.interviews, kind === "interview")}${link(t.glossary, t.terms, kind === "glossary")}${link(t.resources, t.links, kind === "resources")}</nav>
      <p class="course-tools"><a class="other-lang" href="${up}${there}" hreflang="${other}" lang="${other}" data-lang="${other}">${other === "fr" ? "Français" : "English"}</a>
        ${themeButton(t)}</p>
    </div></header>
${body(up, course)}
    <footer class="course-foot"><p>${esc(t.foot)} ${esc(t.updated(t.date))} <a href="${source ? `${repo}/blob/main/${source}` : repo}">${esc(source ? t.source : "GitHub")}</a></p></footer>
    ${kind === "quiz" ? "" : `<button id="ask" type="button" aria-expanded="false">${face("Yasmine", "happy")}<span>${esc(t.ask.open)}</span></button>`}
    <p id="live" class="sr-only" aria-live="polite"></p>
    <script type="module" src="${up}src/learn.js"></script>
  </body>
</html>
`,
      );
    };

    const options = (up, course) => ({
      sources: t.sources,
      links(id) {
        if (!lessons[id]) throw new Error(`${lang}: no lesson is called ${id}`);
        return { href: `${course}${id}/`, title: lessons[id].title };
      },
      code: (name, from, to) => codeHtml(readCode(name, lang, from, to), name.split(".").pop(), { name, href: `${repo}/blob/main/course/code/${name}` }),
      demo: (name) => `<div class="demo" data-demo="${name}"><noscript><p>${esc(t.demoOff)}</p></noscript></div>`,
      callout: (kind, html) =>
        kind === "yasmine"
          ? `<aside class="talk course-talk"><figure>${face("Yasmine", "happy")}<figcaption>Yasmine</figcaption></figure><div class="talk-says"><p>${html}</p></div></aside>`
          : kind === "answer"
            ? `<details class="solution"><summary>${esc(t.solution)}</summary><p>${html}</p></details>`
            : `<aside class="note ${kind}"><strong>${esc(t[kind])}</strong><p>${html}</p></aside>`,
    });

    const minutesOf = ({ text: source, quiz }) => {
      const code = (source.match(/^@code/gm) ?? []).length + (source.match(/^```(?!flow)\w/gm) ?? []).length;
      return Math.max(3, Math.round(source.split(/\s+/).length / 190 + code * 0.7 + (source.match(/^@demo/gm) ?? []).length + quiz.length * 0.3));
    };
    for (const lesson of allLessons) if (!lessons[lesson.id]) throw new Error(`${lang}: the lesson ${lesson.id} isn't written`);
    const listOf = (chapter, course, here) =>
      chapter.lessons.map(({ id }) => `<li data-lesson="${id}" ${id === here ? 'class="here"' : ""}><a href="${course}${id}/" ${id === here ? 'aria-current="page"' : ""}>${esc(lessons[id].title)}</a></li>`).join("");

    /** The questions of a lesson. Without JavaScript, the reasons are simply written under them. */
    const quizHtml = (quiz, rules) =>
      quiz
        .map(
          (question, n) => `<fieldset class="q" data-q="${question.id}"><legend>${n + 1}. ${inline(question.ask, rules.links)}</legend>
        <ul>${question.answers.map((answer) => `<li><button type="button" ${answer.right ? "data-right" : ""}>${inline(answer.text, rules.links)}</button><p class="why">${inline(answer.why, rules.links)}</p></li>`).join("")}</ul></fieldset>`,
        )
        .join("");

    /* The lessons */
    allLessons.forEach((lesson, n) => {
      const { chapter, c, l, id, play } = lesson;
      const written = lessons[id];
      const [before, after] = [allLessons[n - 1], allLessons[n + 1]];
      page(id, {
        kind: "lesson",
        id,
        title: `${written.title} | ${t.title}`,
        about: written.short,
        source: `course/${lang}/${written.file}`,
        data: { "@type": "LearningResource", name: written.title, description: written.short, learningResourceType: "lesson", timeRequired: `PT${minutesOf(written)}M`, isPartOf: { "@type": "Course", name: t.title, url: `${site}${t.folder}` } },
        body(up, course) {
          const rules = options(up, course);
          return `    <div class="lesson-page">
      <nav class="rail" aria-label="${esc(t.menu)}"><details open><summary><span>${esc(t.chapter(c + 1))}</span> ${esc(text(chapter.title))}</summary><ol>${listOf(chapter, course, id)}</ol></details>
        <p><a href="${course}">${esc(t.map)}</a></p></nav>
      <main id="main">
        <p class="crumb"><a href="${course}#${chapter.id}">${esc(t.chapter(c + 1))}</a>, ${esc(t.lessonOf(l + 1, chapter.lessons.length))} <span>${esc(t.minutes(minutesOf(written)))}</span></p>
        <h1>${esc(written.title)}</h1>
        <p class="short">${inline(written.short, rules.links)}</p>
        <article class="prose">
${render(written.text, rules)}
        </article>
        ${play ? `<a class="play-it" href="${up}${home}#/${play}"><span class="pane">${scene(play, { lit: true, mood: "think" })}</span><span><strong>${esc(t.play)}</strong> ${esc(t.playText)}</span></a>` : ""}
        <section class="check" id="check"><h2>${esc(t.check)}</h2><p>${esc(t.checkHint)}</p>${quizHtml(written.quiz, rules)}<p class="score" tabindex="-1" hidden></p></section>
        <nav class="around">${before ? `<a class="before" href="${course}${before.id}/"><small>${esc(t.previous)}</small>${esc(lessons[before.id].title)}</a>` : "<span></span>"}${after ? `<a class="after" href="${course}${after.id}/"><small>${esc(t.next)}</small>${esc(lessons[after.id].title)}</a>` : `<a class="after" href="${course}${t.quiz}/">${esc(t.end)}</a>`}</nav>
      </main>
    </div>`;
        },
      });
    });

    /* The home of the course */
    page("", {
      kind: "map",
      title: t.title,
      about: t.pitch(allLessons.length, chapters.length),
      source: "course/index.json",
      data: { "@type": "Course", name: t.title, description: t.pitch(allLessons.length, chapters.length), provider: { "@type": "Organization", name: t.site, url: `${site}${home}` }, hasCourseInstance: { "@type": "CourseInstance", courseMode: "online", courseWorkload: `PT${Math.round(allLessons.reduce((sum, { id }) => sum + minutesOf(lessons[id]), 0) / 60)}H` }, offers: { "@type": "Offer", price: 0, priceCurrency: "EUR", category: "Free" } },
      body: (up, course) => `    <main id="main" class="course-home">
      <section class="welcome-course">
        <div><h1>${esc(t.title)}</h1>
          <p class="short">${esc(t.pitch(allLessons.length, chapters.length))}</p>
          <p class="row"><a class="button main" id="go" href="${course}${allLessons[0].id}/">${esc(t.begin)}</a><a class="button" href="${course}${t.interview}/">${esc(t.train)}</a></p>
          <p class="free">${esc(t.free)}</p></div>
        <figure class="map"><figcaption><strong>${esc(t.map)}</strong><span id="count">${esc(t.read(0, allLessons.length))}</span></figcaption>
          <ol>${chapters.map((chapter, c) => `<li><a href="#${chapter.id}">${c + 1}. ${esc(text(chapter.title))}</a><span>${chapter.lessons.map(({ id }) => `<a data-lesson="${id}" href="${course}${id}/" style="flex-grow:${minutesOf(lessons[id])}" title="${esc(lessons[id].title)}" aria-label="${esc(lessons[id].title)}"></a>`).join("")}</span></li>`).join("")}</ol>
          <p>${esc(t.mapHint)}</p></figure>
      </section>
      <label class="find"><span class="sr-only">${esc(t.search)}</span><input id="find" type="search" placeholder="${esc(t.search)}" autocomplete="off" /></label>
      <p id="nothing" hidden>${esc(t.nothing)} <a href="${course}${t.glossary}/">${esc(t.glossaryTitle)}</a></p>
      <p class="fold"><button id="fold" class="link" type="button" aria-pressed="false">${esc(t.unfold)}</button></p>
      ${parts
        .map(
          (part, p) => `<section class="part"><header><p>${esc(t.part(p + 1))}</p><h2>${esc(text(part.title))}</h2><p>${esc(text(part.about))}</p></header><div>${part.chapters
            .map((name) => {
              const c = chapters.findIndex(({ id }) => id === name);
              const chapter = chapters[c];
              return `<details class="chapter" id="${chapter.id}"${c ? "" : " open"}><summary><span class="number">${c + 1}</span><span><h3>${esc(text(chapter.title))}</h3><span>${esc(text(chapter.about))}</span></span><small><span class="so-far">${esc(t.lessons(chapter.lessons.length))}</span> ${esc(t.minutes(chapter.lessons.reduce((sum, { id }) => sum + minutesOf(lessons[id]), 0)))}</small></summary>
        <ol>${chapter.lessons.map(({ id, covers }) => `<li data-lesson="${id}" data-words="${esc(covers.join(" "))}"><a href="${course}${id}/"><strong>${esc(lessons[id].title)}</strong><span>${inline(lessons[id].short, () => ({ href: "", title: "" }))}</span></a><small>${esc(t.minutes(minutesOf(lessons[id])))}</small></li>`).join("")}</ol><p class="test-of"><a href="${course}${t.quiz}/#${chapter.id}">${esc(t.testOf)}</a></p></details>`;
            })
            .join("\n      ")}</div></section>`,
        )
        .join("\n      ")}
      <p class="more-links"><a href="${course}${t.roadmap}/">${esc(t.roadmapTitle)}</a></p>
      <p class="more-links"><a href="${course}${t.resources}/">${esc(t.moreLinks)}</a></p>
    </main>`,
    });

    /* The tests */
    const plain = (value) => inline(value, (id) => ({ href: `../${id}/`, title: lessons[id].title }));
    pages.set(
      `${t.folder}questions.json`,
      `${JSON.stringify({
        exam,
        chapters: chapters.map((chapter) => ({ id: chapter.id, title: text(chapter.title), lessons: chapter.lessons.map(({ id }) => id) })),
        lessons: Object.fromEntries(allLessons.map(({ id }) => [id, lessons[id].title])),
        questions: allLessons.flatMap(({ id }) => lessons[id].quiz.map((q) => ({ id: q.id, lesson: id, ask: plain(q.ask), answers: q.answers.map((a) => ({ text: plain(a.text), why: plain(a.why), ...(a.right ? { right: true } : {}) })) }))),
      })}\n`,
    );
    page(t.quiz, {
      kind: "quiz",
      title: `${t.testsTitle} | ${t.title}`,
      about: t.testsPitch,
      otherWhere: words[other].quiz,
      body: () => `    <main id="main" class="course-page"><h1>${esc(t.testsTitle)}</h1><p class="short">${esc(t.testsPitch)}</p>
      <div id="tests"><noscript><p>${esc(t.demoOff)}</p></noscript></div></main>`,
    });

    /* The interview */
    const themes = readInterview(lang);
    const interviewPitch = t.interviewPitch(themes.reduce((sum, { questions }) => sum + questions.length, 0));
    page(t.interview, {
      kind: "interview",
      title: `${t.interviewTitle} | ${t.title}`,
      about: interviewPitch,
      source: `course/${lang}/interview.md`,
      otherWhere: words[other].interview,
      body(up, course) {
        const rules = options(up, course);
        const say = (value) => inline(value, rules.links);
        const cases = sections(read(`course/${lang}/cases.md`));
        const bugs = sections(read(`course/${lang}/bugs.md`));
        return `    <main id="main" class="course-page interview"><h1>${esc(t.interviewTitle)}</h1><p class="short">${esc(interviewPitch)}</p>
      <nav class="jump"><a href="#practise">${esc(t.practise)}</a>${themes.map(({ id, title }) => `<a href="#${id}">${esc(title)}</a>`).join("")}<a href="#cases">${esc(t.cases)}</a><a href="#bugs">${esc(t.bugs)}</a></nav>
      <section id="practise"><h2>${esc(t.practise)}</h2><p>${esc(t.practiseText)}</p><div id="stage"><noscript><p>${esc(t.demoOff)}</p></noscript></div></section>
      ${themes
        .map(
          ({ id, title, questions }) => `<section id="${id}" class="theme" data-theme="${id}"><h2>${esc(title)}</h2>${questions
            .map(
              (q) => `<details class="ask" data-ask="${q.id}" data-level="${q.level}"><summary>${say(q.ask)} <small>${esc(t.levels[q.level])}</small></summary>
          <h3>${esc(t.expected)}</h3><ul class="points">${q.points.map((point) => `<li>${say(point)}</li>`).join("")}</ul>
          <h3>${esc(t.sample)}</h3><p class="sample">${say(q.sample)}</p>
          ${q.flag ? `<p class="flag"><strong>${esc(t.flag)}</strong> ${say(q.flag)}</p>` : ""}${q.lesson ? `<p class="see">${say(`[[${q.lesson}]]`)}</p>` : ""}</details>`,
            )
            .join("")}</section>`,
        )
        .join("\n      ")}
      <section id="cases"><h2>${esc(t.cases)}</h2><p>${esc(t.casesText)}</p>${cases
        .map(
          (one) => `<article class="case" id="${one.id}"><h3>${esc(one.title)}</h3><p>${say(one.brief)}</p>${one.body
            .split(/^## /m)
            .slice(1)
            .map((step) => `<details><summary>${esc(step.slice(0, step.indexOf("\n")))}</summary><div class="prose">${render(step.slice(step.indexOf("\n") + 1), rules)}</div></details>`)
            .join("")}</article>`,
        )
        .join("")}</section>
      <section id="bugs"><h2>${esc(t.bugs)}</h2><p>${esc(t.bugsText)}</p>${bugs
        .map((one) => {
          const [ask, answer] = one.body.split(/^=+$/m);
          return `<article class="case" id="${one.id}"><h3>${esc(one.title)}</h3>${render(ask, rules)}<details><summary>${esc(t.answer)}</summary><div class="prose">${render(answer, rules)}</div></details></article>`;
        })
        .join("")}</section></main>`;
      },
    });

    /* The glossary */
    const terms = glossary.map((term) => ({ ...term[lang], id: term.id, lesson: term.lesson })).sort((a, b) => a.word.localeCompare(b.word, lang));
    const subjects = allLessons.flatMap(({ id, covers }) => covers.map((name) => [name, id])).sort(([a], [b]) => a.localeCompare(b));
    page(t.glossary, {
      kind: "glossary",
      title: `${t.glossaryTitle} | ${t.title}`,
      about: t.glossaryPitch(terms.length),
      source: "course/glossary.json",
      otherWhere: words[other].glossary,
      data: { "@type": "DefinedTermSet", name: t.glossaryTitle, hasDefinedTerm: terms.map(({ word, means }) => ({ "@type": "DefinedTerm", name: word, description: means })) },
      body: (up, course) => `    <main id="main" class="course-page"><h1>${esc(t.glossaryTitle)}</h1><p class="short">${esc(t.glossaryPitch(terms.length))}</p>
      <label class="find"><span class="sr-only">${esc(t.filter)}</span><input id="find" type="search" placeholder="${esc(t.filter)}" autocomplete="off" /></label>
      <dl class="glossary">${terms.map(({ id, word, means, lesson }) => `<div id="${id}"><dt>${esc(word)}</dt><dd>${plain(means)}${lesson ? ` <a href="${course}${lesson}/">${esc(lessons[lesson].title)}</a>` : ""}</dd></div>`).join("")}</dl>
      <h2>${esc(t.subjects)}</h2><p>${esc(t.subjectsText)}</p>
      <ul class="subjects">${subjects.map(([name, id]) => `<li><a href="${course}${id}/">${esc(name)}</a></li>`).join("")}</ul></main>`,
    });

    /* The roadmap, subject by subject */
    page(t.roadmap, {
      kind: "roadmap",
      title: `${t.roadmapTitle} | ${t.title}`,
      about: t.roadmapPitch(roadmap.length),
      source: "course/roadmap.json",
      otherWhere: words[other].roadmap,
      body(up, course) {
        const to = (id, name) => `<a data-lesson="${id}" href="${course}${id}/">${esc(name)}</a>`;
        return `    <main id="main" class="course-page roadmap"><h1>${esc(t.roadmapTitle)}</h1><p class="short">${esc(t.roadmapPitch(roadmap.length))}</p>
      <p>${esc(t.roadmapText)} <a href="https://roadmap.sh/ai-agents">${esc(t.roadmapSee)}</a></p>
      ${chapters
        .map((chapter, c) => {
          const mapped = ({ covers }) => covers.filter((name) => roadmap.includes(name));
          const extra = chapter.lessons.filter((lesson) => !mapped(lesson).length);
          return `<details class="ask"><summary>${c + 1}. ${esc(text(chapter.title))} <small>${esc(t.lessons(chapter.lessons.length))}</small></summary><dl class="glossary">${chapter.lessons
            .filter((lesson) => mapped(lesson).length)
            .map((lesson) => `<div><dt>${to(lesson.id, lessons[lesson.id].title)}</dt><dd>${mapped(lesson).map(esc).join(" · ")}</dd></div>`)
            .join("")}</dl>${extra.length ? `<p>${esc(t.roadmapExtra)}</p><ul>${extra.map(({ id }) => `<li>${to(id, lessons[id].title)}</li>`).join("")}</ul>` : ""}</details>`;
        })
        .join("\n      ")}</main>`;
      },
    });

    /* The links to other sites */
    const groups = resources.map((group) => ({ ...group, links: group.links.filter(({ only }) => !only || only === lang) }));
    const linksOf = ({ id }) => lessons[id].text.split(/^@links$/m)[1]?.trim() ?? "";
    const count = (source) => (source.match(/\]\(https?:/g) ?? []).length;
    page(t.resources, {
      kind: "resources",
      title: `${t.resourcesTitle} | ${t.title}`,
      about: t.resourcesPitch(groups.reduce((sum, { links }) => sum + links.length, 0)),
      source: "course/resources.json",
      otherWhere: words[other].resources,
      data: { "@type": "CollectionPage", name: t.resourcesTitle },
      body(up, course) {
        const rules = options(up, course);
        return `    <main id="main" class="course-page resources"><h1>${esc(t.resourcesTitle)}</h1><p class="short">${esc(t.resourcesPitch(groups.reduce((sum, { links }) => sum + links.length, 0)))}</p>
      <nav class="jump">${groups.map(({ id, title }) => `<a href="#${id}">${esc(text(title))}</a>`).join("")}<a href="#lessons">${esc(t.fromLessons)}</a></nav>
      ${groups
        .map(
          ({ id, title, about, links }) => `<section id="${id}"><h2>${esc(text(title))}</h2><p>${esc(text(about))}</p>
        <dl class="glossary">${links.map((one) => `<div><dt><a href="${esc((lang === "fr" && one.fr_url) || one.url)}">${esc((lang === "fr" && one.fr_name) || one.name)}</a></dt><dd>${esc(text(one))}${lang === "fr" && (one.fr_url || one.only) ? ` <small>${esc(t.inFrench)}</small>` : ""}</dd></div>`).join("")}</dl></section>`,
        )
        .join("\n      ")}
      <section id="lessons"><h2>${esc(t.fromLessons)}</h2><p>${esc(t.fromLessonsText(allLessons.reduce((sum, lesson) => sum + count(linksOf(lesson)), 0)))}</p>
      ${chapters
        .map(
          (chapter, c) => `<details class="ask"><summary>${c + 1}. ${esc(text(chapter.title))} <small>${chapter.lessons.reduce((sum, lesson) => sum + count(linksOf(lesson)), 0)}</small></summary>${chapter.lessons
            .filter((lesson) => linksOf(lesson))
            .map((lesson) => `<h3><a href="${course}${lesson.id}/">${esc(lessons[lesson.id].title)}</a></h3>${render(linksOf(lesson), rules)}`)
            .join("")}</details>`,
        )
        .join("\n      ")}</section></main>`;
      },
    });
  }

  // For Yasmine: everything in one file for the search, and one file per page for the relay, which reads only what it needs.
  for (const lang of languages) {
    const passages = readPassages(lang, content[lang]);
    pages.set(`${words[lang].folder}passages.json`, `${JSON.stringify(passages)}\n`);
    for (const [where, some] of Map.groupBy(passages, ({ id }) => id.split("#")[0])) pages.set(`${words[lang].folder}${where}/passages.json`, `${JSON.stringify(some.map(({ title, head, text }) => ({ title, head, text })))}\n`);
  }

  pages.set("sitemap.xml", `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n  <url><loc>${site}</loc></url>\n  <url><loc>${site}fr/</loc></url>\n${addresses.join("\n")}\n</urlset>\n`);
  return pages;
}

/** The pages on the disk that nothing makes any more. */
export function leftovers(pages) {
  const found = [];
  const walk = (folder) => {
    if (!existsSync(join(root, folder))) return;
    for (const name of readdirSync(join(root, folder))) {
      const path = `${folder}/${name}`;
      if (statSync(join(root, path)).isDirectory()) walk(path);
      else if (!pages.has(path)) found.push(path);
    }
  };
  ["learn", "fr/cours"].forEach(walk);
  return found;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const pages = build();
  for (const [path, content] of pages) {
    mkdirSync(dirname(join(root, path)), { recursive: true });
    if (!existsSync(join(root, path)) || read(path) !== content) writeFileSync(join(root, path), content);
  }
  leftovers(pages).forEach((path) => rmSync(join(root, path)));
  console.log(`${pages.size} files`);
}
