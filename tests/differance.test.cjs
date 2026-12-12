const test = require("node:test");
const assert = require("node:assert/strict");
const { readOccurrences, editRange, retainedIndex } = require("../differance-model.js");
const marks = text => readOccurrences(text).map(p => [p.arrival, p.departure]);

test("the same arrival can end open, fall, or lead into a plateau", () => {
  for (const [text, expected] of [["ah", null], ["aha", -7], ["ahh", 0]]) {
    assert.deepEqual(marks(text)[1], [7, expected]);
  }
  assert.deepEqual(marks("hah")[1], [-7, 7]);
  assert.deepEqual(marks("a h!\n\n"), [[null, null], [null, null]]);
  assert.deepEqual(marks("ee"), [[null, 0], [0, null]]);
});

test("acute glyphs preserve their source spans and their neighbors", () => {
  for (const [word, expected] of [
    ["différence", [[13,-13], [-13,9], [9,-11]]],
    ["différance", [[13,-17], [-17,13], [13,-11]]],
  ]) {
    for (const text of [word, word.toUpperCase(), word.normalize("NFD")]) {
      const points = readOccurrences(text);
      assert.equal(points.length, 10);
      assert.deepEqual(marks(text).slice(5, 8), expected);
      for (const p of points) assert.equal(text.slice(p.start, p.end), p.glyph);
    }
  }
});

test("repeated glyphs, replacements, and deletions retain source identity", () => {
  for (const [old, index, start, end, next, caret, result] of [
    ["ahh", 1, 3, 3, "ah", 2, 1], ["ahh", 1, 2, 2, "ah", 1, 0],
    ["ahh", 1, 1, 1, "ahhh", 2, 2], ["ahh", 1, 1, 2, "a!egh", 4, 1],
    ["ah", 0, 0, 1, "h", 0, 0], ["ah", 1, 0, 2, "", 0, -1],
    ["", -1, 0, 0, "abc", 3, 2],
  ]) {
    const edit = editRange(old, next, {start, end}, caret);
    assert.equal(retainedIndex(readOccurrences(next), readOccurrences(old)[index], edit), result);
  }
});
