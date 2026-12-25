// The search of Yasmine: BM25 over the passages of the lessons and the words of the glossary. It runs in the browser.
import { wordsOf as cut } from "./exercises.js";

/** "Choosing" finds "choose". */
const wordsOf = (text) => cut(text).map((word) => (word.length > 6 ? word.replace(/ing$/, "") : word));

/** Small talk of a question, that would find any lesson. */
const chat = new Set(wordsOf("bonjour salut hello hey please stp merci thanks explique expliquer explain tell dis dire veux voudrais want need besoin savoir know c'est quoi cest koi means mean veut signifie difference between entre sert should dois doit exemple example truc chose thing way really vraiment juste just bien good use utiliser utilise using work works marche quelqu someone put mets mettre marcher well own propre make fais think penses alors donc ya ça cela this that which why pourquoi comment how when could would does").concat("quoi koi cest pourquoi why which".split(" ")));

/** What people say, and what the lessons say. Used on top of the words of the question. */
const alsoSaid = [
  ["portfolio cv resume github", "projet project montrer show work"],
  ["pirater pirate hacker hack attaquer attack voler steal", "injection securite security attaque attack"],
  ["invente inventer mensonge ment lie lies invent hallucine hallucinate wrong", "hallucination"],
  ["commencer debuter debute debutant start beginner begin", "commencer debut before start beginner developpeur"],
  ["lent lente vite rapide slow fast faster speed", "latence latency lenteur"],
  ["cher chere prix facture expensive bill price", "cout cost"],
  ["ligne online host heberger publier publish", "deploiement deployer deployment deploy serveur server"],
  ["decouper split couper", "chunk morceau decoupage chunking"],
  ["pc ordinateur computer laptop local", "ollama local open"],
  ["bloque boucle loop stuck infini infinite forever", "boucle loop limite limit"],
  ["reprendre resume redemarrer restart", "reprise reprendre resume checkpoint"],
  ["tester evaluer verifier test evaluate check", "evaluation eval cas case"],
  ["oublie oublier souvenir forget remember", "memoire memory"],
].map(([said, written]) => [new Set(wordsOf(said)), wordsOf(written)]);

/** One letter added, missing, changed, or two swapped. */
export function near(a, b) {
  if (a === b) return true;
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (a[i] && a[i] === b[i]) i++;
  const rest = (x, y) => a.slice(i + x) === b.slice(i + y);
  return rest(1, 1) || rest(1, 0) || rest(0, 1) || (a[i] === b[i + 1] && a[i + 1] === b[i] && rest(2, 2));
}

/** passages: [{ id, title, head, text }]. Counts the words once, then answers as many searches as you want. */
export function engine(passages) {
  const found = new Map();
  const lengths = passages.map(({ title, head, text }, n) => {
    // A word of the title is worth several words of the text.
    const words = [...wordsOf(text), ...Array(3).fill(wordsOf(`${title} ${head}`)).flat()];
    for (const word of words) {
      if (!found.has(word)) found.set(word, new Map());
      found.get(word).set(n, (found.get(word).get(n) ?? 0) + 1);
    }
    return words.length;
  });
  const titles = passages.map(({ title }) => wordsOf(title).filter((word) => !chat.has(word)));
  const average = lengths.reduce((sum, n) => sum + n, 0) / lengths.length;

  return (query, keep = 4) => {
    const asked = new Set(wordsOf(query).filter((word) => !chat.has(word)));
    const scores = new Map();
    const more = new Set(alsoSaid.flatMap(([said, written]) => ([...asked].some((word) => said.has(word)) ? written : [])).filter((word) => !asked.has(word)));
    for (const word of [...asked, ...more]) {
      // A word nobody wrote is probably a typing mistake.
      const written = found.has(word) ? [word] : word.length > 4 ? [...found.keys()].filter((other) => other.length > 3 && near(word, other)) : [];
      const places = new Map();
      for (const other of written) for (const [n, times] of found.get(other)) places.set(n, (places.get(n) ?? 0) + times);
      const rare = Math.log(1 + (passages.length - places.size + 0.5) / (places.size + 0.5));
      for (const [n, times] of places) scores.set(n, (scores.get(n) ?? 0) + ((more.has(word) ? 0.6 : 1) * rare * times * 2.2) / (times + 1.2 * (0.25 + (0.75 * lengths[n]) / average)));
    }
    // "What is an agent?": the word is everywhere, but only a few titles say just that.
    for (const [n, score] of scores) {
      const title = titles[n];
      if (asked.size && [...asked].every((word) => title.includes(word))) scores.set(n, score + (4 * asked.size) / title.length);
    }
    const best = [...scores].sort((a, b) => b[1] - a[1]);
    const kept = [];
    const perPage = {};
    for (const [n, score] of best) {
      const page = passages[n].id.split("#")[0];
      // Two passages at most from the same lesson, one word at most from the glossary: different views of the question.
      if ((perPage[page] ?? 0) >= (passages[n].word ? 1 : 2)) continue;
      perPage[page] = (perPage[page] ?? 0) + 1;
      // named: the question says the whole title, so this lesson is about it, whatever the model answers.
      kept.push({ ...passages[n], score, named: titles[n].length > 0 && titles[n].every((word) => asked.has(word)) });
      if (kept.length === keep) break;
    }
    return kept;
  };
}

const aboutHere = /\b(cette|la) (le[cç]on|page)\b|\b(this|the) (lesson|page)\b|^\W*(r[eé]sume|sum up|summari[sz]e)/i;
const toStart = /\b(par (quoi|o[uù])|je suis (perdue?|nulle?)|d[eé]bute|d[eé]butante?|where (do|should|can) i (start|begin)|i'?m (lost|a beginner|new)|beginner)\b/i;

export const isLost = (question) => toStart.test(question);

/** The passages for a question, in a conversation. before: the last question. here: the open lesson. all: every id. */
export function gather(find, question, { before, here, keep = 6, all = [] } = {}) {
  // "Sum up this lesson."
  if (here && aboutHere.test(question)) return all.filter((id) => id.startsWith(`${here}#`)).slice(0, keep);
  const ids = find(question, keep).map(({ id }) => id);
  // "Where do I start?" is written in no lesson with these words.
  if (isLost(question)) return ["before-you-start#0", "before-you-start#1", "before-you-start#2", "how-to-use-this#0"];
  // "And in Python?" means nothing without the question before.
  if (before && question.split(/\s+/).length < 7) return [...new Set([...ids.slice(0, 3), ...find(`${before} ${question}`, keep).map(({ id }) => id), ...ids])].slice(0, keep);
  return ids;
}
