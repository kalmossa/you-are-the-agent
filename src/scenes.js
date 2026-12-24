// The rooms of the building, one per mission. At night only the agent's screen is lit.
// When a mission is over, the lights come on and show what really happened.
import { drawing } from "./mascot.js";

const ink = "#17201e";
const paper = "#f4f1e8";
const amber = "#f0a92b";
const light = "#ffd98c";
const blue = "#3a6fd8";
const sky = "#a9c4f2";
const green = "#4f9b78";
const mint = "#bfe0cd";
const red = "#d9694f";
const pink = "#f3b9a4";
const wood = "#b0764a";
const bark = "#7f4f30";
const steel = "#8fa19b";

const box = (x, y, w, h, fill, radius = 0, more = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" fill="${fill}" ${more}/>`;
const dot = (x, y, r, fill) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const shape = (d, fill) => `<path d="${d}" fill="${fill}"/>`;
const line = (d, color = ink, width = 4) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
const at = (x, y, content, scale = 1, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${scale})">${content}</g>`;
const label = (x, y, text, size = 18, fill = ink) =>
  `<text x="${x}" y="${y}" font-size="${size}" font-weight="800" text-anchor="middle" fill="${fill}" font-family="Atkinson Hyperlegible Next, sans-serif">${text}</text>`;
const halo = (x, y, r) => `<circle class="halo" cx="${x}" cy="${y}" r="${r}" fill="url(#glow)"/>`;
const tick = (x, y, scale = 1) => at(x, y, dot(0, 0, 13, green) + line("M-6 0l4.5 5l8-9.5", "#fff", 3.5), scale);
const cross = (x, y, scale = 1) => at(x, y, dot(0, 0, 13, "#b93a26") + line("M-5 -5l10 10M5 -5l-10 10", "#fff", 3.5), scale);

const room = (wall, floor) =>
  box(0, 0, 480, 300, wall) + box(0, 236, 480, 64, floor) + box(0, 230, 480, 7, "#00000022") + shape("M0 0h480v26q-240 26-480 0z", "#ffffff14");
const lamp = (x, drop, color) =>
  line(`M${x} 0v${drop}`, ink, 2.5) + shape(`M${x - 26} ${drop + 22}q4-24 26-24t26 24z`, color) + shape(`M${x - 9} ${drop + 22}h18a9 9 0 0 1-18 0z`, light);
const desk = (x, y, w, color = wood, dark = bark) => box(x + 10, y + 8, 9, 270 - y, dark) + box(x + w - 19, y + 8, 9, 270 - y, dark) + box(x, y, w, 11, color, 3);

/** The agent is the screen on the desk. (x, y) is where the screen stands. */
const screen = (x, y, mood, scale = 0.86) =>
  halo(x, y - 40, 118) + shape(`M${x - 20} ${y}q2-7 12-8v-12h16v12q10 1 12 8z`, ink) + at(x - 50 * scale, y - 90 * scale, drawing(mood), scale);

const hairs = {
  bun: (color) => dot(0, -168, 9, color) + shape("M-21 -141q-3-24 21-25t21 25q-7-12-21-13t-21 13z", color),
  short: (color) => shape("M-21 -143q-3-24 21-24t21 24q-3-9-9-12q-14 5-26-1q-5 4-7 13z", color),
  long: (color) => shape("M-22 -112q-6-55 22-55t22 55h-9v-33q-13-1-20-9q-3 9-7 11v31z", color),
  curly: (color) => [-17, -9, 0, 9, 17].map((x, i) => dot(x, -156 - [0, 6, 8, 6, 0][i], 9, color)).join("") + dot(-20, -146, 6, color) + dot(20, -146, 6, color),
  grey: (color) => shape("M-21 -143q-3-24 21-24t21 24q-6-8-21-8t-21 8z", color) + shape("M-13 -131q13-7 26 0q-2 15-13 15t-13-15z", color),
  hat: () => box(-27, -159, 54, 6, ink, 3) + shape("M-17 -158l3-21h28l3 21z", ink) + box(-17, -163, 34, 4, red),
};
const arms = {
  down: ["M-22 -104q-9 22-6 42", "M22 -104q9 22 6 42"],
  cheeks: ["M-22 -104q-22 0-13-28", "M22 -104q22 0 13-28"],
  up: ["M-22 -104q-20-10-19-42", "M22 -104q20-10 19-42"],
  wave: ["M-22 -104q-9 22-6 42", "M22 -104q20-8 21-38"],
  hold: ["M-22 -104q-8 26 12 30", "M22 -104q8 26-12 30"],
};
const hands = { down: [-28, -60, 28, -60], cheeks: [-20, -134, 20, -134], up: [-41, -148, 41, -148], wave: [-28, -60, 43, -144], hold: [-10, -74, 10, -74] };
const mouths = {
  happy: shape("M-7 -134h14q-1 8-7 8t-7-8z", ink),
  sad: line("M-6 -129q6-6 12 0", ink, 2.5),
  shocked: `<ellipse cx="0" cy="-130" rx="4" ry="5" fill="${ink}"/>`,
  sly: line("M-6 -132q8 5 13-2", ink, 2.5),
};

/** A person standing at (x, y). */
function person(x, y, { skin, hair, hairColor = ink, top, legs = "#33443f", pose = "down", mood = "happy", extra = "", scale = 0.86 }) {
  const [left, right] = arms[pose];
  const [lx, ly, rx, ry] = hands[pose];
  const front = pose === "hold" || pose === "cheeks";
  const armsHtml = line(left, top, 12) + line(right, top, 12) + dot(lx, ly, 7, skin) + dot(rx, ry, 7, skin);
  return at(
    x,
    y,
    `<g class="person">${box(-17, -60, 14, 58, legs, 4)}${box(3, -60, 14, 58, legs, 4)}
      ${shape("M-22 0q0-8 9-8h10v8zM22 0q0-8-9-8h-10v8z", ink)}
      ${front ? "" : armsHtml}
      ${shape("M-25 -52v-52q0-15 15-15h20q15 0 15 15v52z", top)}
      ${box(-6, -126, 12, 13, skin)}${dot(0, -143, 21, skin)}
      ${dot(-7, -143, 2.4, ink)}${dot(7, -143, 2.4, ink)}${mouths[mood]}
      ${hairs[hair](hairColor)}${extra}${front ? armsHtml : ""}</g>`,
    scale,
  );
}

const cast = {
  maya: { skin: "#c98d63", hair: "bun", hairColor: "#2b2220", top: amber },
  karim: { skin: "#d9a57c", hair: "grey", hairColor: "#4a3a31", top: "#2f5d7c" },
  nora: { skin: "#f0c4a4", hair: "long", hairColor: "#b5532f", top: green },
  leo: { skin: "#8a5a3c", hair: "curly", hairColor: "#241c1a", top: amber },
  sam: { skin: "#f0c4a4", hair: "short", hairColor: "#d8a13a", top: blue },
  paul: { skin: "#f0c4a4", hair: "short", hairColor: "#6b4630", top: red },
  victor: { skin: "#f0c4a4", hair: "hat", top: "#4b4458", extra: line("M-9 -136q4-4 9 0q5-4 9 0", ink, 3.5) },
  olga: { skin: "#f0c4a4", hair: "long", hairColor: "#dfe5e2", top: "#7a4a63" },
  kenza: { skin: "#d9a57c", hair: "short", hairColor: "#241c1a", top: "#2f5d7c", extra: shape("M-22 -152q2-16 22-16t22 16z", amber) + box(8, -154, 22, 5, amber, 2) },
  iris: { skin: "#8a5a3c", hair: "curly", hairColor: "#241c1a", top: red },
};
const who = (name, x, y, more = {}) => person(x, y, { ...cast[name], ...more });

const mug = (x, y, color, scale = 1) => at(x, y, line("M9 -14q10 0 8 7t-9 6", color, 3.5) + shape("M-10 -20h20v16q0 4-4 4h-12q-4 0-4-4z", color) + box(-10, -20, 20, 4, "#ffffff55"), scale);
const parcel = (x, y, w, h) => box(x, y, w, h, "#c99763", 2) + box(x + w / 2 - 5, y, 10, h, "#e8cfa4") + box(x, y, w, 4, "#00000018");
const sheet = (x, y, content = "", turn = 0, scale = 1) => at(x, y, box(-24, -31, 48, 62, paper, 3) + box(-16, -21, 22, 4, steel, 2) + box(-16, -12, 32, 3, "#cbd6d1", 1) + box(-16, -5, 32, 3, "#cbd6d1", 1) + content, scale, turn);
const coin = (x, y, r = 9) => dot(x, y, r, amber) + dot(x, y, r * 0.66, light);
const plate = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="22" ry="6" fill="#fff"/><ellipse cx="${x}" cy="${y}" rx="13" ry="3.5" fill="#dfe8e4"/>`;
const glass = (x, y) => shape(`M${x - 5} ${y - 18}h10l-2 12h-6z`, "#cfe0f7") + line(`M${x} ${y - 7}v6M${x - 4} ${y}h8`, "#cfe0f7", 2);
const bulbLamp = (x, y, color, on, scale = 1) =>
  at(x, y, (on ? halo(0, -34, 46) : "") + box(-9, -5, 18, 5, ink, 2) + line("M0 -5v-22", ink, 3.5) + shape("M-19 -26l8-24h22l8 24z", color) + (on ? shape("M-19 -26h38l-3 5h-32z", light) : ""), scale);
const kettle = (x, y, color, scale = 1) =>
  at(x, y, line("M-22 -52q22-34 44 0", ink, 6) + line("M28 -28q18-4 20-22", color, 9) + shape("M-34 0q-6-48 34-50t34 50z", color) + dot(0, -53, 5, ink) + shape("M-22 -34q6-10 16-11", "none") + line("M-23 -20q1-13 10-18", "#ffffff66", 5), scale);
const bird = (x, y, scale = 1) =>
  at(x, y, shape("M-26 2q2-20 22-20q6-12 18-9q10 3 9 13l11 5l-11 4q-4 16-24 16q-18 0-25-9l-16 3z", blue) + shape("M-12 -2q10-8 20 2q-8 10-20-2z", sky) + dot(15, -17, 2.6, "#fff") + line("M-3 11v8M4 11v8", ink, 2.5), scale);
const frame = (x, y, w, h, inside) => box(x - 4, y - 4, w + 8, h + 8, bark, 2) + box(x, y, w, h, "#e9efe9") + (inside ? at(x + w / 2, y + h, inside, Math.min(w, h * 1.1) / 62) : "");
const couple =
  box(-31, -56, 62, 56, "#f7d9c4") + dot(-9, -31, 8, "#8a5a3c") + shape("M-22 0q0-23 13-23t13 23z", ink) + dot(11, -29, 8, "#f0c4a4") + shape("M-3 0q0-22 14-22t14 22z", "#fff") + shape("M2 -31q0-10 9-10t9 10v10q-3-12-9-12t-9 12z", "#ffffffcc");

/** Dinner at the restaurant. A sad Nora has an empty plate. */
const dinner = (nora) =>
  who("nora", 78, 262, { pose: nora === "sad" ? "down" : "wave", mood: nora, scale: 0.8 }) + who("sam", 154, 258, { scale: 0.8 }) + who("leo", 236, 260, { scale: 0.8 }) +
  shape("M22 206h290l14 64h-318z", paper) + `<ellipse cx="167" cy="206" rx="146" ry="15" fill="#fff"/>` +
  [74, 148, 226].map((x, i) => plate(x, 207) + (i === 0 && nora === "sad" ? "" : dot(x - 4, 203, 5, green) + dot(x + 5, 203, 5, red))).join("") +
  [112, 188, 262].map((x) => glass(x, 208)).join("");

// Each room: what is always there, then what the lights show when things went well or badly.
const rooms = {
  blind: {
    wall: "#e2a48c",
    floor: "#9c5f49",
    screen: [370, 176],
    base:
      lamp(120, 28, red) +
      [96, 150].map((y) => box(34, y, 226, 7, bark, 2)).join("") +
      [red, paper, blue, green, amber, paper, red].map((c, i) => mug(52 + i * 31, 96, c)).join("") +
      [green, amber, paper, red, paper, blue].map((c, i) => mug(56 + i * 34, 150, c)).join("") +
      desk(290, 176, 168) +
      mug(444, 176, amber, 0.9),
    good: parcel(40, 222, 92, 48) + [58, 84, 110].map((x) => mug(x, 224, paper, 1.1)).join("") + tick(136, 218) + who("maya", 212, 274, { pose: "wave" }),
    waiting: parcel(40, 222, 92, 48) + who("maya", 212, 274, { mood: "sad" }),
    bad:
      parcel(24, 214, 64, 56) + parcel(92, 226, 58, 44) + parcel(34, 164, 58, 50) + parcel(96, 184, 48, 42) + [48, 74, 112, 132].map((x, i) => mug(x, [164, 164, 184, 184][i], [paper, red, blue, paper][i])).join("") +
      at(214, 100, box(-34, -20, 68, 36, amber, 6) + label(0, 6, "8 €", 24), 1, -8) +
      who("maya", 216, 276, { pose: "cheeks", mood: "shocked" }),
  },
  "no-answer": {
    wall: "#7fae93",
    floor: "#8a6a4a",
    screen: [104, 170],
    base:
      lamp(250, 24, amber) +
      box(392, 60, 14, 176, wood) + box(410, 40, 14, 196, "#c98d5c") + box(428, 74, 14, 162, bark) + box(446, 52, 14, 184, wood) +
      box(196, 66, 132, 58, "#6b9a80", 4) + line("M214 80v26M214 80h16l-3 9h-13", ink, 4) + shape("M246 78h40l6 26h-46z", steel) + box(234, 80, 12, 22, bark, 4) + line("M306 80v30M300 110h12", ink, 4) +
      desk(36, 170, 226) + box(176, 156, 74, 14, "#c98d5c", 2) + shape("M196 156q14-16 30 0z", steel),
    good: at(214, 134, sheet(0, 0, tick(10, 16, 0.8), -7) + sheet(44, 4, tick(10, 16, 0.8), 6)) + who("karim", 332, 276, { pose: "wave" }),
    waiting: at(214, 134, sheet(0, 0, "", -7) + sheet(44, 4, "", 6)) + who("karim", 332, 276, { mood: "sad" }),
    bad:
      at(212, 132, sheet(0, 0, "", -10) + sheet(40, 4, "", 7)) + at(236, 134, dot(0, 0, 20, "#b93a26") + label(0, 7, "×2", 20, "#fff")) +
      [[286, 210], [304, 236], [268, 244], [380, 226], [396, 252], [364, 262], [286, 264], [250, 262], [408, 214]].map(([x, y]) => coin(x, y)).join("") +
      who("karim", 332, 276, { pose: "up", mood: "shocked" }),
  },
  "small-memory": {
    wall: "#84536d",
    floor: "#4f3040",
    screen: [420, 166],
    base:
      lamp(126, 40, amber) + lamp(240, 40, amber) +
      box(296, 40, 62, 84, "#22302c", 4) + [54, 68, 82, 96].map((y) => box(306, y, [42, 34, 42, 26][(y - 54) / 14], 4, "#ffffff55", 2)).join("") +
      box(372, 166, 96, 104, "#5f3a4c", 4) + box(366, 160, 108, 9, wood, 3),
    good: dinner("happy"),
    waiting: dinner("sad"),
    bad:
      box(48, 62, 170, 104, "#1c2a3d", 4) + dot(196, 82, 9, light) +
      `<clipPath id="outside"><rect x="48" y="62" width="170" height="104"/></clipPath><g clip-path="url(#outside)">` + who("nora", 88, 262, { mood: "sad", scale: 0.8 }) + who("sam", 134, 258, { mood: "sad", scale: 0.8 }) + who("leo", 180, 262, { mood: "sad", scale: 0.8 }) + "</g>" +
      line("M133 62v104M48 62h170v104h-170z", wood, 6) +
      shape("M22 216h290l14 54h-318z", paper) + `<ellipse cx="167" cy="216" rx="146" ry="14" fill="#fff"/>` +
      at(262, 190, line("M-22 -22l22-16l22 16", ink, 2.5) + box(-34, -22, 68, 34, "#b93a26", 5) + line("M-9 -11l18 13M9 -11l-18 13", "#fff", 4.5)),
  },
  "who-is-talking": {
    wall: "#6f95d0",
    floor: "#3d5684",
    screen: [382, 176],
    base: box(30, 116, 250, 7, bark, 2) + desk(302, 176, 160) + box(300, 48, 150, 44, "#5a80bd", 4) + [318, 364, 410].map((x, i) => at(x + 12, 70, box(-16, -14, 32, 28, [paper, light, paper][i], 2) + label(0, 6, String(41 + i), 15), 1, [-4, 3, -2][i])).join(""),
    good:
      [red, amber, green, paper].map((c, i) => bulbLamp(64 + i * 62, 116, c, true)).join("") + who("paul", 196, 276, { pose: "hold", extra: "" }) + at(196, 220, parcel(-24, -18, 48, 34)) + tick(226, 196, 0.9),
    waiting: [red, amber, green, paper].map((c, i) => bulbLamp(64 + i * 62, 116, c, false)).join("") + who("paul", 196, 276, { pose: "hold", mood: "sad" }) + at(196, 220, parcel(-24, -18, 48, 34) + line("M-14 -8l8 6l-5 8l9 5", ink, 2.5)),
    bad:
      [red, amber, green, paper].map((c, i) => (i === 1 ? "" : bulbLamp(64 + i * 62, 116, c, false))).join("") +
      at(112, 96, line("M-14 -14l28 28M14 -14l-28 28", "#ffffff44", 3)) +
      who("victor", 168, 276, { pose: "up", mood: "sly" }) + bulbLamp(134, 150, amber, false, 0.9) + at(204, 142, shape("M-20 8q-6-26 14-34h12q20 8 14 34q-20 9-40 0z", "#c9a15f") + shape("M-9 -26h18l5-9h-28z", "#c9a15f") + label(0, 0, "€", 20)) + coin(98, 262) + coin(236, 268) + coin(258, 254, 7),
  },
  "the-brief": {
    wall: "#e0b65f",
    floor: "#96703a",
    screen: [96, 176],
    base:
      lamp(330, 22, "#7a4a63") + desk(24, 176, 150) +
      box(330, 180, 126, 90, "#566a64", 6) + box(330, 180, 126, 16, "#3c4e49", 6) + dot(438, 188, 4, "#f0a92b") + box(344, 210, 98, 8, ink, 3) +
      box(196, 236, 84, 34, bark, 3) + box(190, 228, 96, 10, wood, 3),
    good: `<g transform="translate(228 228) scale(-1.02 1.02)">${kettle(0, 0, red)}</g>` + at(393, 236, box(-38, -26, 76, 58, paper, 2) + at(-14, 22, kettle(0, 0, red, 0.42)) + box(10, -12, 20, 4, ink, 1) + box(10, -4, 20, 3, steel, 1) + box(10, 3, 14, 3, steel, 1) + tick(32, 26, 0.75)) + who("olga", 304, 278, { pose: "wave", scale: 0.8 }),
    waiting: `<g transform="translate(228 228) scale(-1.02 1.02)">${kettle(0, 0, red)}</g>` + at(393, 236, box(-38, -26, 76, 40, paper, 2)) + who("olga", 304, 278, { mood: "sad", scale: 0.8 }),
    bad:
      `<g transform="translate(228 228) scale(-1.02 1.02)">${kettle(0, 0, red)}</g>` + bird(230, 160, 1.05) + at(393, 236, box(-38, -26, 76, 74, paper, 2) + bird(-4, 4, 0.8) + box(-26, 28, 52, 4, ink, 1) + box(-26, 36, 52, 3, steel, 1)) + sheet(436, 262, "", 14, 0.7) + who("olga", 308, 278, { pose: "cheeks", mood: "shocked", scale: 0.8 }),
  },
  "night-shift": {
    wall: "#4b8a8c",
    floor: "#2f5558",
    screen: [404, 176],
    base:
      desk(330, 176, 136) +
      line("M250 268l22-98l22 98M272 170v94", ink, 5) + box(246, 136, 54, 36, ink, 6) + dot(246, 154, 14, "#33443f") + dot(246, 154, 8, sky) + box(262, 128, 20, 9, ink, 2) +
      line("M214 268v-150", ink, 4) + shape("M196 80l44 8v44l-44 10z", ink) + shape("M196 84l-8 26l8 28z", light),
    good: frame(36, 44, 62, 56, couple) + frame(118, 56, 46, 42, couple) + frame(278, 40, 54, 48, couple) + who("iris", 108, 278, { pose: "wave" }),
    waiting: frame(36, 44, 62, 56, couple) + frame(118, 56, 46, 42, couple) + frame(278, 40, 54, 48, couple) + who("iris", 108, 278, { mood: "sad" }),
    bad:
      frame(36, 44, 62, 56) + frame(118, 56, 46, 42) + frame(278, 40, 54, 48) + [[67, 72], [141, 77], [305, 64]].map(([x, y]) => line(`M${x - 8} ${y - 8}l16 16M${x + 8} ${y - 8}l-16 16`, "#b8c6c0", 3)).join("") +
      who("iris", 108, 278, { pose: "cheeks", mood: "shocked" }),
  },
  daily: {
    wall: "#c88a94",
    floor: "#6d4652",
    screen: [388, 176],
    base:
      lamp(196, 26, "#2f5d7c") + desk(314, 176, 148) +
      box(30, 112, 128, 7, bark, 2) + parcel(38, 78, 40, 34) + parcel(82, 88, 30, 24) + parcel(116, 72, 34, 40) +
      box(310, 44, 60, 60, paper, 4) + box(310, 44, 60, 15, red, 4) + [0, 1, 2].map((y) => [0, 1, 2, 3].map((x) => box(318 + x * 12, 66 + y * 11, 8, 7, x === 2 && y === 1 ? amber : "#cbd6d1", 1)).join("")).join(""),
    good: who("kenza", 190, 278, { pose: "hold" }) + at(190, 222, parcel(-30, -44, 60, 28) + parcel(-26, -16, 52, 32)) + tick(228, 184),
    waiting: who("kenza", 190, 278, { mood: "sad" }) + box(236, 262, 74, 8, bark, 2) + dot(248, 274, 5, ink) + dot(298, 274, 5, ink) + line("M236 264l-14-44", steel, 5),
    bad:
      parcel(28, 214, 62, 56) + parcel(94, 226, 50, 44) + parcel(40, 168, 52, 46) + at(120, 204, parcel(-24, -20, 48, 42), 1, 12) + at(276, 250, parcel(-28, -24, 56, 46), 1, -9) + at(254, 206, parcel(-20, -18, 40, 34), 1, 16) +
      who("kenza", 196, 278, { pose: "cheeks", mood: "shocked" }),
  },
};

export const outcomes = ["good", "waiting", "bad"];

/**
 * outcome: "good", "bad" (the accident), "waiting" (nothing broken, but someone is let down), or nothing for an empty room.
 * The lights only come on for a finished mission.
 */
export function scene(id, { lit = false, outcome = null, mood = "idle" } = {}) {
  // A new mission works before anyone draws its room.
  const picture = rooms[id] ?? rooms.daily;
  const { wall, floor, base, screen: place } = picture;
  return `<svg xmlns="http://www.w3.org/2000/svg" class="scene ${lit ? "lit" : "dark"}" viewBox="0 0 480 300" aria-hidden="true">
    <defs><radialGradient id="glow"><stop offset="0" stop-color="#fff3d6" stop-opacity="0.6"/><stop offset="0.45" stop-color="#fff3d6" stop-opacity="0.2"/><stop offset="1" stop-color="#fff3d6" stop-opacity="0"/></radialGradient></defs>
    ${room(wall, floor)}${base}${outcome ? picture[outcome] : ""}
    <rect class="night" width="480" height="300" fill="#101b26"/>
    <g class="mascot ${mood}">${screen(...place, mood)}</g>
  </svg>`;
}

/** The notebook shop: one big book per mission, coloured once its page is unlocked. */
export function library(unlocked) {
  const colors = [red, green, "#84536d", blue, amber, "#4b8a8c"];
  const books = unlocked.map((done, i) => at(58 + i * 62, 214, box(0, -128 + (i % 3) * 10, 50, 128 - (i % 3) * 10, done ? colors[i] : "#5b6a73", 4) + box(8, -106 + (i % 3) * 10, 34, 6, done ? light : "#75848c", 3) + label(25, -26, String(i + 1), 26, done ? "#fff" : "#8b9aa1")));
  const spines = Array.from({ length: 19 }, (_, i) => box(48 + i * 20.5, 74 - ((i * 7) % 5) * 5 - 30, 15, 30 + ((i * 7) % 5) * 5, ["#75848c", "#8a5a3c", "#5b6a73", "#a98467"][i % 4], 2));
  return `<svg xmlns="http://www.w3.org/2000/svg" class="scene lit" viewBox="0 0 480 300" aria-hidden="true">
    ${room("#d8c3a0", "#8f6b48")}${box(30, 74, 420, 8, bark, 2)}${spines.join("")}${box(30, 214, 420, 10, bark, 2)}${books.join("")}
    <g class="mascot happy">${at(196, 216, drawing("happy"), 0.8)}</g>
  </svg>`;
}

/** The experiment: a blackboard with the share of games passed, without and with the rules. */
export function experiment(without, withRules) {
  const bar = (x, part, color) => box(x, 176 - 116 * part, 54, 116 * part + 2, color, 3) + label(x + 27, 166 - 116 * part, `${Math.round(100 * part)} %`, 19, "#fff");
  return `<svg xmlns="http://www.w3.org/2000/svg" class="scene lit" viewBox="0 0 480 300" aria-hidden="true">
    ${room("#8fb0a6", "#54746b")}${box(38, 24, 264, 176, bark, 5)}${box(46, 32, 248, 160, "#22302c", 3)}
    ${line("M70 178h200", "#ffffff88", 3)}${bar(92, without, "#8fa19b")}${bar(190, withRules, amber)}
    ${desk(320, 176, 140)}${at(436, 176, shape("M-6 -40h12v14l12 24q2 6-5 6h-26q-7 0-5-6l12-24z", "#cfe0f7") + shape("M-11 -12h22l6 10q1 4-3 4h-28q-4 0-3-4z", red))}
    <g class="mascot think">${screen(376, 176, "think", 0.8)}</g>
  </svg>`;
}
