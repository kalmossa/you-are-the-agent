// The guide of the first game: a light on one part of the screen at a time, and the agent who explains.
import { mascot } from "./mascot.js";
import { esc, save, t } from "./ui.js";

// What is lit, and what is said about it.
const stops = [
  ["companion", ".companion"],
  ["window", ".game .window"],
  ["tools", ".tools ul"],
  ["steps", ".steps"],
  ["help", "[data-do=showMe]"],
];

let dialog = null;
let index = 0;

export const isNeeded = () => !save.get("tour", false);

function place() {
  if (!dialog) return;
  const target = document.querySelector(stops[index][1]);
  const says = dialog.querySelector(".tour-says");
  const light = dialog.querySelector(".tour-light");
  const box = target.getBoundingClientRect();
  const [top, bottom] = [Math.max(box.top - 8, 6), Math.min(box.bottom + 8, innerHeight - 6)];
  Object.assign(light.style, { left: `${box.left - 8}px`, top: `${top}px`, width: `${box.width + 16}px`, height: `${bottom - top}px` });
  // Beside the light when there is room, otherwise under it, above it, or over its lower part.
  const { width, height } = says.getBoundingClientRect();
  const beside = box.left - width - 32 > 8 ? box.left - width - 32 : box.right + width + 32 < innerWidth ? box.right + 32 : null;
  const left = beside ?? Math.min(Math.max(box.left, 12), innerWidth - width - 12);
  const under = bottom + height + 20 < innerHeight ? bottom + 16 : top - height - 16 > 8 ? top - height - 16 : innerHeight - height - 16;
  Object.assign(says.style, { left: `${left}px`, top: `${beside === null ? under : Math.min(Math.max(top, 12), innerHeight - height - 16)}px` });
}

function show() {
  const [name, selector] = stops[index];
  document.querySelector(selector).scrollIntoView({ block: "center" });
  const last = index === stops.length - 1;
  dialog.innerHTML = `<div class="tour-light"></div>
    <div class="tour-says">${mascot(index ? "idle" : "happy")}<div><p id="tour-text">${esc(t().tour.steps[name])}</p>
      <div class="row"><button class="button main" data-tour="next" autofocus>${esc(last ? t().tour.go : t().tour.next)}</button>${last ? "" : `<button class="quiet" data-tour="skip">${esc(t().tour.skip)}</button>`}</div></div></div>`;
  place();
  dialog.querySelector("[data-tour=next]").focus();
}

export function startTour() {
  if (dialog) return;
  index = 0;
  dialog = document.createElement("dialog");
  dialog.className = "tour";
  dialog.setAttribute("aria-labelledby", "tour-text");
  dialog.addEventListener("click", ({ target }) => {
    const button = target.closest("[data-tour]");
    if (!button) return;
    if (button.dataset.tour === "skip" || index === stops.length - 1) return dialog.close();
    index++;
    show();
  });
  dialog.addEventListener("close", () => {
    dialog.remove();
    dialog = null;
    save.set("tour", true);
  });
  document.body.append(dialog);
  dialog.showModal();
  show();
}

/** The player has gone elsewhere: the guide will come back in the next game. */
export function stopTour() {
  dialog?.remove();
  dialog = null;
}

// The page moves under the light when it scrolls, and when its fonts arrive.
addEventListener("resize", place);
addEventListener("scroll", place, { passive: true });
new ResizeObserver(place).observe(document.body);
addEventListener("scroll", place, true);
