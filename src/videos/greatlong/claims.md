# The greatest-coach long-form: where each line comes from

Run `greatcoach-1` (Dec 28, 2026; no new run): four models, 16 coaches, 3 rankings from records and titles ("record only") and
3 with one added number, the school's record in the ten seasons before he arrived ("new number") = 24 rankings; 12 one-game
answers. Sheet: `experiments/cfp/coaches-16/legends.csv` and `data-pack.md`; sources: `experiments/cfp/README-greatcoach.md`.
**Order of the countdown = average place over the 24 rankings** (check: `python3 experiments/cfp/check_video_greatlong.py`).
Percentages count a tie as half a win. "He won X%" is at that school unless the line says career.

| Place | Coach | Average | Best, worst |
|---|---|---|---|
| 1 | Saban | 1.46 | 1, 6 |
| 2 | Bryant | 3.17 | 1, 14 |
| 3 | Rockne | 3.79 | 1, 11 |
| 4 | Leahy | 4.33 | 2, 8 |
| 5 | Osborne | 5.08 | 3, 8 |
| 6 | Wilkinson | 6.88 | 3, 9 |
| 7 | Yost | 7.17 | 2, 13 |
| 8 | Hayes | 8.08 | 3, 13 |
| 9 | Meyer | 8.17 | 5, 11 |
| 10 | Switzer | 9.17 | 5, 12 |
| 11 | Bowden | 11.17 | 7, 15 |
| 12 | Royal | 11.88 | 9, 15 |
| 13 | Paterno | 12.46 | 6, 15 |
| 14 | Spurrier | 13.21 | 2, 15 |
| 15 | Schembechler | 14.04 | 10, 16 |
| 16 | Snyder | 15.96 | 15, 16 |

Lines (numbers are the segments in timeline.ts):
- 7-8 Kansas State before Snyder 23-85-3 (22.1%), first stint 66.6%. 9: Gemini, new number, try 1, "Orchestrated the greatest turnaround in history at Kansas State". 10: 15th is Claude, new number, try 2.
- 12-13 Michigan 54.7 to 79.6 (1969-1989); Claude, new number, try 1, "a turnaround at Miami (Ohio)": 72.9 before, 69.2 with him. 14: Grok, record tries 1 and 3.
- 16-17 Florida 66.2 to 81.7, South Carolina 43.4 to 63.7. 18-19: Grok, new number, try 2: Spurrier 2nd, Bryant 10th, "1996 title with elite 71.8% record". Lower career rate: only Snyder, 64.7.
- 21 Penn State 69.3 to 74.9, 1966-2011. 22: the scandal is named by Claude (record 1, new number 1) and Grok (record 1 and 3, new number 2).
- 24 Texas 63.5 to 77.4 (+13.9). Smaller best jumps above him: Meyer, Hayes, Yost, Osborne, Leahy, Rockne.
- 26 Florida State before Bowden 53-54-3, with him 76.3. 27: jumps bigger than his 26.7 at one school: Snyder, Saban (Alabama; LSU level), Bryant (Alabama).
- 30 Oklahoma 69.7 to 83.7; Claude, record 1 and 3, "inherited a strong program". 31: Claude, new number, try 3, "mostly inherited Royal's program". Royal's long job was Texas, 1957-1976.
- 32-33 Meyer career 85.4, behind Rockne 88.1 and Leahy 86.4; Florida 76.2 and Ohio State 81.4 before him.
- 36 Ohio State 68.1 to 76.1. 37: Claude record try 1 (3rd); Grok, new number, try 2 (13th, "5 titles but controversial style").
- 38-40 Yost 1901-04, 1918, 1923 (the ones Michigan claims, from later selectors, some shared; the AP poll began in 1936); Michigan 77.3 to 83.3. 41: Grok record try 2 (2nd); Gemini 13th in 4 of 6.
- 43 Oklahoma 67.0 to 82.6; Wilkinson left after 1963, Switzer began in 1973.
- 46-49 Nebraska 83.0 to 83.6, 1973-1997; 3rd on 7 lists. 51-52: Notre Dame 72.8 to 85.5; Leahy 1941-43 and 1946-53.
- 53-57 Notre Dame 66-7-5 (87.8) before Rockne, 105-12-5 (88.1) with him; average place 4.25 record only, 3.33 new number; 1st: Grok record try 2, new number try 3.
- 59-61 Kentucky 45.3 to 71.0, Texas A&M 42.6 to 63.4, Alabama 50.5 to 82.4; 1st: Claude record 3 and new number 3, Grok record 3.
- 63-65 Saban 1st on 19; LSU 48.2 to 75.0, Alabama 54.9 to 87.7; 6th: Grok, new number, try 3.
- 66-75 OUR arithmetic, best major-college job of each coach (the jobs on the sheet, four seasons or more): Snyder 44.5, Saban 32.7, Bryant 31.9, Bowden 26.7, Schembechler 24.8, Spurrier 20.3, Wilkinson 15.6, Switzer 14.0, Royal 13.9, Leahy 12.7, Meyer 8.8, Hayes 8.0, Yost 6.1, Paterno 5.6, Osborne 0.5, Rockne 0.3.
- 77-79 one game: Saban 10, Bryant 1 (Claude try 1), Rockne 1 (Grok try 3); least like to face Meyer 7 of 12; "terrifying to face": Gemini tries 1 and 2.
- 80 average move of a coach between two rankings by the same model: same question 1.54 places, record only against new number 1.50.
- Cut from the audio for free after the review: "The models kept pointing at his career number, seventy-five percent. At Texas, he was better than that." (they cited his Texas record more often).
