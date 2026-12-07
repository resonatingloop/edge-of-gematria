const test = require("node:test");
const assert = require("node:assert/strict");
const { buildWordTrace } = require("../trace.js");

test("distance, net movement, and distance minus net", () => {
  for (const [text, expected] of [
    ["rs", [1, 1, 0]], ["sr", [1, -1, 2]], ["ee", [0, 0, 0]],
    ["bookkeeper", [58, 16, 42]], ["repeekkoob", [58, -16, 74]],
    ["heat", [26, 12, 14]], ["heart", [26, 12, 14]], ["0Z0", [70, 0, 70]],
    ["rs sr", [2, 0, 2]], ["", [0, 0, 0]], ["!?", [0, 0, 0]],
  ]) {
    const { distance, net, score } = buildWordTrace(text);
    assert.deepEqual([distance, net, score], expected, text);
  }
});

test("a start, a plateau, a free waypoint, and a return", () => {
  const [first, second] = buildWordTrace("ee").points;
  assert.equal(first.edge, null);
  assert.equal(second.edge.step, 0);
  assert.equal(buildWordTrace("bookkeeper").points.filter(p => p.edge?.step === 0).length, 3);
  const r = buildWordTrace("heart").points[3];
  assert.deepEqual([r.letter, r.traveled, r.position], ["r", 24, 10]);
  const path = buildWordTrace("epe").points;
  assert.deepEqual(path.map(p => [p.traveled, p.position, p.edge?.score ?? null]), [
    [0, 0, null], [11, 11, 0], [22, 0, 22],
  ]);
});

test("separators reset the path even between identical occurrences", () => {
  const { points } = buildWordTrace("rs—🙂sr");
  const start = points[2];
  assert.deepEqual([start.run, start.ordinal, start.inputIndex, start.edge, start.traveled, start.position],
    [2, 1, 5, null, 0, 0]);
  assert.equal(buildWordTrace("?#").points.length, 0);
});
