const test = require("node:test");
const assert = require("node:assert/strict");
const { buildWordTrace, intervalCrossings } = require("../trace.js");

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

test("single-character runs float until a neighbor joins them", () => {
  assert.deepEqual(buildWordTrace("A—b cd").points.map(p => p.singleton), [true, true, false, false]);
  assert.deepEqual(buildWordTrace("ab").points.map(p => p.singleton), [false, false]);
});

test("selection prefixes wind the ruler across gaps in either direction", () => {
  const { points } = buildWordTrace("heeeheehe");
  const field = intervalCrossings(points, points.length - 1);
  for (let i = 0; i < 35; i++) {
    const visited = i >= 14 && i < 17;
    assert.equal(field.rises[i], visited ? 2 : 0);
    assert.equal(field.falls[i], visited ? 3 : 0);
  }
  assert.deepEqual(intervalCrossings(points, 1), intervalCrossings(points, 3));
  assert.deepEqual(intervalCrossings(points, 7).falls.slice(14,17), [2,2,2]);
});

test("waypoints preserve the field and gaps never bridge runs", () => {
  function finalField(text) {
    const { points } = buildWordTrace(text);
    return intervalCrossings(points, points.length - 1);
  }
  assert.deepEqual(finalField("heat"), finalField("heart"));
  assert.deepEqual(finalField("a b"), finalField(""));
  assert.deepEqual(finalField("0Z Z0"), finalField("0Z0"));
  assert.deepEqual(finalField("0Z0"), { rises: Array(35).fill(1), falls: Array(35).fill(1) });
});
