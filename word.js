const word = document.querySelector("#word");
const pairs = document.querySelector("#pairs");
const edgeTemplate = document.querySelector("#edge");
const axis = document.querySelector("#axis");
const ruler = document.querySelector(".ruler");
const path = document.querySelector("#path");
const plotScroll = document.querySelector("#plot-scroll");
const svgNamespace = "http://www.w3.org/2000/svg";
const threads = document.querySelector("#threads");
const filamentAxis = document.querySelector("#filament-axis");
let points = [];
let selected = -1;

function percent(value) {
  return (100 * value / (alphabet.length - 1)) + "%";
}

function height(value) {
  // Keep the two endpoints inside the plot, with room for the selection ring.
  return 90 - 80 * value / (alphabet.length - 1);
}

function signed(value) {
  if (value === 0) return "0";
  return (value > 0 ? "+" : "−") + Math.abs(value);
}

for (const [value, letter] of [...alphabet].entries()) {
  const tick = document.createElement("span");
  tick.textContent = letter;
  tick.style.left = percent(value);
  axis.append(tick);
  filamentAxis.append(tick.cloneNode(true));
  if (value % 10 === 0 || value === 35) {
    const label = document.createElement("span");
    label.textContent = letter + " · " + value;
    label.style.top = height(value) + "%";
    ruler.append(label);
  }
}

function createPairRow(point, index) {
  const { edge } = point;
  const row = edgeTemplate.content.firstElementChild.cloneNode(true);
  row.id = "edge-" + index;
  row.cells[0].textContent = edge.from + " → " + point.letter;
  row.cells[2].textContent = signed(edge.step);
  row.cells[3].textContent = edge.weight;
  row.style.setProperty("--start", percent(edge.start));
  row.style.setProperty("--end", percent(point.value));
  row.style.setProperty("--low", percent(Math.min(edge.start, point.value)));
  row.style.setProperty("--length", percent(edge.weight));
  row.classList.toggle("still", edge.step === 0);
  row.classList.toggle("backward", edge.step < 0);
  return row;
}

function createPoint(point, index) {
  const column = document.createElement("div");
  column.className = "column";
  column.classList.toggle("loose-bead", point.singleton);
  column.setAttribute("role", "presentation");
  if (point.edge) {
    const svg = document.createElementNS(svgNamespace, "svg");
    svg.setAttribute("viewBox", "0 0 100 100");
    svg.setAttribute("preserveAspectRatio", "none");
    svg.setAttribute("aria-hidden", "true");
    const line = document.createElementNS(svgNamespace, "line");
    line.setAttribute("x1", "0");
    line.setAttribute("x2", "100");
    line.setAttribute("y1", height(point.edge.start));
    line.setAttribute("y2", height(point.value));
    svg.append(line);
    column.append(svg);
    column.classList.toggle("plateau", point.edge.step === 0);
  } else if (index > 0) {
    column.classList.add("new-run");
  }
  const button = document.createElement("button");
  button.type = "button";
  button.className = "vertex";
  button.setAttribute("role", "option");
  button.setAttribute("aria-selected", "false");
  button.tabIndex = -1;
  button.dataset.index = index;
  button.style.setProperty("--fraction", height(point.value) / 100);
  const name = "run " + point.run + ", character " + point.ordinal + ", " + point.letter;
  const stepInfo = point.edge
    ? point.edge.from + " to " + point.letter + ", signed step " + signed(point.edge.step) +
      ", distance " + point.edge.weight + ", distance minus net " + point.edge.score
    : (point.singleton ? "loose bead, single-character run" : "start of run");
  button.setAttribute("aria-label", name + ", alphabet value " + point.value + ", " + stepInfo +
    ", distance so far " + point.traveled + ", position from start " + signed(point.position));
  const letter = document.createElement("span");
  letter.textContent = point.letter;
  button.append(letter);
  column.append(button);
  return column;
}

function mark(index, active) {
  const column = path.children[index];
  if (!column) return;
  column.classList.toggle("selected", active);
  const button = column.querySelector("button");
  button.tabIndex = active ? 0 : -1;
  button.setAttribute("aria-selected", String(active));
  document.getElementById("edge-" + index)?.classList.toggle("current-edge", active);
}

function selectPoint(index, focus = false) {
  const point = points[index];
  mark(selected, false);
  selected = index;
  mark(index, true);
  const column = path.children[index];
  const button = column.querySelector("button");
  if (focus) button.focus({ preventScroll: true });
  // Scroll just the plot. Editing a word must never pull the page away from its input.
  const item = column.getBoundingClientRect();
  const viewport = plotScroll.getBoundingClientRect();
  if (item.left < viewport.left) plotScroll.scrollLeft += item.left - viewport.left;
  if (item.right > viewport.right) plotScroll.scrollLeft += item.right - viewport.right;

  const { edge } = point;
  document.querySelector("#selected-heading").textContent =
    point.letter + " · run " + point.run + " · character " + point.ordinal + " · alphabet value " + point.value +
    (point.singleton ? " · loose bead" : "");
  document.querySelector("#incoming").textContent = edge ? edge.from + " → " + point.letter : "start";
  document.querySelector("#step").textContent = edge ? signed(edge.step) : "—";
  document.querySelector("#weight").textContent = edge ? edge.weight : "—";
  document.querySelector("#contribution").textContent = edge ? edge.score : "—";
  document.querySelector("#traveled").textContent = point.traveled;
  document.querySelector("#position").textContent = signed(point.position);
  renderFilaments(index);
}

// At each thread level, adjacent occupied gaps make one continuous arch.
function drawArches(counts, direction, stride) {
  const sign = direction === "rise" ? -1 : 1;
  const group = document.createElementNS(svgNamespace, "g");
  group.setAttribute("class", direction);
  const peak = Math.max(...counts);
  for (let level = 1; level <= peak; level += stride) {
    let start = 0;
    while (start < counts.length) {
      if (counts[start] < level) {
        start++;
        continue;
      }
      let end = start + 1;
      while (counts[end] >= level) end++;
      const x = start * 20;
      const width = (end - start) * 20;
      const height = 16 + 5 * (level - 1) / stride;
      const arc = document.createElementNS(svgNamespace, "path");
      arc.setAttribute("d", `M ${x} 78 C ${x + width * .18} ${78 + sign * height * 4 / 3}, ${x + width * .82} ${78 + sign * height * 4 / 3}, ${end * 20} 78`);
      group.append(arc);
      start = end;
    }
  }
  return group;
}

function renderFilaments(index) {
  const { rises, falls } = intervalCrossings(points, index);
  const stride = Math.max(1, Math.ceil(Math.max(...rises, ...falls) / 12));
  threads.replaceChildren(drawArches(rises, "rise", stride), drawArches(falls, "fall", stride));
  const point = points[index];
  document.querySelector("#filament-selection").textContent =
    `through ${point.letter} · run ${point.run}, character ${point.ordinal}`;
  document.querySelector("#previous-point").setAttribute("aria-disabled", String(index === 0));
  document.querySelector("#next-point").setAttribute("aria-disabled", String(index === points.length - 1));
  const note = document.querySelector("#layer-note");
  note.hidden = stride === 1;
  note.textContent = stride > 1 ? `Showing every ${stride} crossing layers, starting at layer 1. Open the interval counts for exact values.` : "";
  document.querySelector("#rise-count").textContent = rises.reduce((sum, count) => sum + count, 0);
  document.querySelector("#fall-count").textContent = falls.reduce((sum, count) => sum + count, 0);
  const rows = document.createDocumentFragment();
  for (let i = 0; i < rises.length; i++) {
    if (!rises[i] && !falls[i]) continue;
    const row = document.createElement("tr");
    const gap = document.createElement("th");
    gap.scope = "row";
    gap.textContent = alphabet[i] + "–" + alphabet[i + 1];
    row.append(gap);
    row.insertCell().textContent = rises[i];
    row.insertCell().textContent = falls[i];
    rows.append(row);
  }
  const table = document.querySelector("#gap-table");
  table.hidden = !rows.childElementCount;
  document.querySelector("#uncrossed").hidden = !table.hidden;
  table.tBodies[0].replaceChildren(rows);
}

function renderTrace() {
  const trace = buildWordTrace(word.value);
  points = trace.points;
  const runs = points.length ? points[points.length - 1].run : 0;
  document.querySelector("#phrase-size").textContent =
    `${runs} ${runs === 1 ? "run" : "runs"} · ${points.length} traced ${points.length === 1 ? "character" : "characters"}`;
  selected = -1;
  const rows = document.createDocumentFragment();
  const columns = document.createDocumentFragment();
  for (const [index, point] of points.entries()) {
    columns.append(createPoint(point, index));
    if (point.edge) rows.append(createPairRow(point, index));
  }
  document.querySelector("#ledger").hidden = !rows.childElementCount;
  document.querySelector("#walk").hidden = !points.length;
  document.querySelector("#empty").hidden = Boolean(points.length);
  pairs.replaceChildren(rows);
  path.replaceChildren(columns);
  document.querySelector("#total").textContent = trace.distance;
  document.querySelector("#net").textContent = signed(trace.net);
  document.querySelector("#score").textContent = trace.score;
  if (points.length) selectPoint(points.length - 1);
}

path.addEventListener("click", event => {
  const button = event.target.closest(".vertex");
  if (button) selectPoint(Number(button.dataset.index), true);
});
path.addEventListener("keydown", event => {
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const offset = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
  if (!offset) return;
  event.preventDefault();
  const next = selected + offset;
  if (next >= 0 && next < points.length) selectPoint(next, true);
});
word.addEventListener("input", renderTrace);
document.querySelector("#previous-point").addEventListener("click", () => {
  if (selected > 0) selectPoint(selected - 1);
});
document.querySelector("#next-point").addEventListener("click", () => {
  if (selected + 1 < points.length) selectPoint(selected + 1);
});
renderTrace();
