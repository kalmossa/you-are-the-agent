// The course: what is written in course/, and the pages made from it.
import test from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { posix } from "node:path";
import { fileURLToPath } from "node:url";
import { allLessons, build, chapters, exam, languages, leftovers, readInterview, readLessons } from "../scripts/course.mjs";
import { words } from "../src/course-words.js";
import { names as demos } from "../src/demos.js";

const file = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const text = (path) => readFileSync(file(path), "utf8").replace(/\r/g, "");
const read = (path) => JSON.parse(text(path));
const lessons = Object.fromEntries(languages.map((lang) => [lang, readLessons(lang)]));
const pages = build();
const html = [...pages].filter(([path]) => path.endsWith(".html"));

test("the pages are the ones the sources give", () => {
  for (const [path, content] of pages) assert.ok(existsSync(file(path)) && text(path) === content, `${path} is old: run node scripts/course.mjs`);
  assert.deepEqual(leftovers(pages), []);
});

test("each chapter is in one part, in the same order", () => {
  assert.deepEqual(read("course/parts.json").flatMap((part) => part.chapters), chapters.map(({ id }) => id));
});

test("the course covers the whole roadmap", () => {
  const covered = new Set(allLessons.flatMap(({ covers }) => covers));
  assert.deepEqual(read("course/roadmap.json").topics.filter((topic) => !covered.has(topic)), []);
  for (const path of ["learn/roadmap/index.html", "fr/cours/roadmap/index.html"]) {
    const shown = [...pages.get(path).matchAll(/<dd>(.*?)<\/dd>/g)].flatMap(([, names]) => names.split(" · "));
    assert.equal(shown.length, read("course/roadmap.json").topics.length, path);
  }
});

test("both languages say the same things in the same order", () => {
  const count = (source, pattern) => (source.match(pattern) ?? []).length;
  const shape = ({ text: body, quiz }) => ({
    titles: count(body, /^## /gm),
    blocks: (body.match(/^```.*$/gm) ?? []).join(),
    inserts: (body.match(/^(@[a-z]+ ?[a-z_.]*|![a-z]+)/gm) ?? []).join(),
    rows: count(body, /^\|/gm),
    links: (body.match(/\[\[[a-z0-9-]+/g) ?? []).sort().join(),
    quiz: quiz.map(({ answers }) => answers.map(({ right }) => Number(Boolean(right))).join("")).join(),
  });
  for (const { id } of allLessons) assert.deepEqual(shape(lessons.fr[id]), shape(lessons.en[id]), id);
  const interview = (lang) => readInterview(lang).map(({ id, questions }) => [id, questions.map(({ level, lesson, points }) => [level, lesson, points.length])]);
  assert.deepEqual(interview("fr"), interview("en"));
  for (const name of ["cases", "bugs"]) {
    const outline = (lang) => [text(`course/${lang}/${name}.md`).match(/^# [a-z0-9-]+$/gm), count(text(`course/${lang}/${name}.md`), /^(## |```|=+$)/gm)];
    assert.deepEqual(outline("fr"), outline("en"), name);
  }
  const keys = (value) => (value && typeof value === "object" ? Object.fromEntries(Object.entries(value).map(([key, item]) => [key, keys(item)])) : typeof value);
  assert.deepEqual(keys(words.fr), keys(words.en));
});

test("every question has three answers, one of them right, and a reason for each", () => {
  for (const lang of languages) {
    for (const { id, quiz } of Object.values(lessons[lang])) {
      assert.equal(quiz.length, 3, `${lang} ${id}`);
      for (const { ask, answers } of quiz) {
        assert.equal(answers.length, 3, `${lang} ${id}: ${ask}`);
        assert.equal(answers.filter(({ right }) => right).length, 1, `${lang} ${id}: ${ask}`);
        for (const { text: answer, why } of answers) assert.ok(answer && why, `${lang} ${id}: ${ask}`);
      }
    }
    for (const { questions } of readInterview(lang)) for (const { ask, level, lesson, points, sample, flag } of questions) assert.ok(level in words[lang].levels && lessons[lang][lesson] && points.length > 2 && sample && flag, `${lang}: ${ask}`);
  }
  assert.ok(exam.questions <= allLessons.length);
});

test("the right answer doesn't stand out by its place", () => {
  const places = [0, 0, 0];
  for (const { questions } of [read("learn/questions.json"), read("fr/cours/questions.json")]) for (const { answers } of questions) places[answers.findIndex(({ right }) => right)]++;
  for (const n of places) assert.ok(n > 150 && n < 235, places.join());
});

test("what the course points to exists", () => {
  const playable = [...read("school/index.json"), ...read("levels/index.json"), ...read("exercises/index.json"), "rental"];
  for (const { id, play } of allLessons) if (play) assert.ok(playable.includes(play), `${id}: ${play}`);
  const used = new Set([...pages.values()].flatMap((page) => [...page.matchAll(/data-demo="([a-z]+)"/g)].map(([, name]) => name)));
  assert.deepEqual([...used].sort(), [...demos].sort());
  for (const term of read("course/glossary.json")) assert.ok(lessons.en[term.lesson] && term.en.word && term.en.means && term.fr.word && term.fr.means, term.id);

  for (const [path, page] of html) {
    assert.doesNotMatch(page.replace(/<pre[\s\S]*?<\/pre>/g, ""), /undefined|NaN|\[object|\[\[|\]\]/, path);
    for (const [, target] of page.matchAll(/(?:href|src)="([^"#]+)(?:#[^"]*)?"/g)) {
      if (/^(https?:|mailto:)/.test(target)) continue;
      const found = posix.join(posix.dirname(path), target);
      assert.ok(pages.has(found) || pages.has(posix.join(found, "index.html")) || existsSync(file(found)), `${path}: ${target}`);
    }
    const image = page.match(/og:image" content="https:\/\/kalmossa\.github\.io\/you-are-the-agent\/([^"]+)"/)[1];
    assert.ok(existsSync(file(image)), `${path}: ${image}`);
  }
});

test("every lesson sends to other sites, and the page of links has them all", () => {
  for (const [lang, path] of [["en", "learn/resources/index.html"], ["fr", "fr/cours/ressources/index.html"]]) {
    const page = pages.get(path);
    for (const { id } of allLessons) {
      const links = [...lessons[lang][id].text.matchAll(/\]\((https?:[^)\s]+)\)/g)].map(([, link]) => link);
      assert.ok(links.length > 2, `${lang} ${id}: ${links.length} link`);
      for (const link of lessons[lang][id].text.split(/^@links$/m)[1].matchAll(/\]\((https?:[^)\s]+)\)/g)) assert.ok(page.includes(`href="${link[1].replace(/&/g, "&amp;")}"`), `${id}: ${link[1]}`);
    }
  }
  for (const { id, title, about, links } of read("course/resources.json")) {
    assert.ok(id && title.en && title.fr && about.en && about.fr);
    for (const one of links) assert.ok(one.name && one.en && one.fr && one.url.startsWith("https://"), one.name);
    assert.equal(new Set(links.map(({ url }) => url)).size, links.length, id);
  }
});

test("the READMEs give the real figures", () => {
  const python = readdirSync(file("course/code")).filter((name) => name.endsWith(".py")).length;
  const asked = readInterview("en").flatMap(({ questions }) => questions).length;
  for (const [path, page, name] of [["README.md", "index.html", ["short lessons", "Python files", "questions, by chapter", "questions\\s+from junior", "words, each", "topics"]], ["README.fr.md", "fr/index.html", ["leçons courtes", "fichiers Python", "questions, par chapitre", "questions de débutant", "mots, chacun", "sujets"]]]) {
    const figures = [allLessons.length, python, 3 * allLessons.length, asked, read("course/glossary.json").length, read("course/roadmap.json").topics.length];
    figures.forEach((n, i) => assert.match(text(path), new RegExp(`\\b${n} ${name[i]}`), `${path}: ${n} ${name[i]}`));
    chapters.forEach((chapter, i) => assert.match(text(path), new RegExp(`^\\| \\[${i + 1}\\. .*\\| ${chapter.lessons.length} \\|`, "m"), `${path}: ${chapter.id}`));
    assert.match(text(page), new RegExp(`${allLessons.length} ${name[0]}`), page);
  }
});

test("each page has its own title, a description and one main heading", () => {
  const titles = new Set();
  for (const [path, page] of html) {
    const title = page.match(/<title>(.*?)<\/title>/)[1];
    assert.ok(!titles.has(title), `${path}: ${title}`);
    titles.add(title);
    assert.ok(page.match(/<meta name="description" content="(.*?)"/)[1].length > 40, path);
    assert.equal(page.match(/<h1/g).length, 1, path);
  }
  assert.equal(chapters.length, 13);
});

test("the examples in Python can at least be read by Python", (t) => {
  const files = readdirSync(file("course/code")).filter((name) => name.endsWith(".py")).map((name) => file(`course/code/${name}`));
  const check = "import ast, sys\nfor path in sys.argv[1:]: ast.parse(open(path, encoding='utf8').read(), path)";
  const python = ["python3", "python"].find((name) => spawnSync(name, ["-c", "print(1)"]).status === 0);
  if (!python) return t.skip("no Python here");
  const { status, stderr } = spawnSync(python, ["-c", check, ...files], { encoding: "utf8" });
  assert.equal(status, 0, stderr);
});
