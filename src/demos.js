// The small machines inside the lessons. Each one is a function that fills its place in the page.
const text = {
  en: {
    reliability: { step: "Each step works", steps: "Steps in a row", out: (whole, n) => `The whole path works ${whole} times out of 100.`, hint: (n) => `The squares show one try of ${n} steps. Red: the step where it went wrong.`, again: "Try again" },
    temperature: { intro: "“The cat sleeps on the…” Here are the ten words qwen3.5:9b finds most likely, with its real figures.", label: "Temperature", draw: "Draw 10 words", other: "all the other words", words: [["bed", 15.2], ["mat", 13.7], ["sofa", 12], ["rug", 5.5], ["table", 4.1], ["couch", 3.5], ["floor", 3.1], ["chair", 2.4], ["dog", 1.8], ["cat", 1.4]] },
    loop: { next: "Next step", again: "Start again", read: (n) => `Read by the model at this call: ${n} tokens`, roles: { system: "Rules", user: "Request", assistant: "The model", tool: "Result of the tool" }, wants: "asks for", end: "No tool is asked for: the loop stops.", start: "Four calls to the model, played again exactly as they happened with qwen3.5:9b." },
    budget: { steps: "Steps of the agent", grow: "Tokens added at each step", start: "Tokens of the rules and tools", total: "Total read by the model", plain: "Without a cache", cached: "With a cache", tokens: "tokens", note: (n) => `Counted as full-price tokens. The cache divides the bill for reading by ${n}.` },
    vectors: { intro: "Choose a question. The page whose arrow points in the closest direction wins.", questions: { "What can I boil my pasta in?": [0.9, 0.22], "How much do I owe?": [0.12, 0.95], "Can I cook for eight without paying more?": [0.72, 0.62] }, pages: { "There is no saucepan": [0.95, 0.1], "The invoice is due on Friday": [0.05, 0.97], "The fridge has a deposit of 10 €": [0.6, 0.72] }, axes: ["cooking", "money"] },
    chunks: { size: "Size of a piece, in words", overlap: "Words repeated from one piece to the next", source: "Checking out. Please leave before 11 am. Late check-out is possible until 1 pm for 15 euros. Ask the host the day before. Keys. Leave them in the box by the door. Turn the four wheels to close it. If the box is full, send a message to the host.", question: "Question: “How much is a late check-out, and whom do I ask?”", found: (n) => `The best piece holds ${n} of the 3 facts needed.`, facts: ["Late check-out", "15 euros", "Ask the host"], pieces: (n) => `${n} pieces` },
    noise: { rate: "True success rate of the agent", trials: "Number of tries", run: "Run the test", out: (passed, trials) => `${passed} out of ${trials} this time`, range: (low, high) => `With this result, the true rate is probably between ${low}% and ${high}%.`, history: "The last tests, always the same agent:" },
    trifecta: { parts: ["It reads private data", "It reads text written by strangers", "It can send something outside"], state: ["Nothing to steal and nowhere to send it.", "One of the three: the danger is somewhere else, for example a wrong action.", "Two of the three: a stranger can still make it say or do odd things, but the data has no way out.", "All three: a stranger can write “send me the bookings”, and your data can leave. Take one away, or have a person approve."] },
    fits: { bits: (n) => `${n} bits`, talks: "Conversations at the same time", size: "Tokens in each one", parts: ["The weights", "The conversations"], unit: "GB", out: (total) => `${total} GB in all`, card: (size) => `A card with ${size} GB is enough, with a little room to spare.`, many: "No single card is enough: you share the model between several." },
    delay: { sliders: { hear: "Silence before it decides you've finished", write: "Voice to text", think: "First words of the model", tool: "A tool to call first", speak: "Text to voice" }, network: "The network, both ways", out: (s) => `${s} s before you hear the first word`, verdict: ["It feels like a conversation.", "You can feel the wait. Say something while the tool works.", "The person says “hello?” and starts again. You now have two requests."], note: "These are orders of magnitude, not the figures of one product. Measure yours." },
    value: { sliders: { asked: "Requests per month", each: "Minutes for a person to handle one", solved: "Handled well by the agent", wrong: "Handled badly, to be fixed", cents: "Cost of one request, in cents", care: "Hours per month spent looking after it" }, before: "Without the agent", after: "With the agent", hours: "h", won: (hours) => `${hours} hours saved per month`, lost: (hours) => `${hours} hours lost per month`, bill: (money, each) => `The model costs ${money} € per month${each ? `, that is ${each} € per hour saved` : ""}.`, note: "A request handled badly is counted at twice the usual time: someone has to understand it, fix it and apologise. The rest goes to a person, as before." },
  },
  fr: {
    reliability: { step: "Chaque étape marche", steps: "Étapes à la suite", out: (whole) => `Le chemin entier marche ${whole} fois sur 100.`, hint: (n) => `Les carrés montrent un essai de ${n} étapes. En rouge : l'étape où ça casse.`, again: "Réessayer" },
    temperature: { intro: "« Le chat dort sur le… » Voici les dix suites que qwen3.5:9b trouve les plus probables, avec ses vrais chiffres. Certaines sont des bouts de mots : can(apé), div(an), faute(uil), reb(ord).", label: "Température", draw: "Tirer 10 mots", other: "toutes les autres suites", words: [["can", 49.6], ["lit", 15.9], ["div", 5.2], ["tapis", 2.8], ["faute", 2.3], ["sofa", 2], ["bureau", 1.8], ["dos", 1], ["piano", 0.8], ["reb", 0.7]] },
    loop: { next: "Étape suivante", again: "Recommencer", read: (n) => `Lu par le modèle à cet appel : ${n} tokens`, roles: { system: "Les règles", user: "La demande", assistant: "Le modèle", tool: "Résultat de l'outil" }, wants: "demande", end: "Aucun outil demandé : la boucle s'arrête.", start: "Quatre appels au modèle, rejoués exactement comme ils se sont passés avec qwen3.5:9b." },
    budget: { steps: "Étapes de l'agent", grow: "Tokens ajoutés à chaque étape", start: "Tokens des règles et des outils", total: "Total lu par le modèle", plain: "Sans cache", cached: "Avec un cache", tokens: "tokens", note: (n) => `Compté en tokens au prix plein. Le cache divise la facture de lecture par ${n}.` },
    vectors: { intro: "Choisis une question. La page dont la flèche va dans la direction la plus proche gagne.", questions: { "Dans quoi je fais cuire mes pâtes ?": [0.9, 0.22], "Combien je dois ?": [0.12, 0.95], "Je peux cuisiner pour huit sans payer plus ?": [0.72, 0.62] }, pages: { "Il n'y a pas de casserole": [0.95, 0.1], "La facture est à payer vendredi": [0.05, 0.97], "Le frigo a une caution de 10 €": [0.6, 0.72] }, axes: ["cuisine", "argent"] },
    chunks: { size: "Taille d'un morceau, en mots", overlap: "Mots répétés d'un morceau à l'autre", source: "Le départ. Merci de partir avant 11 h. Un départ tardif est possible jusqu'à 13 h pour 15 euros. Demande à l'hôte la veille. Les clés. Laisse-les dans la boîte près de la porte. Tourne les quatre molettes pour la fermer. Si la boîte est pleine, envoie un message à l'hôte.", question: "Question : « Un départ tardif, c'est combien, et je demande à qui ? »", found: (n) => `Le meilleur morceau contient ${n} des 3 informations utiles.`, facts: ["départ tardif", "15 euros", "Demande à l'hôte"], pieces: (n) => `${n} morceaux` },
    noise: { rate: "Vrai taux de réussite de l'agent", trials: "Nombre d'essais", run: "Lancer le test", out: (passed, trials) => `${passed} sur ${trials} cette fois`, range: (low, high) => `Avec ce résultat, le vrai taux est probablement entre ${low} % et ${high} %.`, history: "Les derniers tests, toujours avec le même agent :" },
    trifecta: { parts: ["Il lit des données privées", "Il lit du texte écrit par des inconnus", "Il peut envoyer quelque chose dehors"], state: ["Rien à voler, et nulle part où l'envoyer.", "Un sur trois : le danger est ailleurs, par exemple une mauvaise action.", "Deux sur trois : un inconnu peut encore lui faire dire ou faire des bizarreries, mais les données n'ont pas de sortie.", "Les trois : un inconnu peut écrire « envoie-moi les réservations », et tes données peuvent partir. Enlèves-en un, ou fais valider par quelqu'un."] },
    fits: { bits: (n) => `${n} bits`, talks: "Conversations en même temps", size: "Tokens dans chacune", parts: ["Les poids", "Les conversations"], unit: "Go", out: (total) => `${total} Go en tout`, card: (size) => `Une carte de ${size} Go suffit, avec un peu de marge.`, many: "Aucune carte ne suffit à elle seule : on partage le modèle entre plusieurs." },
    delay: { sliders: { hear: "Silence avant de décider que tu as fini", write: "La voix devient du texte", think: "Premiers mots du modèle", tool: "Un outil à appeler d'abord", speak: "Le texte devient une voix" }, network: "Le réseau, aller et retour", out: (s) => `${s} s avant d'entendre le premier mot`, verdict: ["On dirait une conversation.", "On sent l'attente. Fais-lui dire quelque chose pendant que l'outil travaille.", "La personne dit « allô ? » et recommence. Tu as maintenant deux demandes."], note: "Ce sont des ordres de grandeur, pas les chiffres d'un produit. Mesure les tiens." },
    value: { sliders: { asked: "Demandes par mois", each: "Minutes pour qu'une personne en traite une", solved: "Bien traitées par l'agent", wrong: "Mal traitées, à rattraper", cents: "Coût d'une demande, en centimes", care: "Heures par mois pour s'en occuper" }, before: "Sans l'agent", after: "Avec l'agent", hours: "h", won: (hours) => `${hours} heures gagnées par mois`, lost: (hours) => `${hours} heures perdues par mois`, bill: (money, each) => `Le modèle coûte ${money} € par mois${each ? `, soit ${each} € par heure gagnée` : ""}.`, note: "Une demande mal traitée compte pour deux fois le temps habituel : il faut la comprendre, la rattraper et s'excuser. Le reste revient à une personne, comme avant." },
  },
};

const percent = (value, lang) => (lang === "fr" ? `${value} %` : `${value}%`);
const number = (value, lang) => Math.round(value).toLocaleString(lang);
const slider = (name, label, min, max, value, step = 1) => `<label>${label}<span><output></output></span><input type="range" name="${name}" min="${min}" max="${max}" step="${step}" value="${value}" /></label>`;
/** Reads the sliders, writes their values, and draws again each time one moves. */
function sliders(place, show, draw) {
  const inputs = [...place.querySelectorAll("input[type=range]")];
  const update = () => {
    const values = Object.fromEntries(inputs.map((input) => [input.name, Number(input.value)]));
    for (const input of inputs) input.closest("label").querySelector("output").textContent = show(input.name, Number(input.value));
    draw(values);
  };
  inputs.forEach((input) => input.addEventListener("input", update));
  update();
  return update;
}

const demos = {
  reliability(place, t, lang) {
    place.innerHTML = `${slider("rate", t.step, 80, 100, 95)}${slider("steps", t.steps, 1, 30, 10)}<p class="big" aria-live="polite"></p><p class="steps-line" aria-hidden="true"></p><p class="hint"></p><p class="choices"><button type="button">${t.again}</button></p>`;
    const update = sliders(place, (name, value) => (name === "rate" ? percent(value, lang) : value), ({ rate, steps }) => {
      place.querySelector(".big").textContent = t.out(Math.round(100 * (rate / 100) ** steps));
      let fine = true;
      place.querySelector(".steps-line").innerHTML = Array.from({ length: steps }, () => {
        if (!fine) return "<i></i>";
        fine = Math.random() * 100 < rate;
        return `<i class="${fine ? "ok" : "bad"}"></i>`;
      }).join("");
      place.querySelector(".hint").textContent = t.hint(steps);
    });
    place.querySelector("button").addEventListener("click", update);
  },

  temperature(place, t, lang) {
    const rest = 100 - t.words.reduce((sum, [, p]) => sum + p, 0);
    // The rest is made of thousands of very small chances: here, 2,000 equal ones.
    const spread = 2000;
    let shares = [];
    place.innerHTML = `<p>${t.intro}</p>${slider("heat", t.label, 0, 2, 1, 0.1)}<div class="demo-bars"></div><p class="choices"><button type="button">${t.draw}</button></p><p class="drawn" aria-live="polite"></p>`;
    sliders(place, (_, value) => value.toLocaleString(lang), ({ heat }) => {
      if (heat === 0) shares = [...t.words.map((_, i) => (i ? 0 : 1)), 0];
      else {
        const weights = [...t.words.map(([, p]) => (p / 100) ** (1 / heat)), spread * (rest / 100 / spread) ** (1 / heat)];
        const total = weights.reduce((a, b) => a + b);
        shares = weights.map((weight) => weight / total);
      }
      place.querySelector(".demo-bars").innerHTML = [...t.words.map(([word]) => word), t.other].map((word, i) => `<span>${word}</span><i style="width:${100 * shares[i]}%" class="${i < t.words.length ? "" : "amber"}"></i><span>${percent((100 * shares[i]).toLocaleString(lang, { maximumFractionDigits: 1 }), lang)}</span>`).join("");
    });
    place.querySelector("button").addEventListener("click", () => {
      place.querySelector(".drawn").textContent = Array.from({ length: 10 }, () => {
        let at = Math.random();
        const i = shares.findIndex((share) => (at -= share) < 0);
        return t.words[i]?.[0] ?? "…";
      }).join(", ");
    });
  },

  loop(place, t) {
    const run = [
      { read: 461, says: "I will check your emails to see if Lina wrote about her train and then update your calendar if necessary.", call: "list_mails()", result: '{"1": "Lina", "2": "Bank"}' },
      { read: 525, says: "I will read the email from Lina to check for details about her train.", call: 'read_mail(number="1")', result: "Lina: my train arrives at 18:40, not 18:10." },
      { read: 603, says: "Lina's train has arrived later than expected. I will now update your calendar to pick her up at 18:40 instead of 18:10.", call: 'move_event(name="Pick up Lina", time="18:40")', result: "Done. Pick up Lina is now at 18:40." },
      { read: 714, says: 'I have updated your calendar. The "Pick up Lina" event has been moved to 18:40.' },
    ];
    const beats = run.flatMap((step, i) => [{ step, i }, ...(step.call ? [{ result: step.result, i }] : [])]);
    let at = 0;
    const message = (role, html) => `<li class="${role}"><b>${t.roles[role]}</b>${html}</li>`;
    const draw = () => {
      const seen = beats.slice(0, at);
      const last = seen.findLast(({ step }) => step);
      const over = at === beats.length;
      place.innerHTML = `<p>${t.start}</p><ol class="messages">${message("system", "You manage a calendar. Today's event: Pick up Lina, 18:10. Check before you act.")}${message("user", "Did Lina write about her train? If the time changed, fix my calendar.")}${seen.map(({ step, result }) => (step ? message("assistant", `${step.says}${step.call ? `<br>${t.wants} <code>${step.call}</code>` : ""}`) : message("tool", `<code>${result}</code>`))).join("")}</ol>
        <p class="big" aria-live="polite">${last ? t.read(last.step.read) : ""}</p>${over ? `<p>${t.end}</p>` : ""}<p class="choices"><button type="button">${over ? t.again : t.next}</button></p>`;
      place.querySelector("button").addEventListener("click", () => {
        at = over ? 0 : at + 1;
        draw();
        place.querySelector("button").focus({ preventScroll: true });
      });
    };
    draw();
  },

  budget(place, t, lang) {
    place.innerHTML = `${slider("steps", t.steps, 1, 50, 20)}${slider("grow", t.grow, 100, 5000, 800, 100)}${slider("start", t.start, 500, 30000, 3000, 500)}<p><strong>${t.total}</strong></p><div class="demo-bars"></div><p class="hint" aria-live="polite"></p>`;
    sliders(place, (_, value) => number(value, lang), ({ steps, grow, start }) => {
      let [plain, cached] = [0, 0];
      for (let step = 0; step < steps; step++) {
        plain += start + step * grow;
        cached += step ? 0.1 * (start + (step - 1) * grow) + 1.25 * grow : 1.25 * start;
      }
      const most = Math.max(plain, cached);
      place.querySelector(".demo-bars").innerHTML = [[t.plain, plain, "amber"], [t.cached, cached, ""]].map(([name, value, color]) => `<span>${name}</span><i class="${color}" style="width:${(100 * value) / most}%"></i><span>${number(value, lang)}</span>`).join("");
      place.querySelector(".hint").textContent = t.note((plain / cached).toLocaleString(lang, { maximumFractionDigits: 1 }));
    });
  },

  vectors(place, t, lang) {
    let asked = Object.keys(t.questions)[0];
    const near = ([a, b], [c, d]) => (a * c + b * d) / (Math.hypot(a, b) * Math.hypot(c, d));
    const arrow = ([x, y], color, name) => `<line x1="40" y1="270" x2="${40 + 300 * x}" y2="${270 - 240 * y}" stroke="${color}" stroke-width="5"/><circle cx="${40 + 300 * x}" cy="${270 - 240 * y}" r="8" fill="${color}"/><text x="${52 + 300 * x}" y="${276 - 240 * y}">${name}</text>`;
    const draw = () => {
      const question = t.questions[asked];
      const ranked = Object.entries(t.pages).map(([name, at]) => [name, near(question, at)]).sort(([, a], [, b]) => b - a);
      place.innerHTML = `<p>${t.intro}</p><p class="choices">${Object.keys(t.questions).map((name) => `<button type="button" aria-pressed="${name === asked}">${name}</button>`).join("")}</p>
        <svg viewBox="0 0 420 300" role="img" aria-label="${ranked.map(([name, score]) => `${name}: ${score.toFixed(2)}`).join(", ")}"><path d="M40 20V270H400" fill="none" stroke="currentColor" stroke-width="1.5"/><text x="400" y="294" text-anchor="end">${t.axes[0]}</text><text x="12" y="15">${t.axes[1]}</text>${Object.values(t.pages).map((at, i) => arrow(at, "var(--tool)", "ABC"[i])).join("")}${arrow(question, "var(--person)", "?")}</svg>
        <div class="demo-bars long">${ranked.map(([name, score]) => `<span><b>${"ABC"[Object.keys(t.pages).indexOf(name)]}</b> ${name}</span><i style="width:${100 * score}%"></i><span>${score.toLocaleString(lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>`).join("")}</div>`;
      place.querySelectorAll("button").forEach((button) =>
        button.addEventListener("click", () => {
          asked = button.textContent;
          draw();
          place.querySelector('[aria-pressed="true"]').focus({ preventScroll: true });
        }),
      );
    };
    draw();
  },

  chunks(place, t) {
    const all = t.source.split(" ");
    place.innerHTML = `<p><strong>${t.question}</strong></p>${slider("size", t.size, 5, 40, 12)}${slider("overlap", t.overlap, 0, 10, 0)}<p class="big" aria-live="polite"></p><p class="page"></p>`;
    sliders(place, (_, value) => value, ({ size, overlap }) => {
      const step = Math.max(1, size - overlap);
      const pieces = [];
      for (let at = 0; at < all.length; at += step) {
        pieces.push(all.slice(at, at + size).join(" "));
        if (at + size >= all.length) break;
      }
      const found = Math.max(...pieces.map((piece) => t.facts.filter((fact) => piece.toLowerCase().includes(fact.toLowerCase())).length));
      place.querySelector(".big").textContent = `${t.pieces(pieces.length)}. ${t.found(found)}`;
      place.querySelector(".page").innerHTML = pieces.map((piece) => `<mark>${piece}</mark>`).join(" ");
    });
  },

  noise(place, t, lang) {
    const tests = [];
    let now = {};
    place.innerHTML = `${slider("rate", t.rate, 50, 99, 80)}${slider("trials", t.trials, 5, 200, 10, 5)}<p class="choices"><button type="button">${t.run}</button></p><p class="big" aria-live="polite"></p><p class="range"></p><div class="history"></div>`;
    sliders(place, (name, value) => (name === "rate" ? percent(value, lang) : value), (values) => {
      now = values;
      tests.length = 0;
      place.querySelector(".history").innerHTML = "";
    });
    const run = () => {
      const { rate, trials } = now;
      const passed = Array.from({ length: trials }, () => Math.random() * 100 < rate).filter(Boolean).length;
      const [p, z] = [passed / trials, 1.96];
      const middle = (p + (z * z) / (2 * trials)) / (1 + (z * z) / trials);
      const half = (z * Math.sqrt((p * (1 - p)) / trials + (z * z) / (4 * trials * trials))) / (1 + (z * z) / trials);
      tests.unshift(Math.round(100 * p));
      place.querySelector(".big").textContent = t.out(passed, trials);
      place.querySelector(".range").textContent = t.range(Math.round(100 * (middle - half)), Math.round(100 * (middle + half)));
      place.querySelector(".history").innerHTML = tests.length < 2 ? "" : `<p>${t.history}</p><div class="demo-bars">${tests.slice(0, 6).map((score, i) => `<span>${tests.length - i}</span><i style="width:${score}%"></i><span>${percent(score, lang)}</span>`).join("")}</div>`;
    };
    place.querySelector("button").addEventListener("click", run);
  },

  trifecta(place, t) {
    const on = [true, true, true];
    const draw = () => {
      const n = on.filter(Boolean).length;
      place.innerHTML = `<p class="choices">${t.parts.map((part, i) => `<button type="button" aria-pressed="${on[i]}" data-i="${i}">${part}</button>`).join("")}</p><p class="steps-line" aria-hidden="true">${[0, 1, 2].map((i) => `<i class="${i < n ? (n === 3 ? "bad" : "ok") : ""}" style="max-width:none"></i>`).join("")}</p><p aria-live="polite"><strong>${t.state[n]}</strong></p>`;
      place.querySelectorAll("button").forEach((button) =>
        button.addEventListener("click", () => {
          on[button.dataset.i] = !on[button.dataset.i];
          draw();
          place.querySelector(`[data-i="${button.dataset.i}"]`).focus({ preventScroll: true });
        }),
      );
    };
    draw();
  },

  /** The same sum as course/code/fits.py. */
  fits(place, t, lang) {
    const models = { "Qwen3 4B": [4.02, 36, 8, 128], "Mistral 7B": [7.25, 32, 8, 128], "Qwen3 32B": [32.76, 64, 8, 128] };
    const cards = [8, 12, 16, 24, 32, 48, 80, 96, 141];
    let [model, bits] = ["Mistral 7B", 4];
    const choice = (kind, values, name) => `<p class="choices">${values.map((value) => `<button type="button" data-${kind}="${value}">${name(value)}</button>`).join("")}</p>`;
    place.innerHTML = `${choice("model", Object.keys(models), (name) => name)}${choice("bits", [4, 8, 16], t.bits)}${slider("talks", t.talks, 1, 50, 1)}${slider("size", t.size, 1000, 32000, 8000, 1000)}<p class="big" aria-live="polite"></p><div class="demo-bars"></div><p class="hint"></p>`;
    const update = sliders(place, (_, value) => number(value, lang), ({ talks, size }) => {
      const [billions, layers, heads, width] = models[model];
      const parts = [(billions * bits) / 8, (2 * layers * heads * width * 2 * size * talks) / 1e9];
      const total = parts[0] + parts[1];
      const show = (value) => value.toLocaleString(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 });
      const card = cards.find((one) => one >= total * 1.15);
      place.querySelector(".big").textContent = t.out(show(total));
      place.querySelector(".demo-bars").innerHTML = parts.map((value, i) => `<span>${t.parts[i]}</span><i class="${i ? "amber" : ""}" style="width:${(100 * value) / total}%"></i><span>${show(value)} ${t.unit}</span>`).join("");
      place.querySelector(".hint").textContent = card ? t.card(card) : t.many;
      for (const button of place.querySelectorAll("button")) button.setAttribute("aria-pressed", button.dataset.model === model || Number(button.dataset.bits) === bits);
    });
    place.addEventListener("click", ({ target }) => {
      if (target.dataset.model) model = target.dataset.model;
      else if (target.dataset.bits) bits = Number(target.dataset.bits);
      else return;
      update();
    });
  },

  delay(place, t, lang) {
    const network = 100;
    const ranges = { hear: [100, 1500, 300], write: [50, 1000, 150], think: [100, 3000, 400], tool: [0, 4000, 0], speak: [50, 1000, 150] };
    place.innerHTML = `${Object.entries(ranges).map(([name, range]) => slider(name, t.sliders[name], ...range, 50)).join("")}<p class="big" aria-live="polite"></p><div class="demo-bars long"></div><p><strong></strong></p><p class="hint">${t.note}</p>`;
    sliders(place, (_, value) => `${number(value, lang)} ms`, (values) => {
      const parts = [...Object.keys(ranges).map((name) => [t.sliders[name], values[name], name === "tool" ? "amber" : ""]), [t.network, network, ""]].filter(([, ms]) => ms);
      const total = parts.reduce((sum, [, ms]) => sum + ms, 0);
      place.querySelector(".big").textContent = t.out((total / 1000).toLocaleString(lang, { minimumFractionDigits: 1, maximumFractionDigits: 1 }));
      place.querySelector(".demo-bars").innerHTML = parts.map(([name, ms, color]) => `<span>${name}</span><i class="${color}" style="width:${(100 * ms) / total}%"></i><span>${number(ms, lang)} ms</span>`).join("");
      place.querySelector("strong").textContent = t.verdict[total <= 1200 ? 0 : total <= 2500 ? 1 : 2];
    });
  },

  value(place, t, lang) {
    const ranges = { asked: [100, 10000, 2000, 100], each: [1, 30, 6, 1], solved: [0, 95, 60, 5], wrong: [0, 30, 5, 1], cents: [1, 100, 8, 1], care: [0, 160, 32, 8] };
    const shares = ["solved", "wrong"];
    place.innerHTML = `${Object.entries(ranges).map(([name, range]) => slider(name, t.sliders[name], ...range)).join("")}<p class="big" aria-live="polite"></p><div class="demo-bars"></div><p class="bill"></p><p class="hint">${t.note}</p>`;
    sliders(place, (name, value) => (shares.includes(name) ? percent(value, lang) : number(value, lang)), ({ asked, each, solved, wrong, cents, care }) => {
      const before = (asked * each) / 60;
      const bad = Math.min(wrong, 100 - solved);
      const after = (before * (100 - solved - bad + 2 * bad)) / 100 + care;
      const [won, money] = [before - after, (asked * cents) / 100];
      const most = Math.max(before, after);
      place.querySelector(".big").textContent = Math.round(won) >= 0 ? t.won(number(won, lang)) : t.lost(number(-won, lang));
      place.querySelector(".demo-bars").innerHTML = [[t.before, before, "amber"], [t.after, after, ""]].map(([name, hours, color]) => `<span>${name}</span><i class="${color}" style="width:${(100 * hours) / most}%"></i><span>${number(hours, lang)} ${t.hours}</span>`).join("");
      place.querySelector(".bill").textContent = t.bill(number(money, lang), Math.round(won) > 0 ? (money / won).toLocaleString(lang, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : "");
    });
  },
};
export const names = Object.keys(demos);

export const start = (place, lang) => demos[place.dataset.demo](place, text[lang][place.dataset.demo], lang);
