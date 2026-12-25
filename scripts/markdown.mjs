// The small Markdown of the course: headings, lists, tables, code, and a few blocks of its own.
export const esc = (text) => String(text).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
/** French puts a space before some signs: it must not end up alone at the start of a line. */
export const nbsp = (text) => text.replace(/ (?=[:;?!»€%](\s|$|[.,)*]))/g, "\u00a0").replace(/(\d) (?=\d{3}(\D|$))/g, "$1\u00a0").replace(/« /g, "«\u00a0");

const kinds = ["person", "model", "tool", "code", "data", "stop"];

/** links: how to turn [[lesson]] into { href, title }. */
export function inline(text, links) {
  const kept = [];
  const keep = (html) => `\u0001${kept.push(html) - 1}\u0001`;
  return nbsp(
    esc(
      text
        .replace(/`([^`]+)`/g, (_, code) => keep(`<code>${esc(code)}</code>`))
        .replace(/\[\[([a-z0-9-]+)(?:\|([^\]]+))?\]\]/g, (_, id, label) => {
          const { href, title } = links(id);
          return keep(`<a href="${href}">${nbsp(esc(label ?? title))}</a>`);
        })
        .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => keep(`<a href="${esc(href)}">${nbsp(esc(label))}</a>`)),
    ),
  )
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[\s(«"'])\*([^*\s][^*]*)\*/g, "$1<em>$2</em>")
    .replace(/\u0001(\d+)\u0001/g, (_, i) => kept[i]);
}

/** Colours the code: enough to read it, in a few lines. */
export function highlight(code, language) {
  const python = /(?<comment>#.*)|(?<string>[rf]?"""[\s\S]*?"""|[rf]?"(?:\\.|[^"\\\n])*"|[rf]?'(?:\\.|[^'\\\n])*')|\b(?<keyword>def|class|return|if|else|elif|for|while|in|not|and|or|is|import|from|as|with|try|except|finally|raise|yield|lambda|None|True|False|pass|break|continue|async|await)\b|\b(?<number>\d[\d_.]*)\b/g;
  const json = /(?<key>"(?:\\.|[^"\\])*"(?=\s*:))|(?<string>"(?:\\.|[^"\\])*")|\b(?<keyword>true|false|null)\b|(?<number>-?\b\d[\d.]*\b)/g;
  const shell = /(?<comment>(?:^|\s)#.*)|(?<string>"[^"\n]*"|'[^'\n]*')/gm;
  const rule = { py: python, python, json, sh: shell, bash: shell, yaml: shell, sql: /(?<comment>--.*)|(?<string>'[^']*')|\b(?<keyword>WITH|RECURSIVE|SELECT|FROM|JOIN|WHERE|AND|OR|GROUP BY|ORDER BY|LIMIT|UNION|AS|SUM|CREATE|VIEW|ROLE|GRANT|ON|TO|SET|INSERT|UPDATE|DELETE)\b/g }[language];
  if (!rule) return esc(code);
  let html = "";
  let at = 0;
  for (const match of code.matchAll(rule)) {
    const [kind] = Object.entries(match.groups).find(([, value]) => value !== undefined);
    html += `${esc(code.slice(at, match.index))}<span class="c-${kind}">${esc(match[0])}</span>`;
    at = match.index + match[0].length;
  }
  return html + esc(code.slice(at));
}

export const codeHtml = (code, language, { name = "", href = "" } = {}) =>
  `<figure class="listing ${language === "out" ? "output" : ""}">${name ? `<figcaption>${href ? `<a href="${esc(href)}">${esc(name)}</a>` : esc(name)}</figcaption>` : ""}<pre tabindex="0"><code>${highlight(code.replace(/\s+$/, ""), language)}</code></pre></figure>`;

/** A drawing made of boxes. Each line is a step ("model: chooses an action"), "|" puts boxes side by side, "loop:" closes the circle. */
function flowHtml(source, links) {
  const lines = source.trim().split("\n");
  const loop = lines.find((line) => line.startsWith("loop:"));
  const steps = lines.filter((line) => !line.startsWith("loop:") && !line.startsWith("> "));
  const box = (part) => {
    const [, kind, words] = part.trim().match(/^(\w+):\s*(.+)$/) ?? [];
    if (!kinds.includes(kind)) throw new Error(`Unknown box in a flow: ${part}`);
    const [title, note] = words.split(" -- ");
    return `<span class="box ${kind}"><b>${inline(title, links)}</b>${note ? `<small>${inline(note, links)}</small>` : ""}</span>`;
  };
  const wide = steps.length <= 4 && steps.every((line) => !line.includes(" | "));
  return `<figure class="flow ${wide ? "wide" : ""} ${loop ? "loops" : ""}"><ol>${steps.map((line) => `<li>${line.split(" | ").map(box).join("")}</li>`).join("")}</ol>${loop ? `<figcaption>${inline(loop.slice(5).trim(), links)}</figcaption>` : ""}</figure>`;
}

/** The bar of [[lesson|words]] doesn't separate two cells. */
const cells = (line) => line.replace(/(\[\[[a-z0-9-]+)\|/g, "$1\u0002").replace(/^\||\|$/g, "").split("|").map((cell) => cell.trim().replace("\u0002", "|"));

/** options: { links, code(name, from, to), demo(name), callout(kind, html) } */
export function render(source, options) {
  const { links } = options;
  const lines = source.replace(/\r/g, "").split("\n");
  const html = [];
  const text = (value) => inline(value, links);
  let i = 0;
  const take = (check) => {
    const found = [];
    while (i < lines.length && check(lines[i])) found.push(lines[i++]);
    return found;
  };
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) i++;
    else if (line.startsWith("```")) {
      const language = line.slice(3).trim();
      i++;
      const body = take((one) => !one.startsWith("```")).join("\n");
      i++;
      html.push(language === "flow" ? flowHtml(body, links) : codeHtml(body, language));
    } else if (/^#{2,3} /.test(line)) {
      const level = line.indexOf(" ");
      const title = line.slice(level + 1);
      html.push(`<h${level}>${text(title)}</h${level}>`);
      i++;
    } else if (line.startsWith("@")) {
      const [, name, rest] = line.match(/^@(\w+)\s*(.*)$/);
      html.push(name === "links" ? `<h2 class="sources">${esc(options.sources)}</h2>` : options[name](...rest.split(" | ").map((part) => part.trim())));
      i++;
    } else if (/^!(trap|job|yasmine|try|answer) /.test(line)) {
      const [, kind, words] = line.match(/^!(\w+) (.+)$/);
      html.push(options.callout(kind, text(words)));
      i++;
    } else if (line.startsWith("|")) {
      const [head, , ...rows] = take((one) => one.startsWith("|")).map(cells);
      html.push(`<div class="table"><table><thead><tr>${head.map((cell) => `<th scope="col">${text(cell)}</th>`).join("")}</tr></thead><tbody>${rows.map((row) => `<tr>${row.map((cell, n) => (n ? `<td>${text(cell)}</td>` : `<th scope="row">${text(cell)}</th>`)).join("")}</tr>`).join("")}</tbody></table></div>`);
    } else if (/^(- |\d+\. )/.test(line)) {
      const ordered = /^\d/.test(line);
      const items = take((one) => (ordered ? /^\d+\. /.test(one) : one.startsWith("- "))).map((one) => `<li>${text(one.replace(/^(- |\d+\. )/, ""))}</li>`);
      html.push(ordered ? `<ol>${items.join("")}</ol>` : `<ul>${items.join("")}</ul>`);
    } else if (line.startsWith("> ")) html.push(`<blockquote>${take((one) => one.startsWith("> ")).map((one) => `<p>${text(one.slice(2))}</p>`).join("")}</blockquote>`);
    else html.push(`<p>${text(take((one) => one.trim() && !/^(#{2,3} |```|@|!(trap|job|yasmine|try|answer) |\||- |\d+\. |> )/.test(one)).join(" "))}</p>`);
  }
  return html.join("\n");
}
