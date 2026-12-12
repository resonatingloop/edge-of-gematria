// The word trace supplies the edges. Only this page folds the acute accent.
function readOccurrences(text) {
  const points = [];
  let run = 0;
  for (const match of text.matchAll(/(?:[eE]\u0301|[0-9a-zA-ZéÉ])+/gu)) {
    run++;
    const glyphs = match[0].match(/[eE]\u0301|./gu);
    const folded = match[0].normalize("NFC").replace(/[éÉ]/g, "e");
    const trace = wordTrace(folded).points;
    let start = match.index;
    for (const [i, glyph] of glyphs.entries()) {
      const end = start + glyph.length;
      points.push({ glyph, start, end, run, ordinal: i + 1, value: trace[i].value,
        arrival: trace[i].edge?.step ?? null, departure: trace[i + 1]?.edge?.step ?? null });
      start = end;
    }
  }
  return points;
}

const wordTrace = typeof module === "undefined" ? buildWordTrace : require("./trace.js").buildWordTrace;

// The post-edit caret bounds the inserted text. The pre-edit range disambiguates
// replacements where the old and new text share a prefix (including duplicates).
function editRange(oldText, text, before, caret) {
  const delta = text.length - oldText.length;
  if (before) {
    const { start, end } = before;
    const newEnd = end + delta;
    if (newEnd >= start && oldText.slice(0, start) === text.slice(0, start)
        && oldText.slice(end) === text.slice(newEnd) && caret === newEnd) {
      return { start, end, newEnd };
    }
  }
  let end = oldText.length;
  let newEnd = text.length;
  while (end > 0 && newEnd > caret && oldText[end - 1] === text[newEnd - 1]) {
    end--;
    newEnd--;
  }
  let start = 0;
  while (start < end && start < newEnd && oldText[start] === text[start]) start++;
  return { start, end, newEnd };
}

function retainedIndex(points, held, edit) {
  if (!held) return points.length - 1;
  const shift = edit.newEnd - edit.end;
  if (held.end > edit.start && held.start < edit.end) {
    const replacement = points.findIndex(p => p.end > edit.start && p.start < edit.newEnd);
    if (replacement >= 0) return replacement;
    const left = points.findLastIndex(p => p.start < edit.start);
    return left >= 0 ? left : Math.min(0, points.length - 1);
  }
  let anchor = held.start;
  if (held.start >= edit.end) anchor += shift;
  const right = points.findIndex(p => p.end > anchor);
  if (right < 0) return points.length - 1;
  if (points[right].start <= anchor || points[right].start < edit.newEnd) return right;
  return Math.max(0, right - 1);
}

if (typeof module !== "undefined") module.exports = { readOccurrences, editRange, retainedIndex };
