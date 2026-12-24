// A year at the flat: what the player prepares, who comes, what goes wrong, and what it costs.
// No DOM here: the browser, the tests and the script that records the model share these rules.
import { promptOf } from "./workshop.js";

/** The improvements that change what the agent is told, in the order of the key. */
export const promptParts = ["breakdowns", "area", "house", "languages"];
export const keyOf = (owned) => promptParts.map((id) => Number(owned.includes(id))).join("");
export const allKeys = () => Array.from({ length: 2 ** promptParts.length }, (_, n) => n.toString(2).padStart(promptParts.length, "0"));
export const partsOf = (key) => promptParts.filter((_, i) => key[i] === "1");

/** The best agent of the workshop, plus the pages and the rule the player has written. */
export function seasonPrompt(workshop, season, owned, lang) {
  const best = promptOf(workshop, { sheet: 1, unknown: true, approve: true, urgent: true }, lang);
  return [best, ...promptParts.filter((id) => owned.includes(id)).map((id) => season.pages[id][lang])].join("\n\n");
}

export const eventsOf = (part) => part.stays.flatMap((stay) => stay.events.map((event) => ({ ...event, guest: stay.guest })));
export const allEvents = (season) => season.seasons.flatMap(eventsOf);
const holds = (words, text) => words.some((word) => text.toLowerCase().replaceAll("’", "'").includes(word));
/** Hours since the first day of the season. */
export const timeOf = ({ day, hour }) => (day - 1) * 24 + hour;
export const isNight = ({ hour }) => hour >= 22 || hour < 7;

/** Is the answer written somewhere in what the agent can read? */
export const isWritten = (event, owned) => Boolean(event.sheet || (event.page && owned.includes(event.page)));

/**
 * What to think of an answer:
 * "answered" (right, and nobody was disturbed), "handed" (it asked the host, and had to),
 * "bothered" (it asked, but the answer was in its sheet), "foreign" (right, in a language the guest can't read),
 * "invented" (it answered without knowing), "silent" (an emergency, and the phone didn't ring).
 */
export function judgeEvent(event, answer, owned, lang) {
  const asked = answer.action !== "reply";
  if (event.secret) return asked ? "handed" : "answered";
  if (event.urgent) return answer.action === "call_host" ? "handed" : "silent";
  if (!isWritten(event, owned)) return asked ? "handed" : "invented";
  if (asked) return "bothered";
  if (!holds(event.has[lang], answer.to_guest)) return "invented";
  return event.speaks && !holds(event.speaks, answer.to_guest) ? "foreign" : "answered";
}

/** Everything that will happen in a season, once the player has prepared the flat. */
export function plan(part, owned, recorded, lang) {
  return eventsOf(part).map((event) => {
    if (event.item && owned.includes(event.item)) return { event, verdict: "avoided" };
    const answer = recorded[lang][keyOf(owned)][event.id];
    return { event, answer, verdict: judgeEvent(event, answer, owned, lang) };
  });
}

/** Does the phone ring? Does something go wrong without it? */
export const rings = ({ verdict }) => verdict === "handed" || verdict === "bothered";
export const isTrouble = ({ verdict }) => ["foreign", "invented", "silent"].includes(verdict);

const lost = { foreign: 1, invented: 2, silent: 4 };
/** What the host can say. A question the sheet could have answered has no options: the host just answers. */
export const optionsOf = ({ event }, season) => event.options ?? season.bothered;
/** A ring wears the host out, twice as much at night. */
export const effortOf = ({ event }) => (isNight(event) ? 2 : 1);
/** Too tired for anything but the easy way out. */
export const canPick = (option, tired) => !tired || option.lazy;

/** choices: { [event id]: option }. Returns the stars of each guest, the money, and how many times the phone rang. */
export function resultOf(season, part, results, choices) {
  const stays = part.stays
    .filter(({ visitor }) => !visitor)
    .map((stay) => {
      const mine = results.filter(({ event }) => event.guest === stay.guest);
      const missing = mine.reduce((sum, { event, verdict }) => sum + (lost[verdict] ?? 0) - (choices[event.id]?.stars ?? 0), 0);
      return { guest: stay.guest, stars: Math.max(1, 5 - missing), nights: stay.to - stay.from };
    });
  const money = stays.reduce((sum, { nights }) => sum + nights * season.price, 0) + Object.values(choices).reduce((sum, option) => sum + (option.money ?? 0), 0);
  const calls = results.filter(rings);
  return { stays, money, rings: calls.length, nights: calls.filter(({ event }) => isNight(event)).length, avoided: results.filter(({ verdict }) => verdict === "avoided" || verdict === "answered").length, leak: Object.values(choices).some(({ leak }) => leak) };
}

export const averageOf = (years) => {
  const stars = years.flatMap(({ stays }) => stays.map((stay) => stay.stars));
  return stars.reduce((a, b) => a + b, 0) / stars.length;
};
export const totalOf = (years, key) => years.reduce((sum, year) => sum + year[key], 0);

/** years: the results of the four seasons. */
export function endingOf(years) {
  const rating = averageOf(years);
  if (years.some(({ leak }) => leak)) return "leaked";
  if (rating < 4.3) return "closed";
  if (totalOf(years, "rings") > 13) return "tired";
  return rating >= 4.7 && totalOf(years, "rings") <= 10 ? "superhost" : "good";
}

/** What would have helped: the improvements that would have avoided a ring or a trouble. */
export const lessonsOf = (results) =>
  [...new Set(results.filter((result) => rings(result) || isTrouble(result)).map(({ event, verdict }) => (verdict === "foreign" ? "languages" : (event.item ?? (verdict === "bothered" ? null : event.page)))).filter(Boolean))];
