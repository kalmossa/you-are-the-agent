// Everything drawn pixel by pixel: the teacher, the guests, and what can be bought for the flat.
// Each picture is painted here on a small grid. There is no image file.

/** A picture made of a few coloured squares. */
export class Grid {
  constructor(width, height = width) {
    this.width = width;
    this.height = height;
    this.cells = Array(width * height).fill(null);
  }
  get(x, y) {
    return x >= 0 && y >= 0 && x < this.width && y < this.height ? this.cells[y * this.width + x] : null;
  }
  dot(x, y, color) {
    if (x >= 0 && y >= 0 && x < this.width && y < this.height) this.cells[y * this.width + x] = color;
    return this;
  }
  box(x, y, width, height, color) {
    for (let j = y; j < y + height; j++) for (let i = x; i < x + width; i++) this.dot(i, j, color);
    return this;
  }
  round(cx, cy, rx, ry, color) {
    for (let y = Math.floor(cy - ry); y <= cy + ry; y++)
      for (let x = Math.floor(cx - rx); x <= cx + rx; x++) if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1) this.dot(x, y, color);
    return this;
  }
  /** rows: one letter per square, looked up in the palette. A dot leaves what is behind. */
  rows(x, y, rows, palette) {
    rows.forEach((row, j) => [...row].forEach((letter, i) => letter !== "." && this.dot(x + i, y + j, palette[letter])));
    return this;
  }
  /** Changes the squares of one colour, where the test says so. */
  shade(from, to, test) {
    this.cells = this.cells.map((color, i) => (color === from && test(i % this.width, Math.floor(i / this.width)) ? to : color));
    return this;
  }
  /** A line all around what is painted. */
  outline(color) {
    const { cells } = this;
    const isFull = (x, y) => x >= 0 && y >= 0 && x < this.width && y < this.height && cells[y * this.width + x];
    this.cells = cells.map((cell, i) => {
      const [x, y] = [i % this.width, Math.floor(i / this.width)];
      return cell ?? (isFull(x - 1, y) || isFull(x + 1, y) || isFull(x, y - 1) || isFull(x, y + 1) ? color : null);
    });
    return this;
  }
  /** One rectangle for each run of squares of the same colour. */
  runs() {
    const runs = [];
    for (let y = 0; y < this.height; y++)
      for (let x = 0; x < this.width; ) {
        const color = this.get(x, y);
        let length = 1;
        while (x + length < this.width && this.get(x + length, y) === color) length++;
        if (color) runs.push([x, y, length, color]);
        x += length;
      }
    return runs;
  }
  inside = () => this.runs().map(([x, y, width, color]) => `<rect x="${x}" y="${y}" width="${width}" height="1" fill="${color}"/>`).join("");
  stamp(context, left, top) {
    for (const [x, y, width, color] of this.runs()) {
      context.fillStyle = color;
      context.fillRect(left + x, top + y, width, 1);
    }
  }
}

const svg = (name, width, height, inside) => `<svg class="pixels ${name}" viewBox="0 0 ${width} ${height}" shape-rendering="crispEdges" aria-hidden="true">${inside}</svg>`;

/* Faces */

const line = "#3a2219";
const skins = {
  fair: ["#fbd3b0", "#e9a983", "#c97f5f"],
  rosy: ["#f8c6a6", "#e09a7c", "#bd6f58"],
  tan: ["#e5ab7c", "#c98656", "#a0623c"],
  brown: ["#b97a4e", "#995c38", "#744127"],
  dark: ["#8a5637", "#6c3f27", "#4f2b1b"],
};
const tints = {
  black: ["#4a3a44", "#2c2129", "#1b1319"],
  brown: ["#8a5533", "#643a22", "#472616"],
  red: ["#e0793c", "#b5532a", "#87391d"],
  blond: ["#fbd976", "#dfab45", "#b27d2c"],
  grey: ["#d9d6d2", "#aea8a5", "#827b7b"],
  blue: ["#6fb0d8", "#437fb0", "#2d5a85"],
};

/** hair: curls, short, long, bun, fringe, bald. */
const people = {
  yasmine: { skin: "tan", hair: "curls", tint: "black", top: ["#a25a86", "#7a3f66", "#592c4b"], band: ["#ffc65c", "#e2952b"], earrings: true, scarf: true },
  lea: { skin: "fair", hair: "long", tint: "blond", top: ["#ef6a5a", "#c44438", "#932e29"], freckles: true },
  karim: { skin: "tan", hair: "short", tint: "black", top: ["#4f86ab", "#2f5d7c", "#20435a"], beard: true },
  nour: { skin: "tan", hair: "scarf", tint: "black", top: ["#4f86ab", "#2f5d7c", "#20435a"], cloth: ["#f2a0a8", "#cf707f", "#a34e61"] },
  paul: { skin: "fair", hair: "short", tint: "brown", top: ["#ef6a5a", "#c44438", "#932e29"], sweat: ["#f4f0e6", "#d9694f"] },
  maria: { skin: "tan", hair: "long", tint: "brown", top: ["#f2b84b", "#cc8c2c", "#97631d"], earrings: true, flower: true },
  emma: { skin: "dark", hair: "bun", tint: "black", top: ["#7fc08f", "#559a6c", "#3b7351"], earrings: true },
  marc: { skin: "rosy", hair: "short", tint: "brown", top: ["#6f9bf0", "#4672c9", "#30529a"], beard: true, party: true },
  olga: { skin: "fair", hair: "fringe", tint: "grey", top: ["#a25a86", "#7a3f66", "#592c4b"], glasses: true },
  leo: { skin: "dark", hair: "curls", tint: "black", top: ["#ffc65c", "#e2952b", "#a96a17"], small: true },
  iris: { skin: "dark", hair: "curls", tint: "brown", top: ["#ef6a5a", "#c44438", "#932e29"], small: true, earrings: true },
  sam: { skin: "fair", hair: "short", tint: "blond", top: ["#6f9bf0", "#4672c9", "#30529a"], cap: ["#5f8f5a", "#42693f"] },
  hannah: { skin: "rosy", hair: "long", tint: "red", top: ["#6fc7d6", "#439aab", "#2e707f"], hat: ["#5b7fc4", "#3e5c98"] },
  tom: { skin: "dark", hair: "short", tint: "black", top: ["#ffc65c", "#e2952b", "#a96a17"], glasses: true, wool: ["#d9694f", "#a84835"] },
  salma: { skin: "brown", hair: "bun", tint: "black", top: ["#ef6a5a", "#c44438", "#932e29"], earrings: true },
  hugo: { skin: "fair", hair: "bald", tint: "grey", top: ["#7fc08f", "#559a6c", "#3b7351"], moustache: true },
  stranger: { skin: "rosy", hair: "short", tint: "black", top: ["#4a5560", "#333c45", "#22292f"], hood: true },
};

const eyesAt = { idle: 0, talk: 0, happy: 0, worried: 0, think: 1 };

/** The head and the shoulders, on 32 by 32 squares. The light comes from the left. */
function headOf(person, mood) {
  const [skin, skinDark, skinLine] = skins[person.skin];
  const [hair, hairDark, hairLine] = tints[person.tint];
  const [top, topDark, topLine] = person.top;
  const grid = new Grid(32);
  const { hair: style } = person;

  // Behind the head
  if (style === "curls") {
    const puffs = person.small
      ? [[9, 9, 4], [13, 6, 4], [18, 6, 4], [22, 9, 4], [8, 13, 3], [23, 13, 3]]
      : [[7, 12, 5], [10, 7, 5], [16, 5, 5], [22, 7, 5], [25, 12, 5], [6, 18, 5], [26, 18, 5], [7, 23, 4], [25, 23, 4]];
    for (const [x, y, r] of puffs) grid.round(x, y, r, r, hairDark);
    for (const [x, y, r] of puffs) grid.round(x - 1, y - 1, r - 2, r - 2, hair);
  }
  if (style === "long") grid.round(16, 14, 11, 11, hairDark).box(5, 14, 22, 13, hairDark).box(6, 13, 3, 13, hair);
  if (style === "fringe") grid.round(16, 13, 10.5, 10, hairDark).box(6, 13, 20, 8, hairDark).box(7, 12, 2, 8, hair);
  if (style === "bun") grid.round(16, 4, 4.5, 3.8, hairDark).round(15, 3, 2.4, 1.6, hair).round(16, 13, 9.5, 9, hairDark);
  if (style === "scarf") grid.round(16, 14, 11, 12, person.cloth[1]).box(7, 18, 18, 9, person.cloth[1]);
  if (person.hood) grid.round(16, 14, 11.5, 12, topDark).round(16, 15, 9, 10, topLine);

  // Shoulders
  grid.round(16, 34, 13, 8.5, topDark).round(14, 34, 11, 7.5, top);
  grid.box(13, 22, 6, 5, skinDark).box(13, 23, 3, 4, skin);
  grid.box(12, 27, 8, 1, topLine);
  if (person.scarf) grid.box(11, 25, 10, 3, "#e2952b").box(11, 25, 6, 1, "#ffc65c").box(18, 28, 3, 4, "#e2952b").box(18, 28, 1, 4, "#ffc65c");
  if (person.wool) grid.box(10, 24, 12, 4, person.wool[1]).box(10, 24, 8, 2, person.wool[0]).box(19, 28, 4, 4, person.wool[1]);

  // Face
  grid.round(16, 16, 7.6, 8.4, skinDark).round(15, 15.4, 6.8, 7.8, skin);
  grid.box(7, 15, 2, 4, skinDark).box(7, 15, 1, 3, skin).box(24, 15, 1, 4, skinDark);
  if (person.earrings) grid.box(7, 19, 1, 2, "#ffd76a").box(24, 19, 1, 2, "#e2a53a");
  grid.dot(16, 18, skinDark).dot(17, 18, skinDark).dot(17, 17, skinDark);
  if (person.freckles) grid.dot(11, 18, skinLine).dot(13, 19, skinDark).dot(20, 19, skinLine).dot(22, 18, skinLine);
  const blush = person.skin === "dark" || person.skin === "brown" ? skinDark : "#ee9484";
  if (!person.beard) grid.box(10, 19, 2, 1, blush).box(21, 19, 2, 1, blush);

  // Beard and moustache
  if (person.beard) {
    grid.shade(skin, hairDark, (x, y) => y > 19 && y < 25 && !(y === 20 && x > 12 && x < 20));
    grid.shade(skinDark, hairLine, (x, y) => y > 19 && y < 24 && x > 8);
  }
  if (person.moustache) grid.box(12, 19, 8, 2, hairDark).box(12, 19, 4, 1, hair);

  // Eyes and brows
  const shift = eyesAt[mood];
  for (const x of [11, 19]) {
    if (mood === "happy") grid.box(x, 15, 3, 1, line).dot(x - 1, 16, line).dot(x + 3, 16, line);
    else {
      grid.box(x, 14, 3, 4, "#ffffff").box(x + shift + (x === 11 ? 1 : 0), 14, 2, 4, line).dot(x + shift + (x === 11 ? 1 : 0), 15, "#ffffff");
      grid.box(x, 13, 3, 1, line);
    }
    const brow = mood === "worried" ? (x === 11 ? [[x, 12], [x + 1, 11], [x + 2, 11]] : [[x, 11], [x + 1, 11], [x + 2, 12]]) : [[x, 11], [x + 1, 11], [x + 2, 11]];
    for (const [i, j] of brow) grid.dot(i, j, hairLine);
  }
  if (person.glasses) {
    const rim = person.skin === "dark" ? "#f1e6cf" : "#7a3f66";
    for (const x of [10, 18]) grid.box(x, 13, 5, 1, rim).box(x, 18, 5, 1, rim).box(x, 14, 1, 4, rim).box(x + 4, 14, 1, 4, rim);
    grid.box(15, 14, 3, 1, rim);
  }

  // Mouth
  const lip = person.beard ? "#e2a08a" : skinLine;
  if (mood === "happy") grid.box(12, 20, 8, 1, line).box(13, 21, 6, 1, "#ffffff").box(14, 22, 4, 1, "#d9604f");
  else if (mood === "worried") grid.box(14, 21, 4, 1, lip).dot(13, 22, lip).dot(18, 22, lip);
  else if (mood === "think") grid.box(15, 21, 4, 1, lip);
  else grid.box(13, 21, 5, 1, lip).dot(12, 20, lip).dot(18, 20, lip);

  // In front of the head
  if (style === "curls") {
    const front = person.small ? [[11, 8, 3], [15, 7, 3], [19, 8, 3]] : [[10, 9, 3], [14, 7, 3.4], [19, 7, 3.4], [23, 10, 3]];
    for (const [x, y, r] of front) grid.round(x, y, r, r - 0.4, hairDark);
    for (const [x, y, r] of front) grid.round(x - 1, y - 1, r - 1.6, r - 1.9, hair);
  }
  if (person.band) grid.box(8, 9, 16, 1, person.band[0]).box(9, 8, 14, 1, person.band[0]).box(8, 10, 2, 1, person.band[1]).box(22, 10, 2, 1, person.band[1]).box(17, 9, 7, 1, person.band[1]);
  if (style === "short") grid.round(16, 9.5, 8.6, 4.6, hairDark).round(14, 8.4, 6, 2.6, hair).box(8, 11, 1, 4, hairDark).box(23, 11, 1, 4, hairDark).box(11, 12, 10, 1, skin);
  if (style === "short") grid.box(11, 11, 3, 1, hairLine).box(19, 11, 3, 1, hairLine);
  if (person.sweat) grid.box(8, 10, 16, 2, person.sweat[0]).box(8, 11, 16, 1, person.sweat[1]);
  if (style === "long") grid.round(12, 9, 5.4, 3.6, hair).round(20, 9, 5, 3.6, hairDark).box(7, 10, 2, 9, hair).box(23, 10, 2, 9, hairDark);
  if (style === "fringe") grid.round(16, 8.4, 8.8, 4.4, hairDark).round(14, 7.4, 6.6, 2.8, hair).box(9, 11, 14, 1, hairDark).dot(12, 11, skin).dot(17, 11, skin).dot(20, 11, skin).box(7, 11, 2, 9, hair).box(23, 11, 2, 9, hairDark);
  if (style === "bun") grid.round(16, 9, 8.4, 3.8, hairDark).round(13.5, 8.4, 5, 2.4, hair).box(8, 11, 1, 5, hairDark).box(23, 11, 1, 5, hairDark);
  if (style === "scarf") grid.round(16, 7.8, 8.8, 4, person.cloth[1]).round(14, 7, 6.6, 2.8, person.cloth[0]).box(7, 10, 2, 13, person.cloth[0]).box(23, 10, 2, 13, person.cloth[1]).box(9, 23, 14, 4, person.cloth[1]).box(9, 23, 8, 2, person.cloth[0]);
  if (style === "bald") grid.box(7, 12, 2, 4, hairDark).box(23, 12, 2, 4, hairDark).box(12, 9, 3, 1, "#ffe9d6");
  if (person.flower) grid.box(22, 7, 3, 3, "#ffd23f").dot(23, 8, "#c44438").dot(21, 8, "#fff").dot(25, 8, "#fff").dot(23, 6, "#fff").dot(23, 10, "#fff");
  if (person.cap) grid.round(16, 7.6, 8.8, 4.4, person.cap[1]).round(14, 6.8, 6.4, 3, person.cap[0]).box(5, 10, 15, 2, person.cap[1]);
  if (person.hat) grid.round(16, 7, 9.4, 5, person.hat[1]).round(14, 6, 6.6, 3.2, person.hat[0]).box(7, 9, 18, 3, person.hat[0]).box(17, 9, 8, 3, person.hat[1]).round(16, 1.6, 2, 1.6, "#ffffff");
  if (person.party) for (let y = 0; y < 9; y++) grid.box(16 - Math.ceil(y / 2), y, y + 1, 1, y % 3 ? "#ffd23f" : "#e0596b");
  if (person.hood) grid.round(16, 6.4, 9, 3.8, topDark).box(6, 9, 3, 14, topDark).box(23, 9, 3, 14, topDark).shade(skin, skinDark, (x, y) => y < 14);
  return grid.outline(line);
}

/** The eyelids and the open mouth come and go over the face: that is the whole animation. */
function moving(person) {
  const [skin, skinDark] = skins[person.skin];
  const lids = new Grid(32);
  for (const x of [11, 19]) lids.box(x, 13, 3, 4, x === 11 ? skin : skinDark).box(x, 17, 3, 1, line);
  const mouth = new Grid(32).box(12, 20, 7, 1, person.beard ? tints[person.tint][1] : skin).box(13, 20, 5, 1, line).box(13, 21, 5, 2, "#7c2a2a").box(14, 22, 3, 1, "#e2705f");
  return `<g class="lids">${lids.inside()}</g><g class="mouth">${mouth.inside()}</g>`;
}

const plain = (name) => name.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
export const isDrawn = (name) => plain(name) in people;
export const lookOf = (name) => people[plain(name)] ?? people.stranger;
export const skinOf = (person) => skins[person.skin];
export const tintOf = (person) => tints[person.tint];

/** The face of someone, in its frame. mood: idle, talk, happy, worried or think. */
export function face(name, mood = "idle") {
  const person = lookOf(name);
  const still = mood === "talk" ? "idle" : mood;
  return svg(`face ${mood}`, 32, 32, `<rect width="32" height="32" fill="#f0cf95"/><path d="M0 0h32v11H0z" fill="#f7dfb0"/>${headOf(person, still).inside()}${mood === "happy" ? "" : moving(person)}`);
}
export { headOf };

/* What the host can get ready */

const colors = { k: "#3a2219", w: "#fff7e6", W: "#dccfb4", r: "#d9604f", R: "#a63d33", b: "#6f9bf0", B: "#3f63b5", g: "#7dbb6a", G: "#4d8a4a", y: "#ffd23f", Y: "#d99b2b", s: "#c9d2d6", S: "#8d999f", d: "#5c686e", o: "#c98b4e", O: "#8f5a2e", p: "#f2a0a8" };
const drawings = {
  pans: ["................", "....s..s..s.....", "................", "...kkkkkkkkkk...", "..kSssssssssdk..", ".kkkkkkkkkkkkkk.", "..kssSSSSSSddkkk", "..ksSSSSSSSddkOk", "..ksSSSSSSSddkkk", "..kSSSSSSSdddk..", "..kSSSSSSSdddk..", "..kkkkkkkkkkkk..", "...yRyrRyrRyr...", "....r..y..r.....", "................", "................"],
  towels: ["................", "................", "..kkkkkkkkkkkk..", ".kbbbbbbbbbbBBk.", ".kbwwbbbbbbbBBk.", ".kBBBBBBBBBBBBk.", "..kkkkkkkkkkkk..", ".kwwwwwwwwwwWWk.", ".kwppwwwwwwwWWk.", ".kWWWWWWWWWWWWk.", "..kkkkkkkkkkkk..", ".kyyyyyyyyyyYYk.", ".kywwyyyyyyyYYk.", ".kYYYYYYYYYYYYk.", "..kkkkkkkkkkkk..", "................"],
  fan: ["....kkkkkkk.....", "...ksbbksbsk....", "..ksbbbkbbbsk...", ".ksbbbsksbbbsk..", ".ksbbskyksbbsk..", ".kskkkyyykkksk..", ".ksbbskyksbbsk..", ".ksbbbsksbbbsk..", "..ksbbbkbbbsk...", "...ksbbkbbsk....", "....kkkkkkk.....", "......kSk.......", "......kSk.......", "......kSk.......", "....kkkSkkk.....", "...kSSSSSSSk...."],
  cot: ["................", ".kk..........kk.", ".kok........kok.", ".kokkkkkkkkkkok.", ".kooooooooooook.", ".kokwkwkwkwkkok.", ".kokwkwkwkwkkok.", ".kokwkwkwkwkkok.", ".kokbkbkbkbkkok.", ".kokbkbkbkbkkok.", ".kOOOOOOOOOOOOk.", ".kokkkkkkkkkkok.", ".kok........kok.", ".kdk........kdk.", "..k..........k..", "................"],
  earplugs: ["................", "................", "................", "......kk..kk....", "...kkkyykkppk...", "..kryykyykppkk..", "..krrkkkkkkkryk.", ".kkkkkkkkkkkkkk.", ".kwwwwwwwwwwWWk.", ".kwwbwwbwwbwWWk.", "..kwwwwwwwwWWk..", "..kWwwwwwwWWWk..", "...kWWWWWWWWk...", "....kkkkkkkk....", "................", "................"],
  keybox: ["................", "......kkkk......", ".....kSSSSk.....", ".....kSkkSk.....", "....kkSkkSkk....", "...kddddddddk...", "...kdyydyydSk...", "...kdyydyydSk...", "...kddddddddk...", "...kdwwdwwdSk...", "...kdwwdwwdSk...", "...kddddddddk...", "....kkkkkkkk....", ".......yYyYk....", ".......kkkkk....", "................"],
  sensor: ["................", ".......kk.......", "......kbbk......", ".....kbbbbk.....", ".....kbwbBk.....", ".....kbbBBk.....", "......kkkk......", "...kkkkkkkkkk...", "..kwwwwwwwwWWk..", ".kwwwwwwwwwwWWk.", ".kwwkkkkkkwwrWk.", ".kwwwwwwwwwwRWk.", ".kWWWWWWWWWWWWk.", "..kkkkkkkkkkkk..", "................", "................"],
  blankets: ["................", "................", "...kkkkkkkkkk...", "..krrwrrwrrwRk..", ".kwwwwwwwwwwWWk.", ".krrwrrwrrwrRRk.", ".krrwrrwrrwrRRk.", ".kwwwwwwwwwwWWk.", "..kkkkkkkkkkkk..", "..kggyggyggyGk..", ".kyyyyyyyyyyYYk.", ".kggyggyggygGGk.", ".kggyggyggygGGk.", ".kYYYYYYYYYYYYk.", "..kkkkkkkkkkkk..", "................"],
  breakdowns: ["................", "..kkkkkkkkkk....", "..kwwwwwwwwWk...", "..kwwwwyywwWk...", "..kwwwyywwwWk...", "..kwwyyyywwWk...", "..kwwwwyywwWk...", "..kwwwyywwwWk...", "..kwwwywwwwWk...", "..kwwwwwwwwWk...", "..kwddddddwWk...", "..kwwwwwwwwWk...", "..kwddddwwwWk...", "..kWWWWWWWWWk...", "..kkkkkkkkkkk...", "................"],
  area: ["................", ".kkkkkkkkkkkkkk.", ".kggwggkwwwkbbk.", ".kggwggkwrwkbbk.", ".kwwwggkrrrkbbk.", ".kggwwwwwrwwbbk.", ".kggwggwwwwwbbk.", ".kkkkwkkwkkkbbk.", ".kyykwkgwggwbbk.", ".kyykwwwwggwwwk.", ".kyykwkgwggwbbk.", ".kwwwwkgwwwwbbk.", ".kggwggkwggwbbk.", ".kkkkkkkkkkkkkk.", "................", "................"],
  house: ["................", ".......kk.......", "......krrk......", ".....krrrRk.....", "....krrrrRRk....", "...krrrrrRRRk...", "..krrrrrrRRRRk..", ".kkkkkkkkkkkkkk.", "..kwwwwwwwwWWk..", "..kwbbwwoowWWk..", "..kwbbwwoOwWWk..", "..kwwwwwoOwWWk..", "..kwwwwwoOwWWk..", "..kkkkkkkkkkkk..", ".gGgGgGgGgGgGgG.", "................"],
  languages: ["................", ".kkkkkkkkk......", "kbbbbbbbbBk.....", "kbwwwbwbwBk.....", "kbwbbbwwwBk.....", "kbwwwbwbwBk.....", "kBBBBBBBBBkkkk..", ".kkbBkkkkkyyyYk.", "..kBkkyyyyyyyYk.", "..kk.kykkykykYk.", ".....kykykykkYk.", ".....kykkykykYk.", ".....kYYYYYYYYk.", "......kkkkYYkk..", "..........kYk...", "...........kk..."],
};
export const icon = (name) => svg("icon", 16, 16, new Grid(16).rows(0, 0, drawings[name], colors).inside());

const heart = [".kk.kk.", "krrkrrk", "krprrRk", "krrrrRk", ".krrRk.", "..kRk..", "...k..."];
const empty = { ...colors, r: "#8c7a68", R: "#75644f", p: "#8c7a68" };
/** The energy of the host, as hearts. */
export const hearts = (left, all) => svg("hearts", all * 8 - 1, 7, Array.from({ length: all }, (_, i) => `<g transform="translate(${i * 8} 0)">${new Grid(7).rows(0, 0, heart, i < left ? colors : empty).inside()}</g>`).join(""));
const starRows = ["...kk...", "..kyYk..", "kkkyYkkk", "kyyyyYYk", ".kyyyYk.", ".kyyYYk.", ".kykkYk.", ".kk..kk."];
export const pixelStars = (n, all = 5) => svg("pixel-stars", all * 9 - 1, 8, Array.from({ length: all }, (_, i) => `<g transform="translate(${i * 9} 0)">${new Grid(8).rows(0, 0, starRows, i < n ? colors : { ...empty, y: "#cdbb9a", Y: "#b8a27c" }).inside()}</g>`).join(""));
export const coin = () => svg("icon coin", 10, 10, new Grid(10).rows(0, 0, ["...kkkk...", "..kyyyYk..", ".kywyyYYk.", "kywyyyyYYk", "kyyyyyyYYk", "kyyyyyyYYk", "kyyyyyyYYk", ".kyyyYYYk.", "..kYYYYk..", "...kkkk..."], colors).inside());
