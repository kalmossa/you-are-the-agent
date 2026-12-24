// The flat seen from the side, pixel by pixel: the seasons, the hours, the guest, and what the host has bought.
import { icon, lookOf, skinOf, tintOf } from "./pixels.js";
export { icon };

export const width = 292;
export const height = 128;
const ground = 108;
const garden = 30; // what is seen on the left of the first tree
const left = 62; // the inside of the house
const right = 222;
const ceiling = 44;

const seasons = {
  spring: { hills: ["#8fc48a", "#6faf72"], grass: ["#86c46a", "#5f9e4f"], leaves: ["#f7b8c9", "#e58fa9", "#fbdbe3"], falls: "#f7b8c9", quilt: ["#7fc08f", "#559a6c"] },
  summer: { hills: ["#7fbf7a", "#5da562"], grass: ["#a3c95a", "#7fae45"], leaves: ["#5fae55", "#3f8a43", "#86c966"], falls: null, quilt: ["#f4d58a", "#dfb35c"] },
  autumn: { hills: ["#c9a067", "#a97f4f"], grass: ["#b9a457", "#93803e"], leaves: ["#e0793c", "#b5532a", "#f2b04b"], falls: "#e0793c", quilt: ["#d98a5c", "#b5643c"] },
  winter: { hills: ["#dbe6f0", "#bccddd"], grass: ["#f2f7fb", "#cfdde9"], leaves: ["#f2f7fb", "#cfdde9", "#ffffff"], falls: "#ffffff", quilt: ["#7a8fc4", "#5a6ca0"] },
};

/** What draws the rectangles, from a corner of the picture: one by one, or several at once. */
function brush(context, left = 0, top = 0) {
  const box = (x, y, w, h, color) => {
    context.fillStyle = color;
    context.fillRect(Math.round(left + x), Math.round(top + y), w, h);
  };
  return { box, boxes: (...list) => list.forEach((one) => box(...one)) };
}

const mix = (a, b, part) => {
  const read = (color, at) => parseInt(color.slice(at, at + 2), 16);
  return `#${[1, 3, 5].map((at) => Math.round(read(a, at) + (read(b, at) - read(a, at)) * part).toString(16).padStart(2, "0")).join("")}`;
};
// Hour, top of the sky, bottom of the sky, how dark it is outside.
const skies = [
  [0, "#141c3f", "#27325f", 0.62],
  [5, "#1b2550", "#3a4377", 0.55],
  [7, "#7a86c4", "#f6b58c", 0.18],
  [9, "#79c3ee", "#c9ecfa", 0],
  [17, "#79c3ee", "#d5effa", 0],
  [19.5, "#7a6bb0", "#f59b72", 0.16],
  [21.5, "#222c5c", "#4a4a80", 0.5],
  [24, "#141c3f", "#27325f", 0.62],
];
function skyAt(hour) {
  const next = Math.max(1, skies.findIndex(([from]) => from >= hour));
  const [a, b] = [skies[next - 1], skies[next]];
  const part = (hour - a[0]) / (b[0] - a[0]);
  return { top: mix(a[1], b[1], part), bottom: mix(a[2], b[2], part), dark: a[3] + (b[3] - a[3]) * part };
}

/** Always the same scattered points, for the stars and the leaves. */
const scatter = (n, seed) => ((Math.sin(n * 127.1 + seed * 311.7) * 43758.5453) % 1 + 1) % 1;

/** What the guest is doing at that hour. */
export function placeOf(hour) {
  if (hour >= 23 || hour < 7.5) return "bed";
  if (hour < 9) return "kitchen";
  if (hour < 10.5) return "table";
  if (hour < 17) return "out";
  if (hour < 19) return "table";
  if (hour < 20.5) return "kitchen";
  return "table";
}
const spots = { bed: 190, kitchen: 84, table: 126, out: -garden - 14, door: 50 };

/**
 * view: { season, hour, owned, guest: a name or null, x: where the guest is, walking, asleep,
 *         agent: "idle" | "busy" | "alert", mood: "happy" | "worried" | null, time: milliseconds, for what moves }
 */
export function paintFlat(context, { season, hour, owned = [], guest = null, x = spots.table, walking = false, asleep = false, agent = "idle", mood = null, time = 0 }) {
  const look = seasons[season];
  const sky = skyAt(hour);
  const has = (id) => owned.includes(id);
  const { box, boxes } = brush(context);
  const ball = (cx, cy, r, color) => {
    for (let y = -r; y <= r; y++) {
      const half = Math.round(Math.sqrt(r * r - y * y + r * 0.6));
      box(cx - half, cy + y, half * 2 + 1, 1, color);
    }
  };
  const beat = (every, length = 2) => Math.floor(time / every) % length;

  /* Outside */
  for (let y = 0; y < ground; y += 4) box(0, y, width, 4, mix(sky.top, sky.bottom, Math.min(1, y / 84)));
  if (sky.dark > 0.3) for (let i = 0; i < 34; i++) if (beat(700, 5) !== i % 5) box(scatter(i, 1) * width, scatter(i, 2) * 60, 1, 1, i % 3 ? "#c9d4ff" : "#ffffff");
  const day = hour > 6 && hour < 20.5;
  const course = day ? (hour - 6) / 14.5 : ((hour + 3.5) % 24) / 9.5;
  const [sunX, sunY] = [12 + course * (width - 24), 40 - Math.sin(course * Math.PI) * 28];
  ball(sunX, sunY, day ? 7 : 5, day ? "#ffe27a" : "#f6e7c1");
  ball(sunX, sunY, day ? 5 : 3, day ? "#fff3b8" : "#fffbe8");
  for (let i = 0; i < 3; i++) {
    const cloud = ((scatter(i, 5) * 300 + time / 260) % 300) - 40;
    const y = 12 + i * 11;
    const color = mix("#ffffff", sky.top, 0.25 + sky.dark);
    box(cloud, y, 26, 4, color);
    box(cloud + 5, y - 3, 12, 3, color);
    box(cloud + 12, y - 5, 8, 2, color);
  }
  for (let x = 0; x < width; x++) {
    const far = 80 + Math.round(Math.sin(x / 26) * 7 + Math.sin(x / 11 + 2) * 2);
    const near = 94 + Math.round(Math.sin(x / 19 + 4) * 5);
    box(x, far, 1, ground - far, look.hills[0]);
    box(x, near, 1, ground - near, look.hills[1]);
  }
  box(0, ground - 1, width, height - ground + 1, look.grass[1]);
  box(0, ground - 1, width, 3, look.grass[0]);
  for (let i = 0; i < 40; i++) box(scatter(i, 8) * width, ground + 4 + scatter(i, 9) * 14, 2, 1, look.grass[0]);
  box(0, ground + 5, garden + 62, 7, "#d9bd8a");
  box(0, ground + 11, garden + 62, 1, "#b8986a");
  for (let i = 0; i < 13; i++) box(i * 7 + 2, ground + 7 + (i % 3), 2, 1, "#b8986a");

  // From here on, the places are counted from the first tree.
  context.save();
  context.translate(garden, 0);
  // The hedge, and the fence
  for (const [cx, r] of [[240, 6], [249, 8], [259, 6]]) ball(cx, 104, r, look.leaves[1]);
  for (const [cx, r] of [[239, 4], [247, 6], [258, 4]]) ball(cx, 101, r, look.leaves[0]);
  for (let i = 0; i < 4; i++) boxes([-28 + i * 9, 95, 3, 13, "#e9dcc0"], [-27 + i * 9, 94, 1, 1, "#e9dcc0"], [-26 + i * 9, 95, 1, 13, "#c9b48c"]);
  boxes([-30, 98, 36, 2, "#e9dcc0"], [-30, 103, 36, 2, "#e9dcc0"]);

  // The tree
  box(20, 82, 6, 27, "#7a5236");
  box(24, 82, 2, 27, "#5c3b26");
  const sway = beat(900);
  for (const [cx, cy, r] of [[13, 74, 9], [31, 75, 9], [22, 64, 12]]) ball(cx + (cy < 70 ? sway : 0), cy + 1, r, look.leaves[1]);
  for (const [cx, cy, r] of [[11, 71, 6], [29, 72, 6], [19, 60, 8]]) ball(cx + (cy < 70 ? sway : 0), cy, r, look.leaves[0]);
  for (let i = 0; i < 14; i++) box(6 + scatter(i, 3) * 32, 54 + scatter(i, 4) * 26, 2, 1, look.leaves[2]);
  // The letter box
  box(41, 96, 2, 12, "#7a5236");
  box(37, 90, 10, 7, "#d9694f");
  box(37, 90, 10, 2, "#ef8a72");
  box(45, 87, 1, 4, "#ffd23f");
  if (sky.dark)
    for (let y = 40; y < height; y += 3) {
      context.fillStyle = `rgba(16, 22, 58, ${sky.dark * Math.min(1, (y - 37) / 45)})`;
      context.fillRect(-garden, y, width, 3);
    }

  /* The house */
  const wood = "#5a3423";
  box(204, 12, 11, 24, "#a9604a");
  box(204, 12, 3, 24, "#c47a60");
  box(202, 9, 15, 4, "#7d4334");
  if (guest && (season === "winter" || season === "autumn" || hour > 18)) for (let i = 0; i < 4; i++) ball(210 + Math.round(Math.sin(time / 600 + i) * 2), 5 - ((time / 220 + i * 5) % 20) + 2, 1 + (i % 2), "#ffffff88");
  for (let y = 14; y < ceiling; y++) {
    const inset = ceiling - y;
    const [from, to] = [54 + inset, 230 - inset];
    const row = Math.floor((y - 14) / 5);
    for (let x = from; x < to; x += 1) {
      const tile = (x + (row % 2) * 4) % 8;
      box(x, y, 1, 1, (y - 14) % 5 === 4 ? "#7a3227" : tile === 0 ? "#8f3d2f" : tile < 4 ? "#c8604a" : "#b5513e");
    }
    box(from, y, 2, 1, wood);
    box(to - 2, y, 2, 1, wood);
  }
  if (season === "winter") for (let y = 14; y < ceiling; y += 1) if (y < 20) box(54 + ceiling - y, y, 176 - 2 * (ceiling - y), 1, y < 18 ? "#ffffff" : "#dbe6f0");
  box(83, 12, 118, 2, wood);
  ball(142, 30, 6, wood);
  ball(142, 30, 4, sky.dark > 0.3 && guest && !asleep ? "#ffd98c" : "#7fa9c4");
  box(142, 25, 1, 11, wood);
  box(137, 30, 11, 1, wood);

  box(left - 4, ceiling - 1, right - left + 8, ground - ceiling + 1, wood);
  box(left, ceiling + 2, right - left, 58, "#f3dcae");
  for (let x = left; x < right; x += 10) box(x, ceiling + 2, 1, 40, "#e8cd99");
  box(left, 82, right - left, 22, "#d9b57e");
  box(left, 82, right - left, 1, "#a97c4b");
  box(left, 102, right - left, 6, "#a8693f");
  box(left, 102, right - left, 1, "#c98a58");
  for (let x = left + 6; x < right; x += 18) box(x, 103, 1, 5, "#83502f");

  // The window
  box(118, 54, 30, 23, wood);
  for (let y = 0; y < 19; y++) box(120, 56 + y, 26, 1, mix(sky.top, sky.bottom, y / 18));
  if (sky.dark > 0.3) boxes([126, 60, 1, 1, "#fff"], [138, 64, 1, 1, "#fff"]);
  box(132, 56, 2, 19, wood);
  box(120, 65, 26, 1, wood);
  const curtain = ["#d9694f", "#b85240"];
  box(116, 53, 34, 2, "#8a5a36");
  for (const x of [116, 143]) boxes([x, 55, 7, 20, curtain[0]], [x + 3, 55, 1, 20, curtain[1]], [x + 6, 55, 1, 20, curtain[1]]);
  if (season === "winter") box(120, 73, 26, 2, "#ffffff");

  // The door, and its lock
  box(left - 4, 74, 5, 30, "#8a5a36");
  box(left - 3, 76, 3, 26, "#a9713f");
  box(left - 1, 88, 1, 2, agent === "alert" && beat(300) ? "#ff6a4d" : "#7dffa0");
  if (has("keybox")) boxes([51, 82, 7, 9, wood], [52, 83, 5, 7, "#8d999f"], [53, 85, 3, 2, "#ffd23f"]);

  // The pages, on the wall
  const page = (x, draw) => {
    box(x, 57, 9, 12, "#fff7e6");
    box(x + 8, 57, 1, 12, "#dccfb4");
    box(x + 4, 56, 1, 2, "#d9604f");
    draw(x);
  };
  if (has("breakdowns")) page(66, (x) => boxes([x + 4, 60, 2, 2, "#e2952b"], [x + 3, 62, 2, 2, "#e2952b"], [x + 2, 66, 5, 1, "#8d999f"]));
  if (has("area")) page(77, (x) => boxes([x + 2, 60, 2, 2, "#7dbb6a"], [x + 5, 60, 2, 3, "#6f9bf0"], [x + 2, 64, 5, 1, "#d9604f"], [x + 2, 66, 3, 1, "#8d999f"]));
  if (has("house")) page(88, (x) => boxes([x + 3, 60, 3, 1, "#d9604f"], [x + 2, 61, 5, 1, "#d9604f"], [x + 3, 62, 3, 2, "#c98b4e"], [x + 2, 66, 4, 1, "#8d999f"]));
  if (has("languages")) boxes([100, 57, 12, 9, "#3f63b5"], [101, 58, 10, 7, "#6f9bf0"], [103, 66, 2, 2, "#3f63b5"], [103, 60, 2, 3, "#fff"], [107, 60, 2, 3, "#fff"]);

  // The kitchen
  box(66, 86, 42, 17, "#8f5a2e");
  box(66, 84, 42, 3, "#e9e2d0");
  box(66, 86, 42, 1, "#b8ac94");
  box(69, 88, 13, 13, "#5c686e");
  box(71, 92, 9, 6, "#2f383d");
  if (guest && x > 74 && x < 94 && !walking) box(72, 93, 7, 4, beat(180) ? "#ff9b5c" : "#ffb35c");
  box(70, 89, 2, 1, "#d9604f");
  box(74, 89, 2, 1, "#e9e2d0");
  for (const at of [84, 96]) boxes([at, 89, 10, 12, "#a9713f"], [at + 8, 94, 1, 2, "#ffd23f"]);
  box(94, 84, 11, 2, "#8d999f");
  box(99, 77, 2, 7, "#c9d2d6");
  box(96, 77, 4, 2, "#c9d2d6");
  if (has("pans")) {
    box(66, 73, 24, 1, "#5c686e");
    for (const [at, size] of [[67, 7], [76, 6], [84, 5]]) boxes([at, 75, size, size - 2, "#5c686e"], [at, 75, size - 1, size - 3, "#8d999f"], [at + 2, 73, 1, 2, "#3a2219"]);
  }
  if (has("sensor")) boxes([98, 99, 7, 3, "#fff7e6"], [100, 97, 3, 2, "#6f9bf0"], [103, 100, 1, 1, beat(600) ? "#7dffa0" : "#3f8a43"]);

  // What stands on the floor
  if (has("fan")) {
    box(111, 91, 1, 10, "#5c686e");
    box(109, 101, 6, 1, "#5c686e");
    ball(111, 86, 5, "#5c686e");
    ball(111, 86, 4, "#c9e4f5");
    const turn = season === "summer" && guest ? beat(70, 4) : 0;
    for (const [dx, dy] of [[[0, -3], [3, 0], [0, 3], [-3, 0]], [[1, -3], [3, 1], [-1, 3], [-3, -1]], [[2, -2], [2, 2], [-2, 2], [-2, -2]], [[3, -1], [1, 3], [-3, 1], [-1, -3]]][turn]) box(111 + Math.min(0, dx), 86 + Math.min(0, dy), Math.abs(dx) + 1, Math.abs(dy) + 1, "#6f9bf0");
    box(111, 86, 1, 1, "#ffd23f");
  }
  box(116, 101, 30, 2, "#c44438");
  box(118, 101, 26, 1, "#ef8a72");
  box(120, 90, 22, 2, "#c98b4e");
  box(120, 92, 22, 1, "#8f5a2e");
  box(122, 93, 2, 9, "#8f5a2e");
  box(138, 93, 2, 9, "#8f5a2e");
  box(129, 86, 5, 4, season === "winter" ? "#d9604f" : "#6f9bf0");
  box(130, 82, 3, 4, look.leaves[0]);
  box(131, 81, 1, 1, "#ffd23f");
  if (has("cot")) {
    box(147, 90, 16, 1, "#c98b4e");
    for (let i = 0; i < 6; i++) box(147 + i * 3, 90, 1, 9, "#c98b4e");
    box(148, 95, 14, 3, "#cfe4f7");
    box(147, 98, 16, 2, "#8f5a2e");
    box(147, 100, 1, 3, "#8f5a2e");
    box(162, 100, 1, 3, "#8f5a2e");
  }

  // The bed
  box(214, 82, 4, 20, "#8f5a2e");
  box(176, 92, 40, 7, "#fff7e6");
  box(176, 99, 40, 2, "#a9713f");
  box(177, 101, 2, 2, "#5a3423");
  box(213, 101, 2, 2, "#5a3423");
  box(204, 89, 10, 5, "#ffffff");
  box(204, 93, 10, 1, "#dccfb4");
  if (guest && asleep) littleHead(context, lookOf(guest), 204, 84, true);
  box(176, asleep ? 90 : 92, 28, asleep ? 9 : 7, look.quilt[0]);
  for (let i = 0; i < 4; i++) box(178 + i * 7, asleep ? 90 : 92, 2, asleep ? 9 : 7, look.quilt[1]);
  if (has("blankets")) for (let i = 0; i < 3; i++) box(176, 88 + i * 2 + (asleep ? -1 : 1), 13, 2, ["#d9604f", "#fff7e6", "#4d8a4a"][i]);
  box(166, 92, 8, 11, "#a9713f");
  box(166, 92, 8, 1, "#c98b4e");
  box(169, 96, 2, 1, "#ffd23f");
  if (has("earplugs")) boxes([167, 89, 6, 3, "#fff7e6"], [168, 88, 2, 1, "#ffd23f"], [170, 88, 2, 1, "#f2a0a8"]);
  if (has("towels")) {
    box(180, 60, 26, 1, "#5c686e");
    ["#6f9bf0", "#fff7e6", "#ffd23f"].forEach((color, i) => boxes([182 + i * 8, 60, 6, 13, color], [182 + i * 8, 70, 6, 1, "#0000002a"]));
  } else boxes([186, 57, 16, 12, "#8f5a2e"], [187, 58, 14, 10, "#9ed0e8"], [187, 64, 14, 4, "#7dbb6a"], [191, 60, 3, 3, "#ffe27a"]);

  // The lamp
  const lit = guest && !asleep && sky.dark > 0.12;
  box(131, ceiling + 2, 1, 4, wood);
  box(127, ceiling + 6, 9, 3, lit ? "#ffd98c" : "#c98b4e");

  if (lit) {
    context.fillStyle = "rgba(255, 205, 120, 0.14)";
    for (let i = 0; i < 3; i++) context.fillRect(left + i * 14, ceiling + 2, right - left - i * 28, 61);
  }

  /* The guest */
  if (guest && !asleep) littlePerson(context, lookOf(guest), x, 103, { step: walking ? beat(130) : 0, walking, mood, bob: walking ? 0 : beat(650) });

  /* The dark, inside */
  if (sky.dark > 0.12 && !lit) {
    context.fillStyle = `rgba(22, 24, 62, ${Math.min(0.55, sky.dark * 0.9)})`;
    context.fillRect(left - 4, ceiling - 1, right - left + 8, ground - ceiling + 1);
  }
  if (guest && asleep) for (let i = 0; i < 3; i++) if (beat(500, 4) > i) letterZ(boxes, 208 + i * 5, 78 - i * 6);

  /* The agent, on its shelf. It never sleeps, so the dark doesn't cover it. */
  box(152, 76, 18, 2, "#8a5a36");
  box(154, 64, 14, 11, "#17201e");
  box(155, 65, 12, 9, "#eef3f0");
  box(155, 65, 12, 2, "#f0a92b");
  const blink = beat(2600, 12) === 0;
  for (const at of [157, 163]) box(at, blink ? 70 : 69, 2, blink ? 1 : 3, agent === "alert" ? "#d9604f" : "#17201e");
  box(160, 72, 2, 1, "#17201e");
  box(156, 75, 2, 1, "#17201e");
  box(164, 75, 2, 1, "#17201e");
  if (agent !== "idle") {
    const up = beat(260);
    box(157, 50 - up, 13, 11, "#17201e");
    box(158, 51 - up, 11, 9, agent === "alert" ? "#ffdf9a" : "#ffffff");
    box(161, 61 - up, 3, 2, "#17201e");
    if (agent === "alert") boxes([162, 52 - up, 2, 5, "#b93a26"], [162, 58 - up, 2, 1, "#b93a26"]);
    else for (let i = 0; i < 3; i++) box(160 + i * 3, 55 - up + (beat(200, 3) === i ? -1 : 0), 2, 2, "#3a6fd8");
  }

  context.restore();

  /* What falls from the sky */
  if (look.falls)
    for (let i = 0; i < (season === "winter" ? 60 : 16); i++) {
      const speed = season === "winter" ? 34 : 60;
      const y = (scatter(i, 6) * ground + time / speed) % ground;
      const px = (scatter(i, 7) * width + Math.sin(time / 900 + i) * 4 + time / 160) % width;
      if ((px > garden + 52 && px < garden + 232 && y > 12) || (season !== "winter" && px > garden + 60)) continue;
      box(px, y, season === "winter" && i % 3 ? 1 : 2, 1, look.falls);
    }
}

const letterZ = (boxes, x, y) => boxes([x, y, 4, 1, "#fff"], [x + 2, y + 1, 1, 1, "#fff"], [x + 1, y + 2, 1, 1, "#fff"], [x, y + 3, 4, 1, "#fff"]);

function littleHead(context, person, x, y, asleep = false, mood = null) {
  const [skin, skinDark] = skinOf(person);
  const [hair, hairDark] = person.cloth ?? tintOf(person);
  const { box, boxes } = brush(context, x, y);
  box(0, 1, 10, 9, "#3a2219");
  box(1, 0, 8, 11, "#3a2219");
  box(1, 2, 8, 8, skin);
  box(7, 4, 2, 5, skinDark);
  if (person.hair !== "bald") {
    box(1, 1, 8, 3, hair);
    box(6, 1, 3, 3, hairDark);
    box(1, 3, 1, 3, hair);
    box(8, 3, 1, 3, hairDark);
  }
  if (person.hair === "long" || person.hair === "scarf" || person.hair === "fringe") boxes([0, 3, 2, 8, hair], [8, 3, 2, 8, hairDark]);
  if (person.hair === "curls") boxes([-1, 1, 2, 5, hairDark], [9, 1, 2, 5, hairDark], [1, -1, 8, 2, hairDark]);
  if (person.hair === "bun") box(3, -3, 4, 3, hairDark);
  for (const top of [person.hat, person.cap, person.hood && person.top]) if (top) boxes([0, 0, 10, 3, top[1]], [1, 0, 6, 2, top[0]]);
  if (person.party) boxes([4, -4, 2, 2, "#ffd23f"], [3, -2, 4, 2, "#e0596b"]);
  if (person.beard) box(1, 7, 8, 3, hairDark);
  if (asleep || mood === "happy") boxes([2, 6, 2, 1, "#3a2219"], [6, 6, 2, 1, "#3a2219"]);
  else boxes([3, 5, 1, 2, "#3a2219"], [6, 5, 1, 2, "#3a2219"]);
  if (mood === "worried") box(4, 8, 2, 1, "#7c2a2a");
}

/** Someone standing on the floor, x being the middle of their feet. */
function littlePerson(context, person, x, floor, { step, walking, mood, bob }) {
  const [top, topDark, topLine] = person.top;
  const at = Math.round(x) - 5;
  const { box } = brush(context, at);
  const [one, two] = walking ? (step ? [1, 7] : [3, 5]) : [2, 6];
  box(one, floor - 5, 3, 5, "#3b4a63");
  box(two, floor - 5, 3, 5, "#2d3a50");
  box(one, floor - 1, 3, 1, "#3a2219");
  box(two, floor - 1, 3, 1, "#3a2219");
  box(0, floor - 12 + bob, 10, 8, "#3a2219");
  box(1, floor - 12 + bob, 8, 7, top);
  box(6, floor - 12 + bob, 3, 7, topDark);
  box(0, floor - 11 + bob, 1, 5, topLine);
  box(9, floor - 11 + bob, 1, 5, topLine);
  if (person.wool) box(1, floor - 13 + bob, 8, 2, person.wool[0]);
  littleHead(context, person, at, floor - 22 + bob, false, mood);
  if (mood === "happy") {
    box(12, floor - 26, 2, 2, "#ef6a5a");
    box(15, floor - 26, 2, 2, "#ef6a5a");
    box(12, floor - 25, 5, 2, "#ef6a5a");
    box(13, floor - 23, 3, 1, "#ef6a5a");
    box(14, floor - 22, 1, 1, "#ef6a5a");
  }
}

export const spotOf = (hour) => spots[placeOf(hour)];
export { spots };
