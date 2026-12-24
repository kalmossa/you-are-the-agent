// Practice for the interview: one question at a time, in writing or out loud. The questions are read from the page, and the answer never leaves it.
import { course, keepCourse } from "./storage.js";

const seconds = 120;

export function open(t) {
  const stage = document.querySelector("#stage");
  const all = [...document.querySelectorAll(".ask")].map((place) => ({
    id: place.dataset.ask,
    theme: place.closest(".theme").dataset.theme,
    level: place.dataset.level,
    ask: place.querySelector("summary").firstChild.textContent.trim(),
    askHtml: place.querySelector("summary").innerHTML,
    points: [...place.querySelectorAll(".points li")].map((point) => point.innerHTML),
    sample: place.querySelector(".sample").innerHTML,
    flag: place.querySelector(".flag")?.innerHTML,
    see: place.querySelector(".see")?.innerHTML ?? "",
  }));
  const themes = [...document.querySelectorAll(".theme")].map((theme) => [theme.dataset.theme, theme.querySelector("h2").textContent]);
  let [theme, level, timer, last, answer] = ["", "", 0, null, ""];

  const options = (list, chosen) => `<option value="">${t.all}</option>${list.map(([value, name]) => `<option value="${value}" ${value === chosen ? "selected" : ""}>${name}</option>`).join("")}`;
  const filters = () => `<div class="filters"><label>${t.theme}<select data-pick="theme">${options(themes, theme)}</select></label><label>${t.level}<select data-pick="level">${options(Object.entries(t.levels), level)}</select></label></div>`;

  function ask() {
    const { said } = course();
    const fitting = all.filter((q) => (!theme || q.theme === theme) && (!level || q.level === level));
    const fresh = fitting.filter((q) => !said.includes(q.id) && q.id !== last?.id);
    const pool = fresh.length ? fresh : fitting.length ? fitting : all;
    last = pool[Math.floor(Math.random() * pool.length)];
    stage.innerHTML = `${filters()}<div class="stage-card"><p class="clock" role="timer"></p><h3 tabindex="-1">${last.askHtml}</h3><label class="your-answer"><b>${t.yourAnswer}</b><textarea rows="5" placeholder="${t.writeHere}"></textarea></label><p class="row"><button class="button main" data-show>${t.showPoints}</button><button class="button" data-ask-one>${t.another}</button></p></div>`;
    const end = Date.now() + seconds * 1000;
    const tick = () => {
      const left = Math.round((end - Date.now()) / 1000);
      const place = stage.querySelector(".clock");
      if (!place) return clearInterval(timer);
      place.textContent = `${left < 0 ? "+" : ""}${Math.floor(Math.abs(left) / 60)}:${String(Math.abs(left) % 60).padStart(2, "0")}`;
      place.classList.toggle("late", left < 0);
    };
    clearInterval(timer);
    timer = setInterval(tick, 1000);
    tick();
  }

  function show() {
    clearInterval(timer);
    answer = stage.querySelector("textarea").value.trim();
    stage.querySelector(".stage-card").innerHTML = `<h3 tabindex="-1">${last.askHtml}</h3>${answer ? `<h4>${t.yourAnswer}</h4><p class="mine"></p>` : ""}<h4>${t.expected}</h4><p>${t.tick}</p><ul class="points">${last.points.map((point) => `<li><label><input type="checkbox" /><span>${point}</span></label></li>`).join("")}</ul>
      <p class="score" aria-live="polite">${t.ticked(0, last.points.length)}</p><h4>${t.sample}</h4><p>${last.sample}</p>${last.flag ? `<p class="flag">${last.flag}</p>` : ""}<p>${last.see}</p>
      <p class="row"><button class="button main" data-known>${t.know}</button><button class="button" data-ask-one>${t.again2}</button></p>`;
    if (answer) stage.querySelector(".mine").textContent = answer;
    stage.querySelector("h3").focus();
  }

  // The clock is for those who speak. It goes away for those who write.
  stage.addEventListener("input", ({ target }) => {
    if (target.matches("textarea")) stage.querySelector(".clock").hidden = target.value !== "";
  });
  stage.addEventListener("change", ({ target }) => {
    if (target.dataset.pick) {
      [theme, level] = [...stage.querySelectorAll("select")].map((select) => select.value);
      ask();
    } else if (target.type === "checkbox") stage.querySelector(".score").textContent = t.ticked(stage.querySelectorAll("input:checked").length, last.points.length);
  });
  stage.addEventListener("click", ({ target }) => {
    if (target.closest("[data-show]")) return show();
    if (target.closest("[data-known]")) keepCourse({ said: [...new Set([...course().said, last.id])] });
    if (target.closest("[data-known], [data-ask-one]")) {
      ask();
      stage.querySelector("h3").focus();
    }
  });
  stage.innerHTML = `${filters()}<p class="row"><button class="button main" data-ask-one>${t.start}</button></p>`;
}
