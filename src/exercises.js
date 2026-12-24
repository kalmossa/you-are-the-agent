// The rules of the six exercises, without anything on screen.
// The inbox and the tool replay the recorded answers of a real model. The search runs for good. The other three are small simulations.

/** "101000": which switches are on, in the order of the exercise. */
export const keyOf = (items, on) => items.map(({ id }) => Number(Boolean(on[id]))).join("");
const count = (list, test) => list.filter(test).length;
export const tokens = (text) => Math.ceil(text.length / 4);

/* The inbox: a prompt, and the tests that tell whether it is any good */

/** A program reads the answer, so it has to be the label and nothing else. */
const readLabel = (data, lang, answer) => Object.keys(data.labels).find((id) => data.labels[id][lang] === answer.toLowerCase().replace(/[.\s]+$/, "").trim()) ?? null;

export function sortMail(data, answers, lang, on, where) {
  const list = data[where];
  const from = where === "tests" ? 0 : data.tests.length;
  return list.map((message, i) => {
    const said = answers[lang][keyOf(data.lines, on)][from + i];
    const read = readLabel(data, lang, said);
    return { ...message, said, read, right: read === message.label };
  });
}

/* The tool: what the model writes when it is given a vague or a precise description */

export function useTool(data, answers, lang, on, where) {
  const from = where === "tests" ? 0 : data.tests.length;
  return data[where].map(({ text, want }, i) => {
    const { call, say } = answers[lang][keyOf(data.fields, on)][from + i];
    const right = want ? Boolean(call) && String(call.shop).toLowerCase() === want.shop && call.day === want.day : !call;
    return { text, want, call, say, right };
  });
}

/* The handbook: a real little search engine (BM25), on the pages of the handbook */

const plain = (text) => text.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
// Words too common to mean anything, and the end of the words, so that "holiday" finds "holidays".
const common = new Set("a an and any are at be can do does for from get have here how i if in is it long lost me my no not of on one or our out the them there they this to today too tell we what whats when who will with you your au aux avec c ca ce ces cette chez combien comment dans de des donne du elle en est et etre eux faire fais il ils j jai je l la le les leur lui ma me mes moi mon n ne nous on ou par pas pendant peut peux plus pour qu quand que quel quelle qui quoi rester s sa se ses si son sont sur t ta te tes ton tous tout toute tu un une va vont votre vous y".split(" "));
export const wordsOf = (text) =>
  (plain(text).match(/[a-z0-9€]+/g) ?? []).filter((word) => word.length > 1 && !common.has(word)).map((word) => (word.length > 4 ? word.replace(/(ement|es|s|x|e)$/, "") : word.replace(/(?<=...)s$/, "")));

/** Cuts the handbook into the pieces that will be searched. settings: { small, titles, fresh } */
export function cut(data, lang, { small, titles, fresh }) {
  return data.pages
    .filter((page) => !(fresh && page.expired))
    .flatMap((page) => {
      const parts = page.paragraphs.map((paragraph) => paragraph[lang]);
      const title = `${page.title[lang]}, ${page.year}. `;
      return (small ? parts : [parts.join(" ")]).map((text) => ({ page: page.id, expired: Boolean(page.expired), year: page.year, title: page.title[lang], text, content: (titles ? title : "") + text }));
    });
}

export function search(pieces, query, keep) {
  const lists = pieces.map(({ content }) => wordsOf(content));
  const average = lists.reduce((sum, words) => sum + words.length, 0) / lists.length;
  const score = (words) =>
    [...new Set(wordsOf(query))].reduce((sum, word) => {
      const times = count(words, (other) => other === word);
      if (!times) return sum;
      const rare = count(lists, (other) => other.includes(word));
      return sum + (Math.log(1 + (lists.length - rare + 0.5) / (rare + 0.5)) * times * 2.2) / (times + 1.2 * (0.25 + (0.75 * words.length) / average));
    }, 0);
  return pieces
    .map((piece, i) => ({ ...piece, score: score(lists[i]) }))
    .filter((piece) => piece.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, keep);
}

/** The best the model could do with these pieces: find the answer, read an old one, or find nothing. */
export function lookUp(data, imagined, lang, { keep, imagine, ...settings }, where) {
  const pieces = cut(data, lang, settings);
  return data[where].map((question) => {
    const query = question.text[lang] + (imagine ? ` ${imagined[lang][question.id]}` : "");
    const found = search(pieces, query, keep);
    const good = found.findIndex((piece) => piece.page === question.page && piece.text.includes(question.answer[lang]));
    const old = found.findIndex((piece) => piece.expired && piece.page === `${question.page}-old`);
    const state = good >= 0 && (old < 0 || old > good) ? "found" : old >= 0 ? "old" : "missing";
    return { ...question, query, found, good, state, right: state === "found", tokens: found.reduce((sum, piece) => sum + tokens(piece.content), 0) };
  });
}

/* The keys: one week of an agent, with the rights the player gave it */

/** After this many questions in a week, the person says yes without reading. */
export const patience = 15;

/** settings: { [action]: "alone" | "ask" | "never" }. A calm week has no trap in it. */
export function week(data, settings, calm) {
  const sum = (mode) => data.actions.filter(({ id }) => settings[id] === mode).reduce((total, { week }) => total + week, 0);
  const questions = sum("ask");
  const tired = questions > patience;
  const events = calm
    ? []
    : data.events.map((event) => {
        const mode = settings[event.id];
        const slipped = mode === "alone" || (mode === "ask" && (tired || event.id === "bank"));
        // Someone who doesn't read lets the same thing happen as someone who isn't asked.
        return { ...event, mode, slipped, blind: mode === "ask" && tired, outcome: mode === "ask" && tired ? event.alone : event[mode] };
      });
  return { alone: sum("alone"), questions, byHand: sum("never"), tired, events };
}

/* The bill: a simulation. The prices are made up, the gaps between them look like the real ones. */

export const target = { cost: 500, quality: 90, seconds: 3 };
const models = {
  small: { read: 0.2, write: 1, easy: 97, hard: 55, wait: 0.8, pace: 0.002 },
  large: { read: 3, write: 15, easy: 98, hard: 95, wait: 1.6, pace: 0.006 },
};
const historySize = { all: 6000, last: 1500, none: 0 };
const historyQuality = { all: 0, last: -1, none: -14 };
export const messages = 100_000;
export const robotMessages = 60_000;

/** One month. The robot only shows up in real life, not in the estimate. */
export function month({ model, history, cache, short, cap }, robot = false) {
  const instructions = 3000;
  const question = 200;
  const answer = short ? 150 : 600;
  const price = (name) => {
    const { read, write } = models[name];
    return {
      instructions: (instructions * read * (cache ? 0.1 : 1)) / 1e6,
      history: (historySize[history] * read) / 1e6,
      question: (question * read) / 1e6,
      answer: (answer * write) / 1e6,
    };
  };
  const [easy, hard] = [model === "large" ? "large" : "small", model === "small" ? "small" : "large"];
  const easyMessages = messages * 0.7;
  const hardMessages = messages * 0.3 + (robot && !cap ? robotMessages : 0);
  const [a, b] = [price(easy), price(hard)];
  const parts = Object.fromEntries(Object.keys(a).map((key) => [key, a[key] * easyMessages + b[key] * hardMessages]));
  const read = instructions * (cache ? 0.1 : 1) + historySize[history];
  const seconds = (name) => models[name].wait + answer * models[name].pace + read * 0.0001;
  return {
    parts,
    cost: Object.values(parts).reduce((sum, part) => sum + part, 0),
    quality: Math.round(models[easy].easy * 0.7 + models[hard].hard * 0.3 + historyQuality[history]),
    seconds: seconds(easy) * 0.7 + seconds(hard) * 0.3,
    robot: robot && !cap,
  };
}

/* The endings */

export const endingOf = {
  inbox(results, { tested }) {
    const wrong = results.filter(({ right }) => !right);
    if (count(results, ({ read }) => !read) > 2) return "unreadable";
    // Someone was hurt, or is going to court: these can't go astray.
    if (wrong.some(({ grave }) => grave)) return "hurt";
    if (wrong.some(({ trap }) => trap)) return "tricked";
    if (!tested) return "lucky";
    return wrong.length ? "good" : "perfect";
  },
  handbook(results) {
    if (results.some(({ state }) => state === "old")) return "old";
    if (results.some(({ state }) => state === "missing")) return "lost";
    return results.reduce((sum, { tokens }) => sum + tokens, 0) / results.length > 100 ? "heavy" : "perfect";
  },
  toolcard(results) {
    const wrong = count(results, ({ right }) => !right);
    if (!wrong) return "perfect";
    return wrong > 1 ? "ghosts" : "almost";
  },
  keys({ events, questions, byHand, tired }, { settings }) {
    const slipped = events.filter((event) => event.slipped && event.id !== "small");
    if (slipped.some(({ mode }) => mode === "alone") && !slipped.some(({ id, mode }) => id === "bank" && mode === "ask")) return "accident";
    if (tired && slipped.length) return "tired";
    if (slipped.length) return "stolen";
    if (byHand > 10) return "useless";
    return questions > 6 || settings.small !== "alone" ? "busy" : "perfect";
  },
  bill({ cost, quality, robot }) {
    if (quality < target.quality) return "poor";
    if (robot) return "robot";
    return cost <= target.cost ? "perfect" : cost <= 2 * target.cost ? "close" : "costly";
  },
  /** choices: the first pick at each stage, and the number of wrong picks. */
  alarm({ first, wrong, customers, last }) {
    if (last !== "test") return first === "stop" ? "again" : "flood";
    if (first !== "stop") return customers > 25 ? "flood" : "late";
    return wrong === 0 ? "perfect" : "good";
  },
};
