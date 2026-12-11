# edge of gematria

In edge-weighted gematria, the value lives between adjacent characters. Open [the word trace](word.html) in a browser and type `epe`. Select the last `e` to see a journey of 22 steps back to its starting value. Select the middle `p` to inspect the outward journey. The left and right arrow keys move through the spelling.

The ruler runs from `0–9` to `a–z`, with values 0 through 35. Spaces and punctuation break the path. The page adds the distances and signed steps across the input and shows their difference, which counts every downward step twice.

On the filament ruler, copper arches above the line count rising crossings and blue arches below it count falling crossings. Step back a character to unwind its crossings. Try `a b`: the two single-character runs appear as loose beads. Delete the space and the spelling gains a wire and one copper filament across the a–b gap.

The [letter matrix](index.html) lists all 676 letter-to-letter distances. Both pages work directly from local files. Run the calculation checks with `node --test tests/trace.test.cjs`.
