FAIL

# CraterLong MP4 review 1: "Crater of Diamonds: Arkansas's diamond field"

File: /tmp/cmp4/CraterLong.mp4 (1920x1080, 30 fps, 12466 frames, 6:55.5, voice ends 6:46.9, then an 8 s end card).
Standard: Dec 31. 0:00-1:00 is strict. After 1:00 only factual errors and broken shots block.
Extra condition from the requester: the sabotage lines are Janine Roberts' account and must be credited to her in the video, and nothing may show anyone as a culprit, because none of it was ever proven.

## Blocking faults

### 1. 4:11-4:51 (shots 93-106): Janine Roberts is never named, and the Daly shots carry no attribution
- **What I saw:** The voice says only "a writer" and "She writes". The pills say "JUSTICE DEPARTMENT FILES / a writer's account" (4:13) and "VITT'S CLAIM / a writer's account" (4:18-4:29). Roberts' name does not appear anywhere in the video.
- **Daly shots:** These are 100-103 (4:29-4:44): THOMAS DALY's pill, the DEPARTMENT OF JUSTICE MEMORANDUM, the mine shut at night, and FIFTH AVENUE. They have no attribution pill at all, so Daly's sabotage-deal memo plays as plain fact. Yet Daly's name, the "secret sabotage deal with Oppenheimer" wording, the secrecy point and the Fifth Avenue sale all come from Roberts' account (factcheck rows 45-46).
- **"She writes" (4:43, shot 104):** No viewer knows who "she" is.
- **Why it blocks:** It is an attribution and factual fault. The requester requires the account to be credited to Roberts on screen. factcheck.md row 43 even says "Credited to her, as required", but the video does not do it.
- **Fix:**
  - Name her on screen. Shot 94 "files" should get a pill reading `JANINE ROBERTS` / `writer, her account of Justice Dept. files`. Put the same pill on shot 104 "shewrites", over the woman at the table.
  - Change the sub-line of every `VITT'S CLAIM` pill to `in Janine Roberts' account`.
  - Add an attribution pill on shots 101-103 (memo, secretly, fifth), for example `DALY'S MEMO` / `in Janine Roberts' account`. This follows the r1 #96-99 rule: "an attribution pill on every acted shot of a disputed account".
  - Optional, and it needs new narration: have the voice say "a writer, Janine Roberts, who later went through...".
  - Add the new label text to the on-screen text table in factcheck.md.

### 2. 4:36.7-4:39.3 (shot 102 "secretly"): a lone man secretly closing the mine at night reads as the culprit
- **What I saw:** At night, a single man with a nervous mouth holds a glowing lantern at the fence beside the boarded-up plant. story.ts describes this shot as "a man in a hat closing it quietly". It plays under "He pointed to how secretly the mine had been shut", with no attribution label.
- **Why it blocks:** It acts out a disputed claim as an event and puts a specific person on screen doing the secret deed. That breaks the requester's rule that nothing may show anyone as a culprit. It is the same fault as Crater r3 #90/#91 ("a lone lantern man read as the (unproven) arsonist"), back again.
- **Smaller problems in the same shot:**
  - The orange lantern glow on his chest looks like he is on fire.
  - A fence post sits right at the edge of his face (at 4:37).
- **Fix:** Show the claim as paper, not as an act. Options:
  - Daly at his desk pointing at a line in the memo.
  - The closed plant in daylight with nobody acting on it.
  - Either way, add the attribution pill from fault 1.
  - Add the fix to FAULTS.md (lone figure at a closed or burning plant reads as a culprit; this is the second time).

### 3. 6:05.75-6:06.05: audio dropout, 0.3 s of digital silence
- **What I measured:** About 3,250 samples (at 16 kHz) of exact zero, between "...hundreds of feet down." and "But the tests found too few diamonds to pay."
  - The music bed drops from its usual between-line level (-25 to -38 dB) to nothing, then comes back with the voice.
  - The gap is already in `public/craterlong/mix.m4a`, so it comes from the mix, not the render.
  - silencedetect at -50 dB finds no other silence in the program.
- **Why it blocks:** Audio dropouts block after 1:00. A hard cut to digital zero sounds like a glitch even if a stop was meant.
- **Fix:**
  - Re-run the mix with the music continuous through that gap. If a stop-beat is wanted, make it a fast dip of about 12 dB with a short fade, not a hard zero.
  - Then remux or re-render the audio only. The video frames are fine.

## Notes (not blocking)

First minute (strict check, nothing blocks):
- 0:02-0:03 (shot 2): the subject is a sparkle in the dirt, and the only people are tiny far figures. 0:08-0:10 (shot 4): an aerial view of the plant with one tiny person. Neither is empty, because the sparkle and the plant are the subjects.
- 0:15-0:18 (shot 7, "accused"): an angry worker points at the white-hat manager. This shows the accusation the line states, not guilt, so it is acceptable. Keep an eye on it given the no-culprit rule.
- 0:33-0:35: a big foreground fence rail covers Huddleston's waist. His face and name pill are clear.
- 0:39-0:41: the MURFREESBORO sign posts are drawn in front of the board and cross the "M" and the last "O". It is still readable.
- 0:52-0:54 ("Later he said"): the pebble at his hat brim is a tiny glint, hard to see on a phone.
- 0:29-0:31 subscribe card: the mascot's hand covers the button for the SMACK click. That is the intended gag, and the card is clear before and after.
- Hook, caption sync and the chapter tag are fine. Captions track the voice word for word, checked against the transcription.

After 1:00:
- 2:56-2:58 (arson watchers): the caption band sits over the four back-turned men's bodies.
- 3:11 (HOPELESS): the stamp covers most of the ARKANSAS DIAMOND COMPANY wall sign.
- 3:43-3:47 (lathe): the white spindle starts right at the back of the worker's head and reads like a rod sticking out of it. The lathe is a plain box, so "cut and shape metal" doesn't really show.
- 4:05-4:08 (Justice building steps): the shot is washed out, with very low contrast.
- 5:34-5:37: the JEWELER wall sign is cut by the top edge.
- 5:50-5:53 (high wide shot of the field): bits of a green booth roof and a sign poke in at the bottom-left.
- 6:16 (PERMANENT) and 6:34 (1941): each stamp is see-through for about 0.5 s while it pops in over the building or the whip, then turns solid.
- 6:35-6:38: a hard dark shadow wedge crosses the headstone. "HUDDLESTON 1941" is still readable.
- 6:39-6:41 ("Bad luck, or sabotage?"): story.ts says this is Austin Millar, a victim. On screen he is a faceless, back-turned dark figure, alone at night by the burnt plant, under the word "sabotage?". A viewer cannot tell he is a victim. I scored it a note, but it is borderline under the no-culprit rule. I recommend fixing it with fault 2: show his face, use dusk light, or leave the ruin empty.
- On-screen words not in factcheck.md's on-screen text list:
  - PARK ADMISSION, consistent with claim 1.
  - DEED, a generic prop.
  - CRATER OF DIAMONDS STATE PARK (park sign), claim 50.
  - PIKE COUNTY (office wall sign), claims 7 and 64.
  - FIFTH AVE (street sign), claim 46.
  - HUDDLESTON / 1941 (headstone), claim 65.
  - SMACK! and the Paradox Town card, channel UI.

  None of these contradicts the voice. Add them to the list, as the Buses MP4 fault requires.
- Every painted word was checked against the voice and factcheck.md: labels, stamps, wall signs, the memo letterhead, the folder tab and the street signs. Nothing contradicts the narration. NEVER PROVEN sits on "never proven". ARKANSAS is on the folder. HOPELESS is Zimmerman's own word. OVER $1 MILLION carries "reported offer".

## What I checked
- **Frames:** 1 per second for 0:00-1:00 (60 frames) and 1 per 2 s after that (178 frames). They are tiled into 20 contact sheets with timestamps (`a_01`-`a_05`, `b_01`-`b_15`), and I looked at every sheet. I opened about 45 frames at full size to check faces, labels, posts, stamps, the subscribe cards, memos and the end card.
- **Script and records:** compared against timeline.ts (SEGMENTS, SEG_TIMES, WORDS), shots.md, story.ts shot specs, FAULTS.md, and factcheck.md (claims and on-screen text).
- **Loudness:** ebur128 gives -14.1 LUFS integrated, LRA 3.5 LU, true peak -1.0 dBTP. volumedetect gives max -1.1 dB and mean -16.9 dB. No clipping.
- **Silence:** silencedetect at -45 dB for 0.8 s finds no long gaps. At -50 dB for 0.15 s it finds one, at 6:05.85 (fault 3). An RMS scan per 100 ms confirms it, and the same gap is in mix.m4a.
- **Black and frozen frames:** blackdetect and freezedetect over the whole video find none.
- **Transcription:** faster-whisper small.en on 0:00-1:00, 2:05-2:25, 4:12-4:32 and 6:18-6:38. It matches timeline.ts. The differences come from Whisper itself (hallucinations at window edges, "Rayburn", "Daley"), not from the voice.
- **Subscribe cards:** the mid-video card (4:52) and the cold-open card (0:29-0:31) are clean, with the mascot below the button.
- **End card:** 6:47.5-6:55.5. "WATCH THIS NEXT / SUBSCRIBE for more weird history" on the left, with the right half free for end-screen elements. The last frame is clean.
