// Classic script so the calculator also works when word.html opens as a local file.
const alphabet = "0123456789abcdefghijklmnopqrstuvwxyz";

function buildWordTrace(text) {
  const points = [];
  let distance = 0;
  let net = 0;
  let run = 0;

  for (const match of text.matchAll(/[0-9a-zA-Z]+/g)) {
    const letters = match[0].toLowerCase();
    const origin = alphabet.indexOf(letters[0]);
    let previous = null;
    let traveled = 0;
    run++;
    for (let i = 0; i < letters.length; i++) {
      const letter = letters[i];
      const value = alphabet.indexOf(letter);
      let edge = null;
      if (previous !== null) {
        const step = value - previous.value;
        const weight = Math.abs(step);
        edge = { from: previous.letter, start: previous.value, step, weight, score: weight - step };
        traveled += weight;
        distance += weight;
        net += step;
      }
      const point = { letter, value, run, ordinal: i + 1, singleton: letters.length === 1, inputIndex: match.index + i,
        edge, traveled, position: value - origin };
      points.push(point);
      previous = point;
    }
  }
  return { points, distance, net, score: distance - net };
}

function intervalCrossings(points, through) {
  // Range additions keep long jumps as cheap as one-place steps.
  const rises = Array(alphabet.length).fill(0);
  const falls = Array(alphabet.length).fill(0);
  for (let i = 0; i <= through; i++) {
    const { edge, value } = points[i];
    if (!edge || edge.step === 0) continue;
    const changes = edge.step > 0 ? rises : falls;
    changes[Math.min(edge.start, value)]++;
    changes[Math.max(edge.start, value)]--;
  }
  rises.pop();
  falls.pop();
  for (let i = 1; i < rises.length; i++) {
    rises[i] += rises[i - 1];
    falls[i] += falls[i - 1];
  }
  return { rises, falls };
}

if (typeof module !== "undefined" && module.exports) module.exports = { buildWordTrace, intervalCrossings };
