// The agent itself: a lit window with a face. Colours are written in the drawing
// so that it can also be painted on the licence.
const ink = "#17201e";
const line = `fill="none" stroke="${ink}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"`;
const dots = `<ellipse cx="36" cy="46" rx="5" ry="7.5" fill="${ink}"/><ellipse cx="64" cy="46" rx="5" ry="7.5" fill="${ink}"/>`;
const cheeks = `<circle cx="23" cy="58" r="6" fill="#f3b9a4"/><circle cx="77" cy="58" r="6" fill="#f3b9a4"/>`;

const faces = {
  idle: { eyes: dots, mouth: `<path d="M42 61q8 6 16 0" ${line}/>` },
  think: { eyes: dots, mouth: `<path d="M45 63h11" ${line}/>` },
  happy: {
    eyes: `<path d="M29 48q7-9 14 0M57 48q7-9 14 0" ${line}/>`,
    mouth: `${cheeks}<path d="M37 56h26q-1 15-13 15t-13-15z" fill="${ink}"/><path d="M43 67q7-5 14 0q-3 4-7 4t-7-4z" fill="#e0705a"/>`,
  },
  full: {
    eyes: `<path d="M30 40l11 6l-11 6M70 40l-11 6l11 6" ${line}/>`,
    mouth: `<circle cx="22" cy="60" r="9" fill="#f3b9a4"/><circle cx="78" cy="60" r="9" fill="#f3b9a4"/><path d="M41 63q4.5-5 9 0t9 0" ${line}/>`,
  },
  oops: {
    eyes: `<circle cx="36" cy="45" r="9" fill="#fff" stroke="${ink}" stroke-width="3"/><circle cx="64" cy="45" r="9" fill="#fff" stroke="${ink}" stroke-width="3"/><circle cx="36" cy="46" r="3" fill="${ink}"/><circle cx="64" cy="46" r="3" fill="${ink}"/>`,
    mouth: `<ellipse cx="50" cy="66" rx="5" ry="5.5" fill="${ink}"/>`,
  },
};

/** What the player can put on the agent. Some of it has to be earned: see wardrobe.js. */
export const colors = { amber: "#f0a92b", blue: "#6f9bf0", green: "#5fbf8f", red: "#e8735a", pink: "#f09bb8", violet: "#a58be0" };

const metal = `fill="none" stroke="${ink}" stroke-linecap="round" stroke-linejoin="round"`;
export const hats = {
  none: "",
  flower: `<path d="M80 12q-6 8-4 14" ${metal} stroke-width="3"/>${[0, 72, 144, 216, 288].map((turn) => `<circle cx="82" cy="-2" r="6" fill="#f09bb8" stroke="${ink}" stroke-width="2.5" transform="rotate(${turn} 82 6)"/>`).join("")}<circle cx="82" cy="6" r="5" fill="#ffd98c" stroke="${ink}" stroke-width="2.5"/>`,
  glasses: `<circle cx="35" cy="46" r="13" fill="#a9c4f255" stroke="${ink}" stroke-width="4"/><circle cx="65" cy="46" r="13" fill="#a9c4f255" stroke="${ink}" stroke-width="4"/><path d="M48 44q2-3 4 0M22 43l-11-3M78 43l11-3" ${metal} stroke-width="4"/>`,
  headphones: `<path d="M8 42Q6-8 50-8Q94-8 92 42" ${metal} stroke-width="9"/><path d="M8 42Q6-8 50-8Q94-8 92 42" fill="none" stroke="#d9694f" stroke-width="4"/><rect x="-1" y="34" width="14" height="27" rx="7" fill="#d9694f" stroke="${ink}" stroke-width="3"/><rect x="87" y="34" width="14" height="27" rx="7" fill="#d9694f" stroke="${ink}" stroke-width="3"/>`,
  detective: `<path d="M24 6q0-24 26-24t26 24z" fill="#a98467" stroke="${ink}" stroke-width="3"/><path d="M26 0h48v7h-48z" fill="${ink}"/><path d="M8 10q42-14 84 0q-42 8-84 0z" fill="#8f6b48" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/>`,
  helmet: `<path d="M17 8q0-29 33-29t33 29z" fill="#ffc93c" stroke="${ink}" stroke-width="3"/><path d="M42-20h16v27h-16z" fill="#ffe08a" stroke="${ink}" stroke-width="3"/><rect x="8" y="4" width="84" height="8" rx="4" fill="#ffc93c" stroke="${ink}" stroke-width="3"/>`,
  porter: `<path d="M27 5l-5-21q28-9 56 0l-5 21z" fill="#b93a26" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/><path d="M26 5l-2-8q26-7 52 0l-2 8z" fill="#ffd98c" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/><path d="M20 9q30-10 60 0q-30 9-60 0z" fill="${ink}"/>`,
  party: `<path d="M34 7L50-27L66 7q-16 6-32 0z" fill="#6f9bf0" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/><circle cx="50" cy="-27" r="6" fill="#ffd98c" stroke="${ink}" stroke-width="2.5"/><circle cx="46" cy="-6" r="3" fill="#fff"/><circle cx="55" cy="0" r="3" fill="#ffd98c"/><circle cx="51" cy="-14" r="2.4" fill="#f09bb8"/>`,
  graduate: `<path d="M27 6v-12h46v12q-23 9-46 0z" fill="#46568f" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/><path d="M50-27L97-11L50 4L3-11z" fill="#5c70b8" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/><path d="M50-12L86-6v16" fill="none" stroke="#ffd23f" stroke-width="3" stroke-linejoin="round"/><circle cx="86" cy="13" r="4.5" fill="#ffd23f" stroke="${ink}" stroke-width="2"/>`,
  crown: `<path d="M22 8L17-19L35-6L50-25L65-6L83-19L78 8z" fill="#ffd23f" stroke="${ink}" stroke-width="3" stroke-linejoin="round"/><circle cx="50" cy="-1" r="4" fill="#d9694f"/><circle cx="33" cy="1" r="3" fill="#6f9bf0"/><circle cx="67" cy="1" r="3" fill="#5fbf8f"/>`,
};

export const plainLook = { color: "amber", hat: "none" };
let worn = plainLook;
/** The agent looks the same everywhere: in the rooms, in the bubbles and on the licence. */
export const wear = (look) => (worn = { ...plainLook, ...look });

/** The drawing alone, to place the agent inside another picture. */
export function drawing(mood = "idle", { color, hat } = worn) {
  const { eyes, mouth } = faces[mood];
  return `<g class="body">
      <rect x="9" y="7" width="82" height="72" rx="15" fill="#eef3f0" stroke="${ink}" stroke-width="3"/>
      <path d="M10.5 27v-5a13.5 13.5 0 0 1 13.5-13.5h52a13.5 13.5 0 0 1 13.5 13.5v5z" fill="${colors[color]}"/>
      <circle cx="24" cy="17.5" r="2.5" fill="${ink}"/><circle cx="33" cy="17.5" r="2.5" fill="${ink}"/>
      <g class="look"><g class="eyes">${eyes}</g></g>
      ${mouth}${hats[hat]}
    </g>`;
}

/** tall: leaves room for the hat inside the picture. */
export function mascot(mood = "idle", { look = worn, tall = false } = {}) {
  const [y, height] = tall ? [-34, 126] : [0, 92];
  return `<svg xmlns="http://www.w3.org/2000/svg" class="mascot ${mood}" viewBox="0 ${y} 100 ${height}" width="100" height="${height}" aria-hidden="true">
    <path d="M34 76v11M66 76v11" fill="none" stroke="${ink}" stroke-width="9" stroke-linecap="round"/>
    <path d="M34 76v11M66 76v11" fill="none" stroke="#eef3f0" stroke-width="4" stroke-linecap="round"/>
    ${drawing(mood, look)}
  </svg>`;
}

/** The eyes follow the pointer. */
export function followPointer() {
  addEventListener("pointermove", ({ clientX, clientY }) => {
    for (const element of document.querySelectorAll(".mascot")) {
      const box = element.getBoundingClientRect();
      const x = clientX - (box.left + box.width / 2);
      const y = clientY - (box.top + box.height / 2);
      const distance = Math.max(Math.hypot(x, y), 60);
      element.style.setProperty("--look-x", (x / distance).toFixed(2));
      element.style.setProperty("--look-y", (y / distance).toFixed(2));
    }
  });
}
