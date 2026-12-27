# AI ranked college football's most iconic uniforms: where each line comes from

Run `experiments/runs/uniforms-2` ($0.17, 24 of 24 answers valid); method and limits: `experiments/cfp/README-uniforms.md`.
Rounds: `names` (12 school names, no pictures), `photos` (one real photo per school with its name, nothing covered).
Try 1 is the official answer; tries 2 and 3 are used only in line 7. Points: 12 for a first place down to 1, four AIs added up.
Order of places below: Claude, GPT, Grok, Gemini.

0. Points by name: Michigan 47, Notre Dame 36, Alabama 32, Ohio State 31. By photo: Michigan 43, Notre Dame 41, Alabama 37, Ohio State 36. `most_overrated` is Alabama for Claude (both rounds) and Gemini (photos).
1. The field: most all-time wins, top division, through Nov 22, 2026 (`uniforms.json`). The question tells them not to judge wins, players or fame.
2. Alabama by photo 4, 3, 1, 7. Grok `photos-1`: "Red jersey with clean white pants, bold and timeless". Overrated by photo: Claude "much of its reputation comes from the program's fame rather than the design"; Gemini "gets more credit than its fairly generic look deserves".
3. Penn State by name 11, 5, 7, 10; by photo 5, 10, 3, 5. Gemini `names-1` overrated: "little more than a generic navy-and-white template". Gemini `photos-1`: "Pure minimalism: a single-striped white helmet, plain navy jersey, and crisp white pants."
4. LSU by photo 12, 8, 12, 8. Grok `photos-1`: "lacks the classic purple color and gold pants of their traditional home uniform". Claude `photos-1`: "busy and mismatched". White at home since 1957/58, not allowed 1983 to 1994, back since 1995; purple for some games: https://en.wikipedia.org/wiki/LSU_Tigers_football (uniform section).
5. Notre Dame by name 2, 11, 1, 2; by photo 2, 5, 2, 2. Grok `names-1`: "its simple green jersey paired with crisp white pants". Grok `photos-1` jersey_color "navy". Standard navy since the 1984 season: https://fightingirish.com/gold-and-blue . Green is still worn in some games.
6. Michigan by photo 1, 1, 6, 1. Gemini `photos-1`: "one of the most distinctive and recognizable designs in all of sports". Claude `names-1` and `photos-1`: "Maize helmet with block M". The helmet has the maize wings and stripes, no M: https://en.wikipedia.org/wiki/Winged_football_helmet and the photo shown to it. Grok `photos-1`: "Blue with white pants, solid and straightforward" (the pants in the photo are maize).
7. `photos` tries 1, 2, 3. First places: Claude Michigan, Michigan, Oklahoma; GPT Michigan three times; Grok Alabama, Michigan, Notre Dame; Gemini Michigan three times. So 9 of 12. Grok's third list has Michigan 12th.
8. Tennessee: 13 points by name, 9 by photo, last both times. GPT `photos-1`: "Orange and white are memorable, but the plain layout lacks refinement beside the top designs." Nebraska 7th by name (23 points), 10th by photo (15); Gemini 12th in both.
9. LSU 11th both times, Tennessee 12th both times, Ohio State 4th both times. Next: the NFL receivers episode, planned for the day after.
