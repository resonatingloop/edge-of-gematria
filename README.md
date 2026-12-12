# edge of gematria

In edge-weighted gematria, the value lives between adjacent characters. Open [the word trace](word.html) in a browser and type `epe`. Select the last `e` to see a journey of 22 steps back to its starting value. Select the middle `p` to inspect the outward journey. The left and right arrow keys move through the spelling.

The ruler runs from `0–9` to `a–z`, with values 0 through 35. Spaces and punctuation break the path. The page adds the distances and signed steps across the input and shows their difference, which counts every downward step twice.

On the filament ruler, copper arches above the line count rising crossings and blue arches below it count falling crossings. Step back a character to unwind its crossings. Try `a b`: the two single-character runs appear as loose beads. Delete the space and the spelling gains a wire and one copper filament across the a–b gap.

The [letter matrix](index.html) lists all 676 letter-to-letter distances.

Open [différance](differance.html) with the `h` in `ah` selected. Append `a` to turn the same letter into a summit, then replace that final `a` with `h` to see a level departure. Each character shows its arrival and departure within its run. On this page, `é` shares the value of `e` and keeps its original spelling.

All three pages work directly from local files. Run the calculation and selection checks with `node --test tests/*.test.cjs`.
