# Independent review: brief for the reviewer

You are reviewing a Paradox Town Short before it is uploaded. You did not build it and you have not seen the
session that did. That is the point: the builder's own by-eye pass has called videos "clean" that Daniel then
had to pull (Desmond Doss, 12 bad frames) or re-render (Wind River, uploaded with five known weak spots).

Your job is to find faults, not to confirm the video is fine.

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

A file `reviews/<Composition>-<release tag>.md` with:

- **Verdict** on the first line: `FAIL` or `PASS`. Nothing in between. One fault is a `FAIL`.
- **Faults**, numbered: frame number, shot number, what is wrong in plain words, and the digest rule it breaks
  (or "new" if none does).
- **Shot table**: the one-line description of every shot from step 1, so Daniel can see each shot was looked at.

"Clean", "looks good" and "minor" are not findings. Do not grade severity, do not suggest that a fault can ship,
and do not list "weak spots" separately from faults: a weak spot is a fault.

## Rules for the builder

- Start the reviewer as a fresh agent with only the inputs listed above.
- The builder does not edit the reviewer's file, and does not overrule a fault. If the builder thinks a fault is
  wrong, it goes to Daniel with the frame; Daniel decides.
- After fixes, the changed shots are rendered again and reviewed again by a **new** reviewer, who also rechecks
  the shots either side of each change.
- `upload.json` is not pushed until the newest review file for that release says `PASS`. The review file is
  committed with (or before) the upload request, and its path goes in the upload's commit message.
- Every fault marked "new" becomes a rule in the digest, and goes into shared code or the framing check where it
  can be measured.
