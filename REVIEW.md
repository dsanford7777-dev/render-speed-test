# Independent review: brief for the reviewer

> **AIRunsEverything episodes do not use this file.** Their review is in `AI-CHANNEL.md`, "Review: two passes, then done".
> This brief is for Paradox Town Shorts.
> **Paradox Town long-forms (back since Dec 22, 2026) use it too**, with the same blocking test; read "Short" as "video". For a long-form, "the first 15 seconds" means the cold open up to the first subscribe ask, and review it in chunks of about a minute against the narration so no stretch is skimmed.

You are reviewing a Paradox Town Short before it is uploaded. You did not build it and you have not seen the
session that did. That is the point: the builder's own by-eye pass has called videos "clean" that Daniel then
had to pull (Desmond Doss, 12 bad frames) or re-render (Wind River, uploaded with five known weak spots).

Your job is to find faults, not to confirm the video is fine.

## What blocks a Short and what does not (Daniel, Dec 21, 2026; wins over any older line in this file or `PRODUCTION.md`)

Daniel chose "Block only faults viewers would notice", from the build of Sunday, Dec 27, 2026 on. Sort every fault into one of two lists.

**Blocking** (any one is a `FAIL`): a person watching once, on a phone, at normal speed, would notice it, or it is wrong:
- a factual error in the narration, a label or a picture; a shot that shows the wrong thing for its line;
- the subject or a person's face cut off, hidden, or covered by a label or caption; text that must be read and can't be;
- something broken: a missing or near-black picture, a body, hand or prop visibly detached, floating or passing through something, a jump or flicker;
- a hurt or dead person shown hurt, or anything playful over a death;
- voice, music or captions out of step, or music hard to hear the voice over;
- the first 15 seconds: the picture does not show what lines 1 to 4 say.

**Note** (never a `FAIL`): real, but only seen by pausing, zooming in or comparing frames, or a digest rule broken with no effect a
viewer would notice. When you can't decide, ask: would a viewer notice it on one viewing? If no, it is a note.

Notes are not fixed for this Short and are not sent to Daniel one by one. The builder copies them to the run's
`notes-for-next-build.md`, and a kind of note that keeps coming back is fixed in the shared code.

## What you are given (and nothing else)

- The contact sheets of the **rendered MP4**, every 10th frame, with frame, shot and time on every tile.
- Full-size stills of the first, middle and last frame of every shot.
- The narration, line by line, with the frame range each line is spoken over.
- The digest in `PRODUCTION.md`: "Start here: every mistake so far, by kind".

You are not given the builder's notes, its shot list, its reasons, or its own review. Do not ask for them. If the
picture needs an explanation to read correctly, that is a fault.

## How to review

1. Go shot by shot, in order. For every shot write one line: who is in it, what each person is doing, what each
   hand holds, which label is up, and the narration line spoken over it. Write what you **see**, not what the
   line says should be there.
2. Compare that line to the narration. A shot that does not show what is being said is a fault.
3. Run every section of the digest against the shot: People; Props, ropes, water; Sets; Camera and frame;
   Labels and captions; The end card. Look at the full-size stills for faces, hands, labels against heads, and
   small props; the contact sheet is too small for those.
4. Look at it once more as a viewer on a phone with no context: is anything ugly, odd, or unreadable that no
   rule covers? List it. New kinds of fault are the most useful thing you can find.

## What you return

A file `reviews/<release tag>.md` (the release tag as it will appear in `upload.json`, for example
`reviews/Buses-20261206-0729.md`) with:

- **Verdict** on the first line: `FAIL` or `PASS`. Nothing in between. One blocking fault is a `FAIL`; notes alone are a `PASS`.
- **Blocking faults**, numbered: frame number, shot number, what is wrong in plain words, and the digest rule it breaks
  (or "new" if none does).
- **Notes (not blocking)**: a short bulleted list, frame and what is off. No fixes asked for.
- **Shot table**: the one-line description of every shot from step 1, so Daniel can see each shot was looked at.

"Clean", "looks good" and "minor" are not findings. The only grading is blocking or note, by the test above. Do not move a
blocking fault to the notes because it is hard to fix.

## Recheck review (Daniel, Dec 11, 2026)

**Superseded on Dec 14, 2026** by "Split fix rounds, capped" below: the review after a fix round is a full review by a
new reviewer, at most 3 failed ones per Short. Kept for history; use a recheck only if Daniel asks for one.

After a Short has had a full review that FAILED and a fix round, the next review is a **recheck**, not a fresh full
review (Daniel chose this on Dec 11 after Lake Mead and Crater each failed four full reviews: every fix round cleared
nearly all listed faults, but each fresh full review found 30 to 60 new ones, so the count never reached zero).

A recheck reviewer is still a fresh agent that did not build the video, and gets the same inputs, plus the previous
review file. It:

1. Goes through every numbered fault of the previous review, one by one, on the new release's frames, and marks each
   `FIXED` or `NOT FIXED` (with the frame it checked). A shot that was cut or replaced is checked for what the fault
   was about (the line it covered must still be shown correctly).
2. Looks over the whole video once for **new glaring problems**: something a viewer would notice at once on a phone
   (a broken or missing picture, a person or the subject cut in half by the frame edge, a label or caption over a
   face, text that cannot be read where it must be, a shot that shows the wrong thing for its line, something
   playful over a death, a near-black frame). Small polish points that the old fault list did not cover are not
   recheck faults.
3. Writes `reviews/<release tag>.md`: first line `PASS` only if every listed fault is `FIXED` and no new glaring
   problem was found, else `FAIL`; then the fault-by-fault table, then any new glaring problems, numbered.

On a recheck `FAIL`, the next round fixes what it lists and the following recheck uses that recheck's list.

## Rules for the builder

- Start the reviewer as a fresh agent with only the inputs listed above.
- The builder does not edit the reviewer's file, and does not overrule a fault. If the builder thinks a fault is
  wrong, it goes to Daniel with the frame; Daniel decides.
- **A `FAIL` means the video is redone, not parked** (Daniel, Dec 6: "it needs to redo the video if it blocks it").
  Without waiting to be asked, the builder fixes every numbered blocking fault, renders again (the changed shots with
  `splice.json` / `restitch.json`, or the whole Short with `render.json` when the faults are spread through it), and
  starts a **new** reviewer on the new release, who also rechecks the shots either side of each change. Repeat
  until a review says `PASS` or the cap below is reached.
- **Split fix rounds, capped (Daniel, Dec 14, 2026).** After every `FAIL`, split the review's numbered faults (the
  not-fixed ones and the new ones) into groups of about three, and give each group to its own **fresh** fixer agent
  (9 faults = 3 agents x 3). Each fixer fixes only its group, checks the stills of the shots it touched, commits and
  hands over; group agents that edit the same Short run one after another (they share files), different Shorts run side
  by side. Then a **new** reviewer does a full review of the whole Short. **To save usage: fixer agents run on Sonnet
  (model "sonnet"); reviewers stay on Opus.** **Cap: 3 failed full reviews per Short** (contact sheet and MP4 reviews
  together, counted from the start of the split rounds). After the third `FAIL`, stop fixing and give Daniel the latest
  review inputs (contact sheet or MP4) to watch himself; he decides. Uploads still go to him as one list.
- `upload.json` is not pushed until the review file for that exact release says `PASS`. The file is committed
  before the upload request. `upload.yml` enforces this for the `shorts` channel: it stops when
  `reviews/<release tag>.md` is missing or its first line does not say `PASS`.
- Every blocking fault marked "new" becomes a rule in the digest, and goes into shared code or the framing check where it
  can be measured.

## Contact sheet review (before the render; Dec 9, 2026)
The reviewer also checks every shot against the planning checks in `FAULTS.md`; a fault listed there that comes back is blocking.


Daniel asked for this gate to be run by Claude, not by him, so the render does not wait on him. The same rules as above
apply, with these inputs and outputs:

- **You get:** the contact sheet (one still per shot, the middle frame, labelled `#<shot> <name>`), the stills themselves at
  half size, the narration with the shot number over each line (`shots.md`), the digest in `PRODUCTION.md`, and the
  artifact log `sources.json` when the Short uses real artifacts. Not the builder's notes.
- **You check:** everything in "How to review" above, plus: every artifact is a prop in the world (held, framed, posted or
  on a screen), never the whole picture; it is at a believable size next to the people (a newspaper about the size of a
  torso, a photo the size of a hand); the same angle is not used twice in a row; every label matches the line it sits on.
- **You write:** `reviews/<folder>-contact.md`, first line `PASS` or `FAIL`, then numbered blocking faults by shot number (what is
  wrong, the digest rule or "new"), then the notes, then the one-line table of every shot.
- **The builder** fixes every blocking fault, re-runs `scripts/plancheck.mjs` and the stills of the changed shots, and starts a **new**
  reviewer, until `PASS` or the cap; then renders without asking on a `PASS`. Fix rounds are split into groups of about three faults, one
  fresh fixer agent per group, as above. The cap in "Rules for the builder" applies here too: 3 failed full reviews per Short,
  contact sheet and MP4 together, then stop and give Daniel the latest inputs. This gate does not replace the review of the rendered MP4.
