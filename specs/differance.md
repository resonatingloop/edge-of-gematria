# Différance · a letter one keystroke later

status: draft

## Context

Type `ah` and select the `h`. It has arrived seven places above `a`. Type another `a` and that same `h` becomes a summit. Erase the new letter and type `h` instead: the summit becomes the beginning of a plateau. The proposed page lets the reader keep an eye on the letter whose meaning changes.

The [word trace](../word.html) already records signed steps and preserves each occurrence's input position. Its filament ruler aggregates crossings across the alphabet. The whole words `aha` and `hah` give identical crossing counts. Their middle letters tell different stories. The new page follows an incoming and an outgoing thread through one selected occurrence.

## Owner view

- Change: Add a local, static différance workbench with an editable phrase, a selectable spelling, and a filament view of the selected letter's past and future.
- Before: The edge-weighted page measures the journey through the spelling and selects the last valid character after an edit.
- After: Append, replace, or erase the next character and watch the selected letter gain, change, or lose its reading. A final letter supplies context to its predecessor; its own reading stays open and excluded.
- Authority: This Markdown is the proposed contract. The owner decides whether to accept it for implementation.

## Owner decisions

### The first letter and the result

- Recommendation: Show each occurrence's ordered pair, including any open side. For this first edition the complete readings are the interior pairs in spelling order. Display the first letter's known departure as a partial reading. Defer its eligibility for a future numerical tally.
- Alternative: Define a one-sided numerical contribution for the first letter now.
- Consequence: The proposed edition works for a single letter, a pair, and a full phrase without assigning a scalar to missing context. It leaves both the eventual scalar and the possibility of looping open.

### The accent in the cipher's name

- Recommendation: Give `é` and `É` the alphabet value of `e` on this page, including the equivalent decomposed spellings. Keep the glyph as entered in the phrase, the selection, and the reading.
- Alternative: Adopt the word trace's existing ASCII-only tokenization.
- Consequence: With the proposed exception, literal `différence` and `différance` each form one run. Under the existing rule a precomposed `é` breaks the run. The exception has page-local scope.

## Scope

In:

- A separate `differance.html` page reachable from the word trace and matrix, with return navigation, the full-width phrase editor, occurrence selection, an ordered reading per run, and the selected joint's filament view.
- Local-file and static-host operation with the existing copper, blue, gold, and glass visual vocabulary.

Out:

- A numerical word total, an aggregate search signature, a wraparound edge, corpus scans, persistence, public deployment, and a general transliteration scheme.

## Governing contracts and decisions

### How to read an occurrence

Use the alphanumeric qabbala ruler `0123456789abcdefghijklmnopqrstuvwxyz`, valued 0–35. Compare neighboring occurrences within the same run. For a selected occurrence of value `v`, read the pair in this order:

| Mark | When there is a neighbor | At the boundary |
|---|---|---|
| Arrival from the past | `v − previous value` | Open past at a run start |
| Departure toward the future | `next value − v` | Open future at a run end |

An open mark carries an explicit missing value. A signed integer, including zero, is a known mark. The incoming step of a final occurrence is still real: the same edge supplies the previous occurrence's departure. Every run of length `n ≥ 1` has `n − 1` edges, one open future, and `max(0, n − 2)` complete pairs in this edition. A singleton has both sides open. With empty or separator-only text, show a prompt to enter a character and clear the selection and its readout.

The proposed result is the sequence of pairs grouped by run. Show boundary occurrences alongside the interior ones, with “open past” and “open future” available in text. Avoid presenting the final occurrence as a zero-valued contribution. Closing the editor, blurring the field, or selecting an earlier character leaves the run's boundary semantics intact.

### Letters, glyphs, and phrase breaks

Preserve the original input and each occurrence's source span. Fold ASCII case for arithmetic. With the proposed accent rule, recognize precomposed é/É and the source sequence e/E followed by a combining acute accent as one occurrence of value 14. All other characters outside the supported alphabet break adjacency. Compare the two neighbors only after assigning runs. Spaces, punctuation, and newlines can leave many loose ends across one phrase. Visual line wrapping introduces none.

### Editing with the lens held still

Open on `ah` with its final `h` selected and its future visibly open. Typing takes place in the editor; selection in the trace is independent of the caret. Keep the same occurrence selected when it survives an edit. An insertion before it shifts its source span. An edit after it can change its departure while its selection remains anchored. Identify repeated letters by source position and the actual edit range. In `ahh`, erasing the last `h` must keep the middle one selected when it was the one under the lens.

When the selected occurrence is replaced, select the first valid replacement in the edited span. On deletion, prefer the nearest surviving occurrence on the left, then the first on the right. On a fresh phrase after empty input, select its last valid occurrence. Recompute neighboring marks on both sides of an edit, including when deleting a separator joins two runs. Preserve focus, caret, and ordinary editing keys in the text field. Clicking, tapping, or using the trace's left/right keys inspects the full phrase as currently typed.

### What the filaments show

Draw a local path in **previous → selected → next** order. The shared ruler gives absolute height. The glass joint belongs to the selected occurrence; its two sides occupy distinct positions even if the two neighbors have identical values. Label arrival and departure with their glyphs and signed steps. Copper rises, blue falls, and a real zero draws a horizontal gold segment. Leave an open side visibly unfinished and give it a text label. Every real edge can be inspected from either of its incident letters.

With the middle letter selected, `aha` rises to the glass and falls out of it. `hah` falls to the glass and rises out of it. Keep those directions and their order legible without color, also in the accessible text. On a phone or with a long phrase, keep the selected occurrence reachable and its two marks readable. The existing magnitude matrix and cumulative filament ruler continue to serve their original pages.

## Change shape

| Dimension | Changed? | Source of truth | Proof |
|---|---:|---|---|
| User-visible behavior | yes | New workbench and links | Open from both existing pages; edit the next letter |
| Persisted state or schema | no | Document-local input and selection | Reload restores the example |
| External or provider-visible behavior | no | Relative static assets | Exercise editing with the browser offline |
| Identifiers, secrets or privacy | no | In-memory source spans | Inspect URL, storage, and requests after typing |
| Lifecycle or terminal states | yes | Open/known marks and selection rules | Append, erase, split, rejoin, clear |
| Setup, operation or recovery | no | Direct local HTML entry | Open via file URL and return through navigation |
| Normative contract or decision | yes | Ordered marks and page-local glyph rules | Compare exact fixtures below |
| Cross-repository dependency | no | Existing project and browser | Run checks locally |

## Review visuals

![The same h in ah, aha and ahh. Each arrives at plus seven. The future is open, minus seven, or zero respectively.](differance-joint.png)

## Implementation by invariant

1. Reuse the alphabet and edge arithmetic in [trace.js](../trace.js). Derive two marks per occurrence from neighboring edges. Keep source-span mapping for page-specific glyph recognition; leave the existing word trace's parsing contract intact.
2. Add the new page and a page-local controller. Bind spelling selection, paired text readout, and the ordered filaments to one occurrence. The current [selection controller](../word.js) demonstrates keyboard and touch behavior; this page needs its own edit-retention rule.
3. Run the focused fixtures alongside `node --test tests/*.test.cjs`. Verify editing through native input, paste, Backspace, and keyboard/touch selection. Follow both navigation round trips.

## Done when

- With the second occurrence selected, `ah → aha → ah → ahh` reads `(+7, open) → (+7, −7) → (+7, open) → (+7, 0)`. The glass stays on the original `h` throughout.
- The middle of `hah` reads `(−7, +7)`. Its two threads meet at the low point. The middle of `aha` meets at the high point. Each full spelling ends with an open future.
- `e` gives `(open, open)`; `ee` gives `(open, 0)` and `(0, open)`. `a h` gives two singletons. Removing the space makes one real edge. Appending punctuation or a second empty line creates no phantom occurrence.
- With the accent proposal, the three affected readings for `différence → différance` are `r: (+13, −13) → (+13, −17)`, the vowel `(−13, +9) → (−17, +13)`, and `n: (+9, −11) → (+13, −11)`. Both spellings retain ten occurrences. The decomposed acute gives the same marks and preserves the source text.
- Inserting text before a selected occurrence preserves its identity. Replacing or deleting it follows the fallback rule. Empty input clears stale marks; typing again restores selection. Keyboard and touch can reach each occurrence and read the same local account at phone and desktop widths.
- The existing calculation tests pass, and opening the matrix and word trace still yields their original readings and edit behavior.

## Risks and unknowns

- A missing side rendered as an ordinary level wire would make waiting look like repetition. Use `ah` and `ahh` as the visual comparison.
- Shared edge data can tempt a renderer to discard arrival/departure order. The mirrored `aha` and `hah` plots expose that loss even when all aggregate crossing counts agree.

## Open questions

- For owner review: the first-letter display convention and the acute-accent exception above. The recommended choices define the fixtures for this draft.
- A scalar tally and a loop remain future experiments. The first edition can be judged entirely by its ordered readings and editing behavior.
