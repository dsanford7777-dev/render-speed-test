# The dumbest-mascot experiment ("Mascot Wars")

For the AIRunsEverything channel: one college episode, one NFL episode. Runs on `bracket.py`, `"format": "mascots"`.

1. `rulebook` (once): each AI writes four categories, 0 to 10 each, higher = dumber, before it sees any mascot. Locked.
2. `topten` (college only, 3 tries): its ten dumbest of the whole list, without photos. The top five of each AI's try 1,
   duplicates removed, are the shortlist. A mascot that misses it cannot win.
3. `own`, `swap` (3 tries each): every mascot scored with its own rulebook, then with another AI's (`SWAP`, fixed before
   any run; the AI is not told whose it is).
4. `photo` (3 tries): own rulebook again, with one photo of each mascot. The AI is not shown its earlier scores.
5. `bonus` (NFL): is having no mascot smarter or dumber?

Try 1 is the official answer. Tries 2 and 3 use a shuffled list, the same shuffle for every AI. Our code adds the scores;
equal totals keep the AI's own order. The winner has the most rank points over the four AIs in the photo round, try 1
(N for first place down to 1; ties: most firsts, best median rank, shared). A question is asked again only after a
technical failure or an answer that breaks the format; every ask is kept in the try's file.

Lists: `list.tsv` (one entry per team: the costumed character at football games first, a live animal only if there is
none; a pair counts as one) and `out.tsv` (who is left out and why). Names were matched against Wikipedia's list of
college mascots and Pro Football Network's list, December 2026; conflicts (UNLV, Louisiana, Central Michigan, USC,
Louisiana Tech, Colorado State, Oklahoma) were settled one by one. Descriptions are at most 35 words, without opinions.

Photos: `photos.json`. Only freely licensed pictures are stored in this public repository (`public/mascots/`). Others
are read from the team's own page at run time; the run saves their address and hash, never the picture.

## Corrections between college part 1 and part 2 (December 23, 2026)

`mascots-college-final/` holds the 12 finalists. Before any scoring, the finalists were checked again:
- **Ole Miss is out.** The list rule is a costumed character at football games. Tony the Landshark has been kept off the
  sidelines since 2021 (athletics director Keith Carter, November 2021; Wikipedia, November 2026: no sideline appearance
  since May 2021). Only Grok had it in its top five, so Grok's next pick, Purdue Pete, takes the place.
- **Toledo's description was wrong.** They are not rockets with faces; they wear rocket-shaped helmets with visors.
  Corrected for all scoring. The other ten descriptions are unchanged.
