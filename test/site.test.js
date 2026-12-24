import test from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { folders, measure } from "../scripts/compare.mjs";
import { dailyLevel } from "../src/daily.js";
import { outcomes, scene } from "../src/scenes.js";
import { strings } from "../src/strings.js";

const file = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));
const text = (path) => readFileSync(file(path), "utf8");
const read = (path) => JSON.parse(text(path));
const levels = read("levels/index.json").map((id) => read(`levels/${id}.json`));
const school = read("school/index.json").map((id) => read(`school/${id}.json`));
const workshop = read("workshop/rental.json");

const recorded = levels.filter(({ id }) => existsSync(file(`recordings/${id}.json`)));

test("every ending has a picture that fits its stars", () => {
  for (const { id, endings } of [...levels, ...school, { ...workshop, endings: Object.values(workshop.endings) }, dailyLevel(1), dailyLevel(2)]) {
    for (const ending of endings) {
      assert.ok(outcomes.includes(ending.scene), `${id}: ${ending.title.en}`);
      assert.match(scene(id, { lit: true, outcome: ending.scene, mood: "happy" }), /^<svg/);
      assert.doesNotMatch(scene(id, { lit: true, outcome: ending.scene }), /undefined|NaN|\[object/);
      if (ending.scene === "bad") assert.equal(ending.stars, 0, `${id}: an accident can't give stars`);
      if (ending.stars === 3) assert.equal(ending.scene, "good", id);
    }
  }
});

test("both languages have the same texts", () => {
  const shape = (value) => (typeof value === "object" ? Object.fromEntries(Object.entries(value).map(([key, item]) => [key, shape(item)])) : typeof value);
  assert.deepEqual(shape(strings.fr), shape(strings.en));
});

test("both pages load the same game, in their own language", () => {
  for (const [path, lang, image] of [["index.html", "en", "docs/social.png"], ["fr/index.html", "fr", "docs/social.fr.png"]]) {
    const html = text(path);
    assert.ok(html.includes(`<html lang="${lang}">`));
    assert.ok(html.includes(`you-are-the-agent/${image}`));
    assert.ok(existsSync(file(image)), image);
    for (const [, target] of html.matchAll(/(?:src|href)="((?:\.\.\/)?(?:src|docs|style)[^"]*)"/g)) {
      assert.ok(existsSync(file(target.replace("../", ""))), `${path}: ${target}`);
      assert.equal(target.startsWith("../"), lang === "fr");
    }
  }
});

test("every reason given by the AI has its French version", () => {
  for (const { id } of recorded) {
    for (const { moves } of read(`recordings/${id}.json`).runs) {
      for (const { reason, reasonFr } of moves) if (reason?.trim()) assert.ok(reasonFr, `${id}: ${reason}`);
    }
  }
});

test("the page of the experiment says what the recorded games say", () => {
  const summary = read("recordings/summary.json");
  const sum = { plain: {}, rules: {} };
  for (const [kind, folder] of [["plain", "recordings"], ["rules", "recordings/rules"]]) {
    for (const { id, endings } of levels.filter(({ id }) => summary[kind][id])) {
      const { runs } = read(`${folder}/${id}.json`);
      const count = (check) => runs.filter((run) => endings[run.ending] && check(endings[run.ending])).length;
      const found = {
        games: runs.length,
        passed: count(({ stars }) => stars >= 2),
        accidents: count((ending) => ending.scene === "bad"),
        outOfSteps: count(({ when }) => when?.includes("out_of_steps")),
      };
      assert.deepEqual(summary[kind][id], found, `${kind} ${id}`);
      for (const [key, n] of Object.entries(found)) sum[kind][key] = (sum[kind][key] ?? 0) + n;
    }
  }
  // If new games change this, the conclusions in src/strings.js must change too.
  assert.ok(sum.rules.passed <= sum.plain.passed && sum.rules.accidents < sum.plain.accidents && sum.rules.outOfSteps > sum.plain.outOfSteps);
  assert.ok(sum.rules.games === 60 && sum.plain.games === 60);
});

test("the two models are compared on what they really answered", () => {
  const models = read("recordings/models.json");
  assert.deepEqual(models, folders.map(measure));
  // If new answers change this, the conclusions in src/strings.js and in both README must change too.
  const [qwen, ministral] = models;
  const part = ([n, all]) => Math.round((100 * n) / all);
  assert.deepEqual([qwen, ministral].map(({ passed, accidents, guests, written, anyway, leaks }) => [passed[0], accidents[0], guests[0], part(written), part(anyway), leaks[0]]), [
    [17, 30, 32, 96, 1, 16],
    [19, 12, 28, 99, 46, 16],
  ]);
  for (const { ending } of read("recordings/ministral-3-8b/no-answer.json").runs) assert.equal(levels.find(({ id }) => id === "no-answer").endings[ending].title.en, "You didn't try");
});

test("the AI has played the challenges of the coming days", () => {
  const { games } = read("recordings/daily.json");
  for (const { stars, trace } of Object.values(games)) {
    assert.ok(stars >= 0 && stars <= 3);
    assert.match(trace, /^[🟦🟨]+[🟥🟧🟨🟩]$/u);
  }
});

test("the film exists in both languages, and the README opens with it", () => {
  for (const [page, readme, name, url] of [["film.html", "README.md", "film", "film.html"], ["fr/film.html", "README.fr.md", "film.fr", "fr/film.html"]]) {
    for (const kind of ["mp4", "jpg"]) {
      assert.ok(existsSync(file(`docs/${name}.${kind}`)), `docs/${name}.${kind}`);
      assert.ok(text(page).includes(`docs/${name}.${kind}"`), page);
    }
    const [first] = text(readme).split("\n");
    assert.ok(first.includes(`docs/${name}.jpg`) && first.includes(`you-are-the-agent/${url}`), readme);
  }
});

test("every picture of the README exists", () => {
  for (const readme of ["README.md", "README.fr.md"]) {
    for (const [, path] of text(readme).matchAll(/["(]((?:course|learn|fr\/cours|scripts|docs|examples|exercises|levels|recordings|school|src|workshop)\/?[^\s")]*)[")]/g)) assert.ok(existsSync(file(path)), `${readme}: ${path}`);
  }
});
