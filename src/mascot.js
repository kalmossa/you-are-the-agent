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

/** The drawing alone, to place the agent inside another picture. */
export function drawing(mood = "idle") {
  const { eyes, mouth } = faces[mood];
  return `<g class="body">
      <rect x="9" y="7" width="82" height="72" rx="15" fill="#eef3f0" stroke="${ink}" stroke-width="3"/>
      <path d="M10.5 27v-5a13.5 13.5 0 0 1 13.5-13.5h52a13.5 13.5 0 0 1 13.5 13.5v5z" fill="#f0a92b"/>
      <circle cx="24" cy="17.5" r="2.5" fill="${ink}"/><circle cx="33" cy="17.5" r="2.5" fill="${ink}"/>
      <g class="look"><g class="eyes">${eyes}</g></g>
      ${mouth}
    </g>`;
}

export function mascot(mood = "idle") {
  return `<svg xmlns="http://www.w3.org/2000/svg" class="mascot ${mood}" viewBox="0 0 100 92" width="100" height="92" aria-hidden="true">
    <path d="M34 76v11M66 76v11" fill="none" stroke="${ink}" stroke-width="9" stroke-linecap="round"/>
    <path d="M34 76v11M66 76v11" fill="none" stroke="#eef3f0" stroke-width="4" stroke-linecap="round"/>
    ${drawing(mood)}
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
