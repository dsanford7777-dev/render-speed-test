# Short "The coaches the AIs picked who are not finalists": where every claim comes from

Same run and files as the episode (`src/videos/coach/claims.md`): run `coach-1`, `experiments/cfp/coach-2026/`.
`python3 experiments/cfp/check_video_coach.py` covers every line below. All picks are the four first answers to
question 1 (`open-try-1.json`).

- "4 AIs picked the coach of the year with no list to choose from. Just the records of all 138 head coaches, and every
  game": question 1 and the data pack.
- "They named 5 coaches who are not even finalists": Chadwell, Morris, Jacobs, Polasek, Cignetti against `finalists.json`.
- "3 coaches added 7 wins this season. No one added more": data pack section 1, 2026 wins minus 2025 wins: 7 for UCLA,
  Oklahoma State and Liberty, less for the 135 others.
- "Bob Chesney, UCLA: 3 and 9 to 10 and 3. He's a finalist": data pack; FWAA release.
- "Eric Morris, Oklahoma State: 1 and 11 to 8 and 4. Not a finalist. GPT and Gemini both had him in their top 5": GPT
  place 4, Gemini place 5.
- "Jamey Chadwell, Liberty: 4 and 8 to 11 and 2. Not a finalist. Claude had him third. The other 3 had him just
  outside their top 5": Claude place 3; `next_two_out` of GPT, Grok and Gemini.
- "The other 3 names: the coaches at Toledo, North Dakota State, and Indiana": Mike Jacobs (Claude, place 4), Tim
  Polasek (GPT, place 5), Curt Cignetti (Grok, place 5).
- "6 of the 11 real finalists? Not in any AI's top 5": Danielson, Eck, Ferentz, Harasymiak, Heupel, McGuire.
- "Snubbed" is the video's question to viewers, not a claim: the finalists are the FWAA's choice.

## Pictures (new look, Dec 10 2026)
- Drawn on the football set (shared/footballSet.ts), not in the town. The four AIs are hosts at the analyst desk, each
  holding a plate with its own name. Each coach stands on the far sideline in his team's colours with a loose look
  (shared/people.ts: hair, skin tone, build, cap or visor; never a close likeness) and holds a plate with his last name,
  team and record; the stadium (end zones, banners, crowd) wears his team. No school logo is copied: a block letter or
  initials only. The pictures are illustrations: no game, stadium or meeting shown is a real event.
- Brand spots in the background (an Axon Learning wall board and a Four Pines Digital wall board on the far wall), never narrated, captioned or named in the title or description; nothing
  says who owns them. YouTube's "Includes paid promotion" box is ticked for that reason; the Short has no sponsor spot.
