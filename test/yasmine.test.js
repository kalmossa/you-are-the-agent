// Yasmine: her search, her relay, and what she writes on the page. The model is played by a stand-in.
import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import relay, { check, limits } from "../relay/worker.js";
import { languages } from "../scripts/course.mjs";
import { lists, measure } from "../scripts/search.mjs";
import { layout } from "../src/ask.js";
import { gather, near } from "../src/search.js";

const ORIGIN = "https://kalmossa.github.io";
const read = (path) => readFileSync(new URL(`../${path}`, import.meta.url), "utf8");
globalThis.fetch = async (url) => {
  try {
    return new Response(read(String(url).replace("https://site/", "")));
  } catch {
    return new Response("", { status: 404 });
  }
};
const says = (message) => {
  const env = { ORIGIN, SITE: "https://site/", asked: [], AI: { run: async (_, asked) => (env.asked.push(asked), { choices: [{ message }] }) } };
  return env;
};
const ask = async (env, body, more = {}) => {
  const reply = await relay.fetch(new Request("https://relay/", { method: "POST", headers: { origin: ORIGIN }, body: typeof body === "string" ? body : JSON.stringify(body), ...more }), env);
  return { status: reply.status, body: await reply.json() };
};
const question = { lang: "fr", question: "C'est quoi un token ?", passages: ["tokens#0", "tokens#1"] };

test("the search finds the right lesson", () => {
  for (const lang of languages) {
    const { found, all, lost } = measure(lang, lists.fair);
    assert.ok(found / all >= 0.85, `${lang}: ${found} of ${all}, lost: ${lost.map((one) => one[lang])}`);
    assert.ok(measure(lang, lists.seen).found >= 36, lang);
  }
});

test("a typing mistake isn't another word", () => {
  for (const [a, b] of [["embeding", "embedding"], ["agnet", "agent"], ["token", "tokem"]]) assert.ok(near(a, b) && near(b, a), a);
  assert.ok(!near("agent", "argent2") && !near("cache", "coche2"));
});

test("a question is read with what surrounds it", () => {
  const find = (words) => [{ id: `${words}#0` }];
  assert.deepEqual(gather(find, "résume cette leçon", { here: "cost", all: ["cost#0", "tokens#0", "cost#1"] }), ["cost#0", "cost#1"]);
  assert.deepEqual(gather(find, "et en Python ?", { before: "Le RAG" }), ["et en Python ?#0", "Le RAG et en Python ?#0"]);
  for (const lost of ["par quoi je commence ?", "I'm lost, where do I start?"]) assert.ok(gather(find, lost).includes("before-you-start#0"), lost);
});

test("the relay reads the passages on the site and sends back its sources", async () => {
  const env = says({ content: "[course] Un morceau de mot [1]. Inventé [7]. Deux [1, 2]." });
  const { status, body } = await ask(env, question);
  assert.equal(status, 200);
  assert.deepEqual(body, { kind: "course", text: "Un morceau de mot [1]. Inventé . Deux [1][2].", sources: { 1: "tokens#0", 2: "tokens#1" } });
  const [{ messages, tools }] = env.asked;
  assert.ok(messages[1].content.includes(JSON.parse(read("fr/cours/tokens/passages.json"))[0].text));
  assert.equal(tools.length, 1);
});

test("a chat isn't a lesson, and she remembers what was said", async () => {
  const env = says({ content: "[chat] Ça va, [chat] et toi ?" });
  const { body } = await ask(env, { ...question, page: "tokens", before: [{ question: "Salut", answer: "Salut !" }] });
  assert.deepEqual(body, { kind: "chat", text: "Ça va, et toi ?", sources: {} });
  const { messages } = env.asked[0];
  assert.deepEqual(messages.map(({ role }) => role), ["system", "user", "assistant", "user"]);
  assert.ok(messages[3].content.includes("<open_lesson>"));
  assert.equal((await ask(says({ content: "Python est un langage." }), question)).body.kind, "general");
});

test("the model can search once more, not twice", async () => {
  const call = { content: "", tool_calls: [{ function: { arguments: '{"words":"cache de prompt"}' } }] };
  assert.deepEqual((await ask(says(call), question)).body, { search: "cache de prompt" });
  const env = says(call);
  assert.equal((await ask(env, { ...question, passages: Array.from({ length: limits.first + 1 }, (_, n) => `tokens#${n}`) })).status, 502);
  assert.equal(env.asked[0].tools, undefined);
});

test("the relay refuses what doesn't come from the site or isn't a question", async () => {
  const env = says({ content: "ok" });
  assert.equal((await ask(env, question, { headers: { origin: "https://example.com" } })).status, 403);
  assert.equal((await ask(env, question, { headers: {} })).status, 403);
  for (const wrong of ["{", "null", "x".repeat(5000)]) assert.ok((await ask(env, wrong)).status >= 400);
  for (const change of [{ lang: "constructor" }, { question: "" }, { question: "x".repeat(401) }, { question: 3 }, { before: {} }, { before: [{ question: "a" }] }, { before: Array(4).fill({ question: "a", answer: "b" }) }, { page: "../x" }, { passages: ["../../secret#1"] }, { passages: ["https://example.com/#1"] }, { passages: Array(13).fill("tokens#1") }, { passages: "tokens#1" }]) assert.throws(() => check({ ...question, ...change }), { status: 400 }, JSON.stringify(change));
  assert.equal((await ask({ ...env, VISITOR: { limit: async () => ({ success: false }) } }, question)).status, 429);
  assert.equal(env.asked.length, 0);
  assert.equal((await ask({ ...env, AI: { run: async () => { throw new Error("free share used up"); } } }, question)).status, 503);
});

test("what the model writes can't put its own page on the page", () => {
  const html = layout('**Bien** `<b>` <img src=x onerror=alert(1)> [1] [9]\n- un\n- deux\n[x](javascript:alert(1))', { 1: { href: "/fr/cours/tokens/", title: '"><script>', n: 1 } });
  assert.ok(!/<(img|script|b)\b/.test(html), html);
  assert.ok(html.includes("<strong>Bien</strong>") && html.includes("<ul><li>un</li><li>deux</li></ul>") && html.includes('href="/fr/cours/tokens/"') && !html.includes("[9]") && !html.includes('href="javascript'));
});
