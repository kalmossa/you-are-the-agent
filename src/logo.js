// The logo: a neon sign with the agent looking over it. Every letter is a single stroke, like a neon tube,
// so the logo needs no font and is the same everywhere.
import { drawing } from "./mascot.js";

// Drawn in a box 44 high. [width, path]
const letters = {
  A: [32, "M0 44L16 0L32 44M6 29H26"],
  E: [25, "M25 0H0V44H25M0 22H20"],
  G: [32, "M30 9C27 3 22 0 16 0C6 0 0 8 0 22C0 36 6 44 16 44C26 44 32 37 32 25H18"],
  H: [29, "M0 0V44M29 0V44M0 22H29"],
  L: [24, "M0 0V44H24"],
  N: [29, "M0 44V0L29 44V0"],
  O: [34, "M17 0C6 0 0 8 0 22C0 36 6 44 17 44C28 44 34 36 34 22C34 8 28 0 17 0Z"],
  R: [28, "M0 44V0H15C23 0 27 5 27 12C27 19 23 24 15 24H0M14 24L28 44"],
  S: [28, "M27 8C24 2 20 0 14 0C6 0 1 4 1 11C1 19 7 21 14 22C22 23 28 26 28 33C28 40 22 44 14 44C7 44 2 41 0 36"],
  T: [30, "M0 0H30M15 0V44"],
  U: [30, "M0 0V28C0 39 6 44 15 44C24 44 30 39 30 28V0"],
  Y: [30, "M0 0L15 22L30 0M15 22V44"],
  "'": [2, "M1 0V11"],
};
const gap = 14;
const wordGap = 32;

function lineOf(sentence) {
  let x = 0;
  const paths = [];
  for (const letter of sentence) {
    if (letter === " ") {
      x += wordGap - gap;
      continue;
    }
    const [width, path] = letters[letter];
    paths.push(`<path transform="translate(${x} 0)" d="${path}"/>`);
    x += width + gap;
  }
  return { width: x - gap, paths: paths.join("") };
}

const lines = { en: ["YOU ARE", "THE AGENT"], fr: ["TU ES", "L'AGENT"] };

export function logo(lang, mood = "idle") {
  const [top, bottom] = lines[lang].map(lineOf);
  const small = 0.58;
  const inside = bottom.width;
  const [w, h] = [inside + 72, 142];
  const y = 80; // where the sign starts: the agent looks over it
  const tube = (paths, color, core, width) => `<g fill="none" stroke-linecap="round" stroke-linejoin="round"><g class="glow" stroke="${color}" stroke-width="${width}">${paths}</g><g stroke="${core}" stroke-width="${width * 0.3}">${paths}</g></g>`;
  const face = w - 142;
  const hand = (x) => `<rect x="${x}" y="${y - 7}" width="17" height="21" rx="8" fill="#eef3f0" stroke="#17201e" stroke-width="3"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" class="logo mascot ${mood}" viewBox="0 0 ${w} ${y + h + 6}" aria-hidden="true">
    <g transform="translate(${face} 6)">${drawing(mood)}</g>
    <rect x="4" y="${y}" width="${w - 8}" height="${h}" rx="20" fill="#101816" stroke="#17201e" stroke-width="7"/>
    <rect class="glow" x="4" y="${y}" width="${w - 8}" height="${h}" rx="20" fill="none" stroke="#f0a92b" stroke-width="4.5"/>
    <g transform="translate(36 ${y + 24}) scale(${small})">${tube(top.paths, "#cfe0da", "#ffffff", 9)}</g>
    <g transform="translate(36 ${y + 70})">${tube(bottom.paths, "#f0a92b", "#fff0c9", 8)}</g>
    ${hand(face + 4)}${hand(face + 79)}
  </svg>`;
}

/** The small one, for the top of every page: the agent, then its name. */
export function mark(lang) {
  const [top, bottom] = lines[lang].map(lineOf);
  const paths = (line) => `<g fill="none" stroke-linecap="round" stroke-linejoin="round" stroke="currentColor">${line.paths}</g>`;
  const scale = 0.5;
  return `<svg xmlns="http://www.w3.org/2000/svg" class="mark-words" viewBox="-4 -4 ${bottom.width * scale + 8} 46" height="38" aria-hidden="true">
    <g transform="scale(${scale * 0.62})" stroke-width="10">${paths(top)}</g>
    <g transform="translate(0 19) scale(${scale})" stroke-width="8.5" class="amber">${paths(bottom)}</g></svg>`;
}
