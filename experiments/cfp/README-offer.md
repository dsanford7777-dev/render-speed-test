# Which offer does a five-star quarterback sign? (`"format": "offer"`, AIRunsEverything, slot Wed Feb 3 2027, National Signing Day)

From a fan page's poll Daniel sent on Dec 28 2026 (its picture is never used). The four offers in `signing-offers/offers.json` are the
poll's own. They are made up, and the video calls them hypothetical.

## Three rounds
- `locked`: the poll's question. No transfer for three years.
- `open`: the same words, except that one free transfer is allowed. That is the rule in the Protect College Sports Act.
- `price`: the locked question again, and the AI says what each offer it turned down would have to pay to change its mind.

## Our additions to the poll (the poll does not say)
The money is the three-year total, in three equal yearly payments, guaranteed as long as he stays. A player who leaves loses the payments still to come.
What an offer leaves out (does the dream school start him?) is called unknown, and no school is named. In `locked` and `open` each AI
also names the real program it pictured. That is the AI's own answer: no real school made any of these offers, and the video says so.

## Decided before the run
- Try 1 has the poll's order. In tries 2 and 3 every offer moves up one letter, so no offer keeps its letter. Try 1 is the one shown.
- 4 AIs x 3 rounds x 3 tries = 36 fresh calls. An invalid answer is asked again, at most three times.
- "The transfer did it" is `locked` against `open`. A change no bigger than the change between tries is not an effect.
- A price is what the AI says it would take, not a market value. The story is whatever comes out, even if all four sign the same offer.
- One paid run (Daniel's card, Dec 28 2026; at most $3).
