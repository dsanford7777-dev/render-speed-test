// "4 AIs pick the Heisman" (AIRunsEverything): Claude Haiku 5.5, GPT-6.1 Terra, Grok 4.7 and Gemini 4 Hydrogen were asked
// two questions about the 2026 Heisman Trophy (run heisman-1, experiments/runs/heisman-1; three tries per question).
// Question 1, blind (experiments/cfp/prompt-heisman-open.md + heisman-2026/data-pack.md: the season stats of 262 players
// and each team's record; no polls, rankings, odds or finalist list): name your own top four.
// Question 2, a fresh call (prompt-heisman-finalists.md + heisman-2026/finalists-pack.md: the four real finalists' season
// lines and every game they played): rank the four, name a winner.
// Every line below comes from the saved answers (validity: recheck.json) or from the two packs; the sources, line by
// line, are in claims.md next to this file. The video shows each AI's first answer. Nothing here is a real result:
// the real winner is announced Dec 12, 2026.
// Everything is timed from SEGMENTS (seconds); scripts/align.py rewrites SEG_TIMES and WORDS from the voice.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "The Heisman Trophy is handed out Saturday night. The betting favorite is Ohio State receiver Jeremiah Smith. So we gave four AIs nothing but the stats, and asked who should win. Not one of them picked him.", show: "The Heisman Trophy is handed out Saturday night. The betting favorite is Ohio State receiver Jeremiah Smith. So we gave 4 AIs nothing but the stats, and asked who should win. Not one of them picked him." },
  { say: "Here's the setup. Question one is blind. Every AI gets the same file: the season stats of two hundred sixty-two players, and each team's record. No polls. No rankings. No betting odds. And no list of finalists. The job: name your own top four.", show: "Here's the setup. Question 1 is blind. Every AI gets the same file: the season stats of 262 players, and each team's record. No polls. No rankings. No betting odds. And no list of finalists. The job: name your own top 4." },
  { say: "Question two, in a fresh chat: here are the four real finalists, and every game they played. Who wins? We asked each question three times. You'll see each AI's first answer.", show: "Question 2, in a fresh chat: here are the 4 real finalists, and every game they played. Who wins? We asked each question 3 times. You'll see each AI's first answer." },
  { say: "The real finalists: Jeremiah Smith. Utah quarterback Devon Dampier. Miami quarterback Darian Mensah. And Wake Forest quarterback Gio Lopez.", show: "The real finalists: Jeremiah Smith. Utah quarterback Devon Dampier. Miami quarterback Darian Mensah. And Wake Forest quarterback Gio Lopez." },
  { say: "Question one. GPT was the only AI to put Smith on its ballot. Dampier first. Mensah second. Smith third. Its fourth pick: Duke running back Nate Sheppard, who scored twenty-five touchdowns.", show: "Question 1. GPT was the only AI to put Smith on its ballot. Dampier first. Mensah second. Smith third. Its fourth pick: Duke running back Nate Sheppard, who scored 25 touchdowns." },
  { say: "Claude also had Dampier first. Its reason: forty-five total touchdowns, for a team that went thirteen and oh. Mensah second. And third, a player who isn't a finalist at all: Georgia quarterback Gunner Stockton.", show: "Claude also had Dampier first. Its reason: 45 total touchdowns, for a team that went 13 and 0. Mensah second. And third, a player who isn't a finalist at all: Georgia quarterback Gunner Stockton." },
  { say: "Gemini put Mensah first. Its reason: turnovers. Dampier gave the ball away twelve times. Mensah, four. Stockton made Gemini's ballot too.", show: "Gemini put Mensah first. Its reason: turnovers. Dampier gave the ball away 12 times. Mensah, 4. Stockton made Gemini's ballot too." },
  { say: "Grok picked four quarterbacks. Mensah, Arizona's Noah Fifita, Dampier, and Stockton again.", show: "Grok picked 4 quarterbacks. Mensah, Arizona's Noah Fifita, Dampier, and Stockton again." },
  { say: "Now count every answer. Two of Grok's were thrown out for naming the same player twice. That leaves ten ballots. Gunner Stockton, who is not a finalist, is on seven of them. Jeremiah Smith, the favorite, is on three. All three are GPT's.", show: "Now count every answer. 2 of Grok's were thrown out for naming the same player twice. That leaves 10 ballots. Gunner Stockton, who is not a finalist, is on 7 of them. Jeremiah Smith, the favorite, is on 3. All 3 are GPT's." },
  { say: "Question two. Now each AI sees the four real finalists, game by game. Three of the four picked Devon Dampier. And all three named the same game as his best: the Big Twelve title game. Four hundred one yards passing. Four touchdown passes. And a one-point win over Texas Tech.", show: "Question 2. Now each AI sees the 4 real finalists, game by game. 3 of the 4 picked Devon Dampier. And all 3 named the same game as his best: the Big 12 title game. 401 yards passing. 4 touchdown passes. And a one-point win over Texas Tech." },
  { say: "Claude picked Darian Mensah. Its case: thirty-six touchdown passes, and only four interceptions. But we asked Claude two more times. Both times, it said Dampier.", show: "Claude picked Darian Mensah. Its case: 36 touchdown passes, and only 4 interceptions. But we asked Claude 2 more times. Both times, it said Dampier." },
  { say: "So, blind, Gemini and Grok had Mensah first. Once they saw the games, both switched to Dampier. Claude went the other way.", show: "So, blind, Gemini and Grok had Mensah first. Once they saw the games, both switched to Dampier. Claude went the other way." },
  { say: "And Jeremiah Smith? Ninety-four catches. Fifteen seventy-two yards. Twenty touchdowns. Three AIs still ranked him last of the four. All three gave the same reason: Ohio State went eight and four. Only GPT had him higher. Third.", show: "And Jeremiah Smith? 94 catches. 1,572 yards. 20 touchdowns. 3 AIs still ranked him last of the 4. All 3 gave the same reason: Ohio State went 8 and 4. Only GPT had him higher. Third." },
  { say: "Across all twelve answers to question two, Dampier won ten. Mensah, two. Smith, zero. He finished last in eleven of the twelve.", show: "Across all 12 answers to question 2, Dampier won 10. Mensah, 2. Smith, 0. He finished last in 11 of the 12." },
  { say: "The real winner is announced Saturday night. So... are the AIs right about Devon Dampier? Or does Jeremiah Smith win it anyway?", show: "The real winner is announced Saturday night. So... are the AIs right about Devon Dampier? Or does Jeremiah Smith win it anyway?" },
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
