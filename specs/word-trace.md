# Word trace · distance, direction, and the letter between

status: draft

## Context

Edge of Gematria assigns a value to the passage between adjacent characters. The [word toy](../word.html) already draws each pair on a ruler and sums its absolute weight. The [trace calculation](../word.js) has both endpoints before it takes their absolute difference. Those same endpoints can answer two questions at any point in a spelling. How far have I traveled? Where am I relative to where this word began?

## Owner view

- Change: Select any occurrence of a character on a continuous spelling path to inspect the incoming step and the journey so far.
- Before: The reader sees individual arrows and a total weight. They reconstruct a return journey by comparing rows.
- After: In `epe`, selecting the last `e` shows a step of −11, a traveled distance of 22, and a position of 0. The complete result stays in view as the selection moves.
- Authority: This draft specifies the proposed change. The project owner accepts the revision and authorizes implementation.

## Owner decisions

### Where a new selection begins

- Recommendation: Open on the final character of the default word, `bookkeeper`. After an input edit, select the final valid character of the edited text. Keep keyboard focus in the input while typing.
- Alternative: Retain the selected ordinal through edits and clamp it when the spelling gets shorter.
- Consequence: The proposed default always shows the completed last run after typing. Readers can then retrace it. Ordinal retention favors comparing the same position across edits.

## Scope

In:

- Extend the existing word page with a continuous path, occurrence selection, signed pair values, running readouts, and the whole-input result.
- Keep the magnitude of each pair and the original total weight visible. Preserve the letter matrix, its gold diagonal, and navigation between the two pages.
- Support local files and the existing static GitHub Pages layout. Typed text and selections live in the page.

Out:

- Range selection, a detour score, alternative ciphers, a signed matrix, saved sessions, share links, and publishing.

## Governing contracts and decisions

### Alphabet and edges

Use the ordered string `0123456789abcdefghijklmnopqrstuvwxyz`, indexed from 0 through 35. Match runs of ASCII letters and digits, folding uppercase ASCII to lowercase. Each other character ends a run. Keep enough input-position information to distinguish repeated occurrences and runs with identical spellings. The first character of every run is a vertex with no incoming edge. For `ee`, the second character has a real incoming edge of weight zero.

For each adjacent pair within one run, let `a` and `b` be the two alphabet values in reading order.

| Quantity | Per edge | Over a run |
|---|---|---|
| Signed step | `s = b − a` | Net movement `N = Σs`, equal to last value minus first value |
| Distance | `d = abs(s)` | Total distance `D = Σd`, the existing gematria weight |
| Distance minus net | `g = d − s` | Directional score `G = Σg = D − N` |

For a rise, `g = 0`. For a fall, `g = 2 × abs(s)`. For a level step, `g = 0`. Explain the score in those terms wherever its name first appears. Show the signed step and its magnitude for each pair, and make that pair's contribution to the directional score readable when selected. Gold marks an actual level step. A rise can contribute zero to the score while still drawing an ordinary rising edge.

### Selection and result

Draw characters in spelling order on the horizontal axis, with their absolute alphabet values on a shared vertical ruler. Consecutive occurrences within a run get consecutive vertices even when their values coincide. A repeated pair draws a gold plateau. A separator leaves a visible break. The same absolute height always means the same character throughout an input.

Select a vertex by clicking or tapping, or enter the trace with the keyboard and move one occurrence at a time with left and right arrows. Use one trace tab stop; keep ordinary cursor navigation in the text field. At the ends, keep the selection on the endpoint. Keep the complete path visible as context and distinguish the selected occurrence and incoming edge using a cue in addition to color. At narrow widths or with long input, the plot may scroll within its own region; keep the selection reachable, its readouts legible, and the page itself within the viewport.

The selected readout identifies the run, the occurrence within it, the incoming pair, its signed step, distance, and directional contribution. It shows **distance so far** as the sum of edge magnitudes since this run began and **position from start** as the sum of signed steps over that same prefix. At a run start, show “start” or a dash for incoming-edge fields, and zero for both running values. A screen-reader user can read the same account and move through the same occurrences. Selection has a visible focus indicator and leaves the whole-input totals fixed.

Show **total distance**, **net movement**, and **distance minus net** for the complete input. For a phrase, sum each quantity across its independent runs. The phrase's net is the sum of run displacements. Moving the selection across a separator selects the next run's start and resets its running values. A one-character run is selectable. Empty or separator-only input has zero totals, no selected occurrence, and a prompt to enter a letter or digit.

### Two different subtractions

`D − N` is additive across edges and is sensitive to reading direction. The exploratory detour measure `D − abs(N)` can be calculated for a connected stretch of spelling. It vanishes on every individual edge, including a fall. For `sr`, the directional score is 2 and the detour is 0. Only the directional score enters this round.

## Change shape

| Dimension | Changed? | Source of truth | Proof |
|---|---:|---|---|
| User-visible behavior | yes | Word page and trace | Select a start, plateau, and return in the browser |
| Persisted state or schema | no | In-page state | Reload restores the default example |
| External or provider-visible behavior | no | Static assets | Exercise typing and selection offline |
| Identifiers, secrets or privacy | no | In-page input | Inspect URL, storage, and requests after typing |
| Lifecycle or terminal states | yes | Selection rules | Edit, clear, retype, and cross a separator |
| Setup, operation or recovery | no | Relative local assets | Open the word page directly and follow the matrix link back |
| Normative contract or decision | yes | Alphabet, edge and prefix rules above | Check the worked examples below |
| Cross-repository dependency | no | Standalone toy | Exercise the page from this directory alone |

## Review visuals

![Worked trace of epe. Its three occurrences have incoming steps of no edge, plus eleven, and minus eleven. Distance accumulates to twenty-two as relative position returns to zero.](word-trace-epe.png)

## Implementation by invariant

1. In `word.js`, derive runs, occurrences, and incoming edges once per input edit. Derive prefix values and whole-input totals from the same sequence. Give the plot, pair rows, and readouts the same occurrence identity.
2. In `word.html` and `word.css`, connect selection to the path and existing pair-by-pair account. Use copper for movement and gold for an actual plateau. Distinguish the start, selected position, and plot breaks in both graphic and text.
3. Exercise the calculation fixtures and then the normal browser entry point. Verify that moving selection changes only the local account, editing recomputes the complete trace, and returning from empty input restores an operative selection.

## Done when

- `e` has one selectable start. `ee` has two selectable occurrences, one gold plateau, and zero totals. At the first `e` the incoming step is absent; at the second it reads 0.
- `epe` has signed steps +11, −11. The three prefix distances are 0, 11, 22 and positions are 0, +11, 0. The final pair contributes 22 to the directional score. Selecting the middle letter leaves whole-input totals at 22, 0, 22 in distance, net, score order.
- `rs` gives (1, +1, 0) and `sr` gives (1, −1, 2). `bookkeeper` gives (58, +16, 42) with three plateaus. Its reversal gives (58, −16, 74).
- `heat` and `heart` both give (26, +12, 14). At the inserted `r` the running distance is 24 and position is +10. The plot visibly divides the ascent from `a` to `t`.
- `rs sr` gives (2, 0, 2). At the second run's initial `s`, both running values are zero and the incoming step is absent. `0Z0` gives (70, 0, 70). Separator-only input and deletion of the selected occurrence follow the selection rules above.
- From the repo root run `node --check word.js` and the focused calculation checks for these examples. Open `word.html` in a browser, test edits, keyboard, touch-sized and desktop layouts, accessible reading order, and the matrix round trip. The plate below the “Review visuals” heading is an arithmetic illustration; the implemented interaction requires its own browser check.

## Risks and unknowns

- The plot uses absolute alphabet values; the selected position uses the start of the run as its origin. Label both. The last `e` in `epe` sits at alphabet value 14 while its relative position reads 0.
- Touch targets for a long spelling can crowd together. Preserve individual access to repeated occurrences and test a long run on a narrow screen.

## Open questions

- The edit-selection default above is proposed for this revision. The arithmetic and boundary examples are specified independently of that choice.
