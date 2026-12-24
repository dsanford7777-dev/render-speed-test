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
