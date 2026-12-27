# AIRunsEverything: how an episode gets made

Read this first for anything on the AIRunsEverything channel. `PRODUCTION.md` is the Paradox Town history-Short handbook:
use its code notes, football set, looks kit, covers and upload sections, but not its script style, its review loop or
its sponsor section. Written Dec 21, 2026 from YouTube Studio numbers (last 28 days) and the finished scripts.

## What the numbers say (Dec 21, 2026)

Small sample, and the two biggest hits came out in the days after the real playoff field was announced, so treat
everything except the sponsor finding as a lead to test, not a law.

| Episode | Views | Watching at 0:30 | Average viewed | Spoken sponsor spot |
|---|---|---|---|---|
| No-rankings bracket | 165k | 82% | 68% | none |
| First playoff bracket | 123k | 87% | 73% | none |
| SEC bias | 28k | 73% | 60% | 0:38 |
| Swapped conferences | 3.0k | 74% | 52% | 0:33 |
| Coach of the year | 2.2k | 84% | 68% | 1:15 |
| Playoff picks | 1.2k | 64% | 48% | 1:44 |
| Coaching hires | 1.1k | 52% | 38% | 1:30 |
| Every stat bracket | 0.8k | 55% | 45% | 0:27 |
| Bowl picks | 0.5k | 63% | 47% | 0:42 |

1. **The spoken sponsor spot costs viewers, every time (7 of 7 episodes checked).** During its 8 to 9 seconds, 12 to 31 %
   of the people still watching leave, and they do not come back:

   | Episode | Before the spot | After it | Same length just before |
   |---|---|---|---|
   | Every stat | 60% | 47% | lost 7 points |
   | Swap | 73% | 57% | lost 4 |
   | Bowls | 60% | 46% | lost 3 |
   | Coach | 70% | 55% | lost 4 |
   | SEC bias | 70% | 61% | lost 4 |
   | Hires | 38% | 27% | lost 2 |
   | Picks | 39% | 27% | lost 3 |

   In the 10-minute long-form the spot cost about 3 points and the line recovered.
2. **The first 30 seconds are decided by the hook's verdict.** Openings that end on a verdict about a team or a person
   fans argue about held 82 to 87 % to 0:30 ("None of them picked Alabama", "It isn't Georgia"). Openings that announce
   a big list ("every bowl game, all thirty-six") or our own process ("an AI needs everything") held 52 to 64 %.
3. **Holding viewers is not enough; the topic has to be an argument people already have.** Coach of the year held 68 %
   and still got 2.2k views. The three biggest are all "was the committee right?".
4. **Swipe-away is about the same for hits and misses** (65 to 76 % stay), so covers and first frames are not the bottleneck.
5. **The same-day spin-off shorts bring 11 % of the views** (35 of them, median about 1,150, none over 10k). See
   "Extra shorts" for the rule that came from this.
6. Tested and NOT supported: "fewer numbers in the script". Numbers per 100 words are the same in hits and misses.

## No sponsors (Daniel, Dec 21, 2026: "take aall of the sponsors out from all videos and shorts")

- No sponsor spot in any new video: episode, short or long-form. No `sponsorBreak`, no `sponsor_mix.py`, no flyer, no
  "brought to you by" line. `scriptcheck.py` fails a folder that still has a spot.
- This replaces every older sponsor rule, including the "Sponsor spots" section of `PRODUCTION.md`.
- No sponsor link in a description, comment or Facebook/Instagram caption either. The upload, comment and posting
  scripts drop a sponsor paragraph if one is left in.
- Background brand posters: none in new videos. In videos already made they stay (Daniel, Dec 21), so keep
  `paidPromotion` ticked on any video that still shows one.
- Public videos: the spot is trimmed out in YouTube Studio's editor, which keeps the views, comments and link.

## Extra shorts (Daniel, Dec 21, 2026)

One extra short a day at most, and only when it has its own argument: something a viewer would argue about without having
seen the episode. If there is none, make none. This applies to episodes not built yet; shorts already scheduled stay.

## Picking a topic

Football stays the main subject until the season ends (Daniel, Dec 22, 2026). The test of this format on another
subject waits until then. Non-football episodes already planned stay.

Say yes only if these are true:
- Fans already argue about it, today (a ranking, a snub, a rule, a rivalry). Name the fan base that will be annoyed.
- There is a twist wherever one fits: one rule changed or one thing hidden, said in one sentence ("we deleted the
  rankings"). The three biggest are the first bracket, which had none, and two with a twist. So the argument is
  required and the twist is strongly preferred.
- The result can be said as one verdict with a name in it.
- It is not a list of many small results (every game, every hire, every grade). Make the one surprising result the
  episode and leave the list to the description.

**At least one episode a week answers a top viewer comment** (Daniel, Dec 22, 2026). Pick an objection with many likes or
replies, test it with a new run, and say in the setup that viewers raised it. Do not name or show the commenter.
A follow-up that a commenter asked for has worked (no-rankings was one). So has re-asking a hit question with one thing changed.

## Script

The ending and topic rules dated Dec 22 are for new episodes. Videos already built or scheduled stay as they are.

- Hook, 45 words or fewer: the setup in one sentence, then the verdict with a name. No year first, no "in this video".
- Setup straight after it: one short paragraph. Which AIs, what they saw, what they had to decide. Caveats about broken
  answers or limits go where they matter, or in the description if the result does not depend on them. Never hide one
  that changes the result.
- Then one result per paragraph, the most argued-about team first, each with the AI's own reason.
- End on the question the viewer already wants to answer, then one short closing line that names the next experiment
  ("Next, we hide the team names."), 12 words or fewer (Daniel, Dec 22, 2026). It gives viewers a reason to subscribe.
  Only name an episode we really plan to make. If none is settled, leave the line out. Nothing comes after it except the
  Subscribe card, because both hits lose their last viewers at the end.
- 380 to 450 words. The hits are 426 and 448.
- Every claim comes from the run files. Never mention a third-party model provider. "A.I." in `say`, "AI" in `show`.
- Before narration run `python3 scripts/scriptcheck.py <folder>` (free, a second). It fails on the wording rules above
  and prints the hook to read aloud once more.

## Picture

- Do not hold one board for more than about 5 seconds. "Every stat" showed the same board from 0:08 to 0:26.
- Board text a phone can read: 4 or 5 lines, never the full 12-team table as the first frame of a new episode.
- Show the person or team being argued about, not only the board that names them.

## Review: two passes, then done

The Paradox Town loop (a new full review each round, one fault fails, new kinds of fault wanted) never finishes on this
channel: "Biggest story of 2026" got 20 to 36 faults in each of four rounds, mostly taste, and different each time.
For AIRunsEverything:

1. **One full review**, by a fresh reviewer, of the contact sheet before the render. Every point goes into one of two lists.
   - **Blocker:** something a phone viewer would notice or be misled by. A wrong fact, name, number, colour or logo; the
     picture contradicts the line; unreadable or covered text that matters; a face or the subject cut off or hidden;
     broken, blank or flickering picture; something playful over a death; a rule of Daniel's broken (a sponsor spot,
     provider, likeness, camera shake).
   - **Style note:** everything else (framing variety, empty wall, repeated pose, prop detail). Fix the cheap ones once.
     A style note never fails a review.
2. **One recheck** of the numbered blockers only, plus anything newly broken by the fixes. First line `PASS` when no
   blocker is left.
3. If blockers are still open after that recheck, stop and show Daniel the sheet with the open ones named. No third round.
4. After the render: one look at the MP4 (frame strip plus sound) against the same blocker list.

A style note that keeps coming back becomes a change in the shared kit, not another round on one episode.

Not changed: `FACTCHECK.md`, the plan check, the framing check, and Daniel's OK before an upload.

## After it is public

At 48 hours write one line in project memory (`performance.md`): views, watching at 0:30, average viewed, and the second
where the line drops hardest. That is how the leads above get confirmed or thrown out.
