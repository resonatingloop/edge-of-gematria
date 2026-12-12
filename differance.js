const editor = document.querySelector("#word");
const runs = document.querySelector("#runs");
const locationLabel = document.querySelector("#location");
const threads = document.querySelector("#threads-local");
let text = editor.value;
let points = readOccurrences(text);
let selected = points.length - 1;
let before = null;
let buttons = [];

function signed(step) {
  if (step === null) return "open";
  return step > 0 ? "+" + step : String(step).replace("-", "−");
}

function draw(parent, tag, attrs, label) {
  const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value);
  if (label !== undefined) node.textContent = label;
  parent.append(node);
}

const height = value => 166 - 4 * value;
const ruler = document.querySelector("#ruler");
for (let value = 0; value <= 35; value++) {
  const y = height(value);
  const major = value % 5 === 0;
  draw(ruler, "line", { x1: 35, x2: major ? 476 : 40, y1: y, y2: y, stroke: "#424a48" });
  if (major) draw(ruler, "text", { x: 29, y: y + 3, "text-anchor": "end" }, value);
}

function showJoint() {
  threads.replaceChildren();
  const current = points[selected];
  const bench = document.querySelector("#bench");
  bench.hidden = !current;
  document.querySelector("#empty").hidden = !!current;
  locationLabel.textContent = current ? "run " + current.run + " · character " + current.ordinal : "";
  for (const [side, label, neighbor, x] of [
    ["arrival", "open past", points[selected - 1], 88],
    ["departure", "open future", points[selected + 1], 412],
  ]) {
    const mark = document.getElementById(side);
    mark.textContent = "";
    if (!current) continue;
    const y = height(current.value);
    const step = current[side];
    if (step === null) {
      draw(threads, "text", { x, y: y + 4, "text-anchor": "middle" }, label);
      mark.textContent = label;
      continue;
    }
    const color = step > 0 ? "#e6ac88" : step < 0 ? "#8cc0dd" : "#eaca84";
    const ny = height(neighbor.value);
    draw(threads, "line", { x1: x, y1: ny, x2: 250, y2: y, stroke: color, "stroke-width": 3 });
    draw(threads, "circle", { cx: x, cy: ny, r: 4, fill: color });
    draw(threads, "text", { x, y: ny + 23, class: "glyph", "text-anchor": "middle" }, neighbor.glyph);
    const pair = side === "arrival" ? [neighbor, current] : [current, neighbor];
    mark.textContent = pair.map(p => p.glyph).join(" → ") + "  (" + signed(step) + ")";
  }
  if (current) {
    const y = height(current.value);
    draw(threads, "circle", { cx: 250, cy: y, r: 10, fill: "url(#glass)", stroke: "#ede3cb" });
    draw(threads, "text", { x: 250, y: y + 31, class: "glyph", "text-anchor": "middle" }, current.glyph);
  }
}

function renderRuns() {
  const fragment = document.createDocumentFragment();
  let group;
  buttons = points.map((p, i) => {
    if (p.ordinal === 1) {
      group = document.createElement("div");
      group.className = "run";
      const label = document.createElement("span");
      label.className = "run-label";
      label.textContent = "run " + p.run;
      group.append(label);
      fragment.append(group);
    }
    const button = document.createElement("button");
    button.type = "button";
    button.dataset.index = i;
    button.textContent = p.glyph;
    const pair = document.createElement("small");
    pair.textContent = signed(p.arrival) + ", " + signed(p.departure);
    button.append(pair);
    button.setAttribute("aria-label", p.glyph + ", run " + p.run + ", character " + p.ordinal +
      ", " + (p.arrival === null ? "open past" : "arrival " + signed(p.arrival)) +
      ", " + (p.departure === null ? "open future" : "departure " + signed(p.departure)));
    button.setAttribute("aria-pressed", i === selected);
    button.tabIndex = i === selected ? 0 : -1;
    group.append(button);
    return button;
  });
  runs.replaceChildren(fragment);
  showJoint();
}

function select(index) {
  buttons[selected].setAttribute("aria-pressed", false);
  buttons[selected].tabIndex = -1;
  selected = index;
  buttons[selected].setAttribute("aria-pressed", true);
  buttons[selected].tabIndex = 0;
  buttons[selected].focus();
  showJoint();
}

runs.addEventListener("click", event => {
  const button = event.target.closest("button");
  if (button) select(Number(button.dataset.index));
});
runs.addEventListener("keydown", event => {
  if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
  event.preventDefault();
  select(Math.max(0, Math.min(points.length - 1, selected + (event.key === "ArrowLeft" ? -1 : 1))));
});
editor.addEventListener("beforeinput", () => {
  before = { start: editor.selectionStart, end: editor.selectionEnd };
});
editor.addEventListener("input", () => {
  const held = points[selected];
  const next = editor.value;
  const edit = editRange(text, next, before, editor.selectionEnd);
  points = readOccurrences(next);
  selected = retainedIndex(points, held, edit);
  text = next;
  before = null;
  renderRuns();
});
renderRuns();
