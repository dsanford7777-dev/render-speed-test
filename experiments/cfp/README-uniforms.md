# Most iconic college football uniform (`uniforms.py`)

Question: who picks the uniform, and who just picks the famous school?

Four AIs each rank the same 12 home uniforms three ways, every answer in its own fresh call:

1. `names`: the school names only, no pictures.
2. `blind`: one picture per uniform, logos, names and numbers covered, labeled Uniform A to L.
3. `guess`: the same pictures. Which school is each? (This shows whether "blind" was really blind.)
4. `named`: the same covered pictures with the school names.

Three tries per round. Try 1 is the official one and lists the 12 alphabetically; tries 2 and 3 use a shuffled order, the same
for every AI. The ranking question is word for word the same in all three rounds. Rank points: 12 for a first place down to 1.

## The 12
The 12 top-division programs with the most wins ever (Wikipedia, "List of NCAA football teams by wins", counted through
Nov 22, 2026). A rule, so nobody hand-picked the field. Next in line: Clemson (822), Auburn (816), Texas A&M (801).

## The pictures
Real game photos from Wikimedia Commons, each free to reuse. Address, credit and license are in `uniforms-12/uniforms.json`.
What was done to them:

- the player was cut out and put on plain gray; faces blurred;
- team logos, words, names, numbers, conference patches and maker marks were painted over in the color next to them;
  two tiny maker marks were missed (LSU's helmet front, USC's glove), and a faint trace of one number shows on Nebraska's jersey;
- kept, because they are the look and not a logo: Michigan's helmet wings, stripes, and the award stickers on Ohio State's and
  Michigan's helmets. Alabama's helmet number is a number, so it is covered;
- Notre Dame only: the photographer's edit had turned the gold pants neon yellow and the navy jersey purple, so those two colors were
  toned back toward gold and navy, in both the covered and the uncovered picture.

Known limits: the photos are from 2010 to 2026, poses differ, and one photo per school stands in for a uniform that changes a
little from year to year. Texas's and Nebraska's helmets and others lose their logo in the blind round; that is the point of it.
LSU is in white because white is its home jersey.

## Run
`bracket.json`: `{"name": "uniforms-1", "format": "uniforms", "season": "uniforms-12", "tries": 3, "models": [...]}`.
No new question is asked once $2.90 is spent.

The covered pictures and crops in `public/uniforms/` are changed versions of those photos and stay under each photo's own license.

## Counting the answers of uniforms-1
Claude answered the two rounds without names with bare letters ("C" for "Uniform C"). The run's checker turned that down three times
in a row, so `summary.json` has 42 of 48 answers. `--rescore` counts them from the saved replies, without a model call: an answer the
run accepted stands; where it accepted none, the first saved reply that passes counts. The result is `summary-rescored.json` (48 of 48).
Grok's reruns are the weakest data: some replies used made-up ids, and in try 3 some reasons fit another letter's picture. The video
uses only its try 1, whose reasons fit the pictures.
"Blind" was not blind: on try 1 every AI named at least 11 of the 12 schools from the covered pictures. Each AI's `named` answer is a
separate fresh question, so it never saw its own earlier list.

## Second version: nothing covered (uniforms-12-real, run uniforms-2)
Daniel, Dec 24, 2026: nothing covered, for the AIs or the viewers. The episode uses only this version; uniforms-1 is not used in it.

1. `names`: the 12 school names, no pictures.
2. `photos`: one real photo per school with the name, faces, logos and numbers showing (`public/uniforms/<school>.jpg`, cropped; only Notre
   Dame's colors are toned back from the photographer's edit, as above).

Fixed before the run: 3 tries per round, try 1 is the official one, same order rule and points as above. Each answer also names the most
overrated uniform. In the photos round each AI writes the jersey color it sees; if fewer than 11 of 12 fit the photo, the answer does not
count and the question is asked again (at most 3 asks), because in uniforms-1 Grok sometimes described uniforms that were not in the pictures.
