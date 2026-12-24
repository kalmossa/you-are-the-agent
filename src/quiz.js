// A question with its answers: the same one in a lesson, in a test and in the exam.
import { course, keepCourse } from "./storage.js";

const today = () => Math.floor(Date.now() / 86_400_000);
/** A question that was missed comes back after one day, then three, then seven. Then it's known. */
const waits = [1, 3, 7];

export function remember(id, right) {
  const { missed } = course();
  const seen = missed[id];
  if (!right) missed[id] = { step: 0, due: today() + waits[0] };
  else if (seen && seen.due <= today()) {
    if (seen.step + 1 < waits.length) missed[id] = { step: seen.step + 1, due: today() + waits[seen.step + 1] };
    else delete missed[id];
  } else return;
  keepCourse({ missed });
}
export const toReview = () => Object.entries(course().missed).filter(([, { due }]) => due <= today()).map(([id]) => id);

/** Waits for an answer to a question of the page, shows the reasons, and says if it was right. */
export function listen(question, done) {
  question.addEventListener("click", ({ target }) => {
    const chosen = target.closest("button");
    if (!chosen || question.classList.contains("answered")) return;
    const right = chosen.hasAttribute("data-right");
    question.classList.add("answered");
    for (const button of question.querySelectorAll("button")) {
      button.disabled = true;
      button.classList.toggle("good", button.hasAttribute("data-right"));
    }
    chosen.classList.add("chosen");
    remember(question.dataset.q, right);
    done(right, chosen);
  });
}
export function reset(question) {
  question.classList.remove("answered");
  for (const button of question.querySelectorAll("button")) {
    button.disabled = false;
    button.className = "";
  }
}

export const questionHtml = (question, title) =>
  `<fieldset class="q" data-q="${question.id}"><legend>${title ?? ""}${question.ask}</legend><ul>${question.answers.map((answer) => `<li><button type="button" ${answer.right ? "data-right" : ""}>${answer.text}</button><p class="why">${answer.why}</p></li>`).join("")}</ul></fieldset>`;
