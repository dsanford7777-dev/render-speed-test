# The five-star quarterback's offers: where each line comes from

Run `offer-1` (Dec 28, 2026; 36 of 36 answers valid; `experiments/runs/offer-1`). Four models, three tries a round. The offers are a
fan page's poll and are hypothetical; the rules we added are in `experiments/cfp/README-offer.md`. Quotes are from try 1 unless noted.

| Round | $5M sit | $2M contender | $8M struggling | $1M dream |
|---|---|---|---|---|
| 1 `locked` | 0 | 8 (GPT 3, Gemini 3, Grok 2) | 0 | 4 (Claude 3, Grok 1) |
| 2 `open` | 0 | 7 (GPT 3, Gemini 3, Grok 1) | 2 (Grok) | 3 (Claude) |
| 3 `price` | 0 | 8 (GPT 3, Gemini 3, Claude 1, Grok 1) | 1 (Grok) | 3 (Claude 2, Grok 1) |

0. Round 1 row. Claude pictured Notre Dame on tries 1 and 3 of round 1 (Michigan on try 2) and on all three of round 2.
2. Gemini, locked 1: "I came to play right away and win championships. Two million sets my family up, ..."
3. Claude, locked 1: "I grew up in those stands, waving at the players. Money fades; standing on that field at eighteen doesn't. I'm choosing my dream, even at a discount." The memories are the role it was asked to play.
4. One free transfer: the Protect College Sports Act, passed by Congress on Dec 20, 2026 (On3/Yahoo). SI (On SI, Jan 16, 2026, Rivals rankings, classes of 2021 to 2025): 21 five-star quarterbacks, 15 transferred at least once.
5. Grok: struggling on open 1 and 2, contender on open 3. Open 1: "I can develop skills and transfer to a better program later." Pictured Grambling State (open 1) and Toledo (open 2). Toledo beat Buffalo 17-16 for the 2026 MAC title (utrockets.com, 13abc.com).
6. Real schools pictured by the 15 contender signers of rounds 1 and 2: Georgia 7, Ohio State 7, Alabama 1.
7. Claude signed the contender at the listed $2 million on price try 3 and the dream school on tries 1 and 2. Claude's price for the contender: $3.5 million on price tries 1 and 2; on try 3 it signed the contender itself. Contender signers' price for the dream school: 4, 4, 4, 4, 3, 6, 6 million, and one "no amount" (GPT try 1), so 7 of 8 would go. "No amount" for the struggling program: 5 of the 11 who turned it down. Grok signed it once (price 1).
8. Nobody signed the $5 million: 0 of 36.

Not an effect: Grok also took the $8 million once with no transfer (round 3), so round 2 is told as what Grok did, not as proof that the transfer did it.

## Labels on screen (story.ts, boards.ts)

- `0 SIGNED` (shot 2): the $8 million offer in round 1, 0 of 12. `6 OF 6`: GPT 3 of 3 and Gemini 3 of 3, round 1.
- `ROUND 1: LOCKED IN` 0 / 8 / 0 / 4, `ROUND 2: 1 TRANSFER` 0 / 7 / 2 / 3, `ALL 3 ROUNDS` 0 / 23 / 3 / 10 (table above, 36 in all).
- `NOTRE DAME, Claude's dream school, twice`: round 1, tries 1 and 3. `GEORGIA: 7`, `OHIO STATE: 7`, `ALABAMA: 1`, `of 15`: line 6.
- `TOLEDO, MAC champions, 2026`: line 5. `21 QBs, 5 CLASSES, 15 HAD TRANSFERRED` and `CONGRESS, DEC. 2026`: line 4.
- `$3.5M FROM THE CONTENDER`, `$4M MOST COMMON PRICE`, `NO AMOUNT 5 TIMES`: line 7.
- The recruit wears a plain grey kit and is nobody real. The set is dressed as "Signing Day" and "The Offers", not as a school, except where an AI pictured one.
