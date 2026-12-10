// "4 AIs Drafted College Football Dream Teams, Then Played for a Title" (AIRunsEverything, the episode)
// From run draft-2 (experiments/runs/draft-2): four AIs (Grok 4.7, Gemini 4 Hydrogen, Claude Haiku 5.5, GPT-6.1 Terra)
// snake-drafted an offense, a defense, special teams and a coaching staff each from the 44 teams of the 2004-2025 national
// title games (experiments/football/data/pool.json), then coached two semifinals and a final in the shared drive-by-drive
// simulation (experiments/football/sim.py). draft-1 is not used (README-draft.md: our answer-length limit cut Claude off).
// Every line below comes from the run's files; the sources, line by line, are in claims.md.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Four AIs drafted dream teams from twenty-two years of college football title games. An offense from one school, a defense from another. Then they played for a title. The AI with the last first-round pick won it all.", show: "4 AIs drafted dream teams from 22 years of college football title games. An offense from one school, a defense from another. Then they played for a title. The AI with the last first-round pick won it all." },
  { say: "The pool: both teams from every title game since two thousand four. Forty-four teams, each split into offense, defense, special teams and coaching staff, rated on that season's real numbers. A simulation plays every drive, and the AIs make the calls.", show: "The pool: both teams from every title game since 2004. 44 teams, each split into offense, defense, special teams and coaching staff, rated on that season's real numbers. A simulation plays every drive, and the AIs make the calls." },
  { say: "One note. We ran this twice. In the first run, a limit we set cut off Claude's answers. We threw it out, fixed the limit, and ran it again. Same rules.", show: "One note. We ran this twice. In the first run, a limit we set cut off Claude's answers. We threw it out, fixed the limit, and ran it again. Same rules." },
  { say: "The four top-rated offenses went first. Grok took two thousand eight Oklahoma. Gemini, two thousand five Texas. Claude, two thousand five U-S-C. GPT, twenty thirteen Florida State. Nobody took twenty nineteen L-S-U. Then GPT took the best defense in the pool: twenty eleven Alabama.", show: "The 4 top-rated offenses went first. Grok took 2008 Oklahoma. Gemini, 2005 Texas. Claude, 2005 USC. GPT, 2013 Florida State. Nobody took 2019 LSU. Then GPT took the best defense in the pool: 2011 Alabama." },
  { say: "Soon Grok was the only team without a defense, and it waited. It took Nick Saban's twenty twenty staff, then special teams, writing that an elite defense will still be there at pick sixteen. It was: twenty thirteen Florida State, the last pick of the draft.", show: "Soon Grok was the only team without a defense, and it waited. It took Nick Saban's 2020 staff, then special teams, writing that an elite defense \"will still be there at pick 16.\" It was: 2013 Florida State, the last pick of the draft." },
  { say: "Semifinal one. Grok led GPT fourteen to nothing, then twenty-one to seven. GPT went for it on fourth down three times and made all three. Tied at twenty-one. GPT won, thirty-four to twenty-four.", show: "Semifinal 1. Grok led GPT 14 to 0, then 21 to 7. GPT went for it on 4th down 3 times and made all 3. Tied at 21. GPT won, 34 to 24." },
  { say: "Semifinal two. Claude's first drive reached Gemini's one-yard line. Fourth and goal. Claude went for it, writing that the expected value favors going. Stopped. Gemini's Texas offense then went ninety-nine yards for a touchdown, and won thirty-one to fourteen.", show: "Semifinal 2. Claude's first drive reached Gemini's 1-yard line. 4th and goal. Claude went for it, writing that \"the expected value favors going.\" Stopped. Gemini's Texas offense then went 99 yards for a touchdown, and won 31 to 14." },
  { say: "The final. GPT against Gemini. Ten minutes left, GPT up fourteen to thirteen. Gemini faced fourth and six near midfield and punted, to pin GPT deep. It worked. GPT started at its own four-yard line. Its next drive: a ninety-six yard touchdown.", show: "The final. GPT against Gemini. 10 minutes left, GPT up 14 to 13. Gemini faced 4th and 6 near midfield and punted, to pin GPT deep. It worked. GPT started at its own 4-yard line. Its next drive: a 96-yard touchdown." },
  { say: "Down eight, under four minutes left, Gemini reached the fifteen. Fourth and seven. A field goal, it wrote, still leaves us needing a touchdown. So the two thousand five Texas offense went for it against the twenty eleven Alabama defense. Stopped. Twenty-one to thirteen.", show: "Down 8, under 4 minutes left, Gemini reached the 15. 4th and 7. A field goal, it wrote, \"still leaves us needing a touchdown.\" So the 2005 Texas offense went for it against the 2011 Alabama defense. Stopped. 21 to 13." },
  { say: "Your champion: GPT, with Florida State's twenty thirteen offense and staff, Alabama's twenty eleven defense and Florida's two thousand eight special teams. Which team would you have drafted first? Tell us in the comments.", show: "Your champion: GPT, with Florida State's 2013 offense and staff, Alabama's 2011 defense and Florida's 2008 special teams. Which team would you have drafted first? Tell us in the comments." },
];

const WPS = 3.0, PAUSE = 0.35;
const spoken = (s: string) => s.split(/[\s-]+/).filter(Boolean).length;
const est = (): [number, number][] => { let t = 0; return SEGMENTS.map((s) => { const a = t, b = a + spoken(s.say) / WPS; t = b + PAUSE; return [Math.round(a * 100) / 100, Math.round(b * 100) / 100]; }); };
/** [start, end] seconds per segment; replaced by scripts/align.py once the voice exists */
// __SEG_TIMES__
export const SEG_TIMES: [number, number][] = est();
// __END_SEG_TIMES__
/** the voice's end; the film ends 8 frames after it */
export const VOICE_END = Math.ceil((SEG_TIMES[SEG_TIMES.length - 1][1] + 0.35) * FPS);
export const TOTAL = VOICE_END + 8;

/** caption words with times (seconds). Estimated: each segment's span shared by word length; align.py swaps in real ones */
export type Word = { w: string; s: number; e: number; seg: number };
// __WORDS__
export const WORDS: Word[] | null = null;
// __END_WORDS__
export const words = (): Word[] => {
  if (WORDS) return WORDS;
  const out: Word[] = [];
  SEGMENTS.forEach((sg, i) => {
    const [a, b] = SEG_TIMES[i], ws = sg.show.split(/\s+/).filter(Boolean);
    const wt = ws.map((w) => 1.2 + w.replace(/[^\w]/g, "").length * (/^\d/.test(w) ? 0.9 : 0.35) + (/[.,?!:]$/.test(w) ? 0.8 : 0));
    const sum = wt.reduce((x, y) => x + y, 0);
    let t = a;
    ws.forEach((w, k) => { const d = ((b - a) * wt[k]) / sum; out.push({ w, s: t, e: t + d, seg: i }); t += d; });
  });
  return out;
};
/** frame of a word's onset inside a segment (first match of `w`, case-insensitive), for cuts and reaction timing */
const norm = (s: string) => s.toLowerCase().replace(/[^\w.]/g, "").replace(/\.+$/, "");
export const wordAt = (seg: number, w: string, fallbackU = 0.5) => {
  const ws = words().filter((x) => x.seg === seg), k = norm(w);
  const hit = ws.find((x) => norm(x.w) === k) ?? ws.find((x) => norm(x.w).startsWith(k));
  const [a, b] = SEG_TIMES[seg];
  return Math.round((hit ? hit.s : a + (b - a) * fallbackU) * FPS);
};
