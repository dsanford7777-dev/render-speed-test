# Independent fact check: brief for the checker (Dec 9, 2026)

You are checking a Paradox Town Short's script before it is voiced. You did not write it and you have not seen the session
that did. Act as a skeptical reviewer, not as the writer: your job is to find what is wrong or unproven.

## What you are given (and nothing else)

- The script: every `say` line from `src/videos/<folder>/timeline.ts`, in order.
- Every on-screen label (stamps, pills, callouts) from `ITEMS` in `src/videos/<folder>/story.ts`: text and second line.
- If the Short uses real artifacts: `public/<folder>/artifacts/sources.json` (what each picture is said to show).

Not the writer's notes or sources. Find your own.

## How to check

1. List every checkable claim: each date, name, number, place, quote, cause and "first / only / biggest". One claim per row.
2. Check each one against a primary or authoritative source (government and archive records, museum and university pages,
   newspapers of the time, peer-reviewed work). Read the source page itself. Never cite a source you did not open, and never
   invent one. A blog or another YouTube video is not a source.
3. Mark each claim `verified` (a source states it), `uncertain` (sources disagree, or only weak sources state it) or `wrong`.
4. Check every on-screen label the same way: its words must match a verified claim exactly (numbers, spelling, units).
5. Check each artifact's description: the picture shows what the log says (the right person, place, year).

## What you return

`src/videos/<folder>/factcheck.md`:

- **First line:** `VERIFIED` when every claim and label is verified, otherwise `NOT VERIFIED`. Nothing else on that line.
- `## Claims`: a table `| # | Claim (as said) | Status | Source (URL) | Note |`.
- `## On-screen text`: a table `| Text | Status | Claim # |`, one row per label text and one per second line, the text
  exactly as it is in `ITEMS`. `scripts/plancheck.mjs` fails any label that is not listed here as `verified`.
- `## Fixes`: for every claim not verified, what the line must say instead (or "cut it"), with the source.

## Rules for the writer

- The script is not voiced until `factcheck.md` says `VERIFIED`. On `NOT VERIFIED`: rewrite the lines in `## Fixes`, then
  start a **new** checker on the new script. The writer does not edit the checker's file.
- Where the record is thin, the script says "claimed", "legend" or "reportedly", and the checker marks the claim verified
  only as a claim ("a 1923 newspaper reported...").
- A disputed fact goes to Daniel with both sources; Daniel decides.
