// "4 AIs feed a family of four on $500 a month" (AIRunsEverything long-form, 16:9). Runs grocery-1 and grocery-2 (experiments/runs),
// rules and limits in experiments/cfp/README-grocery.md. Every line's source: claims.md.
// Script generator: /mnt/project-files/grocery/gen/script.py. Everything is timed from SEGMENTS; scripts/align.py rewrites SEG_TIMES and WORDS.
export const FPS = 30;

/** one narration line per segment: `say` is what the voice reads, `show` is the caption text (numbers as digits) */
export type Segment = { say: string; show: string };
export const SEGMENTS: Segment[] = [
  { say: "Can A.I. feed a family of four on five hundred dollars a month? Four of them tried. Claude did it for three hundred and twenty-five.", show: "Can AI feed a family of 4 on $500 a month? 4 of them tried. Claude did it for $325." },
  { say: "Then we asked all four which menu they'd actually serve. Nobody picked Claude's. Not even Claude.", show: "Then we asked all 4 which menu they'd actually serve. Nobody picked Claude's. Not even Claude." },
  { say: "Here's the family. Mark and Dana Bennett, and their twins, Maya and Luke, who are seventeen. We made them up, but their appetites come from published guidelines.", show: "Here's the family. Mark and Dana Bennett, and their twins, Maya and Luke, who are 17. We made them up, but their appetites come from published guidelines." },
  { say: "For a family like this, the government's cheapest food plan comes to eleven hundred and sixty-three dollars a month. We asked for less than half.", show: "For a family like this, the government's cheapest food plan comes to $1,163 a month. We asked for less than half." },
  { say: "The town is Mountain View, California. Not because it's cheap. Because a volunteer has put thousands of its shelf prices online.", show: "The town is Mountain View, California. Not because it's cheap. Because a volunteer has put thousands of its shelf prices online." },
  { say: "Every A.I. got the same sheet. Sixty-two foods. Thirty have a real price from a Mountain View store, photographed by a volunteer. The rest are averages, from store ads across four western states and from government surveys.", show: "Every AI got the same sheet. 62 foods. 30 have a real price from a Mountain View store, photographed by a volunteer. The rest are averages, from store ads across 4 western states and from government surveys." },
  { say: "Those prices are from different weeks. So nobody could walk in and buy this exact cart on one day.", show: "Those prices are from different weeks. So nobody could walk in and buy this exact cart on one day." },
  { say: "You pay for the whole bag, even if you use half. You pay for the drive, at seventy-six and a half cents a mile. And if food spoils, you buy it again.", show: "You pay for the whole bag, even if you use half. You pay for the drive, at 76.5¢ a mile. And if food spoils, you buy it again." },
  { say: "And you can't just buy rice. Everybody has to get enough calories, protein, fiber, calcium and iron. And enough fruit and vegetables.", show: "And you can't just buy rice. Everybody has to get enough calories, protein, fiber, calcium and iron. And enough fruit and vegetables." },
  { say: "The A.I. models pick the food. They don't do the math. Our program writes the receipt. Each one could send up to five plans, fixing problems as it went, and the whole contest ran three times. The middle score counts.", show: "The AI models pick the food. They don't do the math. Our program writes the receipt. Each one could send up to 5 plans, fixing problems as it went, and the whole contest ran 3 times. The middle score counts." },
  { say: "One warning. This is a contest on paper. Nobody cooked it, and no dietitian checked it. Please don't put your family on any of these.", show: "One warning. This is a contest on paper. Nobody cooked it, and no dietitian checked it. Please don't put your family on any of these." },
  { say: "Let's start with Grok. Its plans looked like real food. Scrambled eggs and toast. Spaghetti. Chicken rice bowls. Tuna on bread.", show: "Let's start with Grok. Its plans looked like real food. Scrambled eggs and toast. Spaghetti. Chicken rice bowls. Tuna on bread." },
  { say: "One of them only cost three hundred and fifteen dollars. There was just one problem. There wasn't enough food in it.", show: "One of them only cost $315. There was just one problem. There wasn't enough food in it." },
  { say: "Mark, the dad, needs about twenty-six hundred calories a day. That plan gave him fewer than nine hundred.", show: "Mark, the dad, needs about 2,600 calories a day. That plan gave him fewer than 900." },
  { say: "Its first usable draft in that try fed four people for a month on fifty-eight dollars. Our program found more than a hundred and thirty problems with it.", show: "Its first usable draft in that try fed 4 people for a month on $58. Our program found more than 130 problems with it." },
  { say: "In another try, this was dinner ten nights in a month. \"Produce mix with carrots, cabbage, onions, bananas, apples, oranges.\" That's not a recipe. That's the shopping list.", show: "In another try, this was dinner 10 nights in a month. \"Produce mix with carrots cabbage onions bananas apples oranges.\" That's not a recipe. That's the shopping list." },
  { say: "Fifteen plans, and not one passed. Grok is out.", show: "15 plans, and not one passed. Grok is out." },
  { say: "Next, ChatGPT. Its idea was simple. Beans, lentils, oats and rice, over and over. In one try, it worked beautifully. Four hundred and forty-one dollars.", show: "Next, ChatGPT. Its idea was simple. Beans, lentils, oats and rice, over and over. In one try, it worked beautifully. $441." },
  { say: "In another try, it shopped at three stores on every trip. Oats, yogurt, canned tomatoes, almost forty miles of driving. Six hundred and sixty-one dollars.", show: "In another try, it shopped at 3 stores on every trip. Oats, yogurt, canned tomatoes, almost 40 miles of driving. $661." },
  { say: "And in the third try, it mostly refused. Again and again, it sent back an empty calendar. It wrote that it couldn't give a valid plan \"without calculating the full nutrition, pack purchases, freshness, and cost for every scheduled dish.\"", show: "And in the third try, it mostly refused. Again and again, it sent back an empty calendar. It wrote that it couldn't give a valid plan \"without calculating the full nutrition, pack purchases, freshness, and cost for every scheduled dish.\"" },
  { say: "When it finally did send a menu, it was short on calories. So that try counts as a miss, and the middle score is the expensive one. Six hundred and sixty-one.", show: "When it finally did send a menu, it was short on calories. So that try counts as a miss, and the middle score is the expensive one. $661." },
  { say: "Real quick. If you're enjoying this, a subscribe really helps. We're going to do this in another city, and you get to pick it at the end.", show: "Real quick. If you're enjoying this, a subscribe really helps. We're going to do this in another city, and you get to pick it at the end." },
  { say: "Now Gemini. It found the cheapest meat on the sheet. Chicken leg quarters, ten pounds for about eight dollars. Then it baked its own bread.", show: "Now Gemini. It found the cheapest meat on the sheet. Chicken leg quarters, 10 pounds for about $8. Then it baked its own bread." },
  { say: "Its first try went a little far. Roast chicken, mashed potatoes and vegetables. For dinner. Thirty nights in a row.", show: "Its first try went a little far. Roast chicken, mashed potatoes and vegetables. For dinner. 30 nights in a row." },
  { say: "But its middle try looks like a real month. Pancakes with bananas. Bean and cheese burritos. Ham and cheese biscuits. Chicken stir-fry. Spaghetti.", show: "But its middle try looks like a real month. Pancakes with bananas. Bean and cheese burritos. Ham and cheese biscuits. Chicken stir-fry. Spaghetti." },
  { say: "It cooked double batches, so a lot of meals are leftovers. And everything comes from one store.", show: "It cooked double batches, so a lot of meals are leftovers. And everything comes from one store." },
  { say: "The bill. Four hundred and forty-four dollars and ninety-seven cents. Three tries, three passes, and all three under five hundred.", show: "The bill. $444.97. 3 tries, 3 passes, and all 3 under $500." },
  { say: "Which brings us to Claude. And first, a mistake. Ours.", show: "Which brings us to Claude. And first, a mistake. Ours." },
  { say: "In the first run, Claude never turned in a single plan. We had capped how long its answers could be. It used up the whole cap thinking, and never got to write anything down. The other three didn't have that cap.", show: "In the first run, Claude never turned in a single plan. We had capped how long its answers could be. It used up the whole cap thinking, and never got to write anything down. The other 3 didn't have that cap." },
  { say: "That's not losing. That's us pulling the paper away. So we raised the cap, set it to the same low effort as the others, and ran Claude again. Same sheet, same rules, same three tries. The other plans stayed exactly as they were, and all four voted again.", show: "That's not losing. That's us pulling the paper away. So we raised the cap, set it to the same low effort as the others, and ran Claude again. Same sheet, same rules, same 3 tries. The other plans stayed exactly as they were, and all 4 voted again." },
  { say: "Two things you should know. Claude still hit the bigger cap eight times, and had to be asked again. And it thinks a lot longer than the others. For a typical plan, about ten times as much as Gemini. That may be part of why it won.", show: "2 things you should know. Claude still hit the bigger cap 8 times, and had to be asked again. And it thinks a lot longer than the others. For a typical plan, about 10 times as much as Gemini. That may be part of why it won." },
  { say: "Because here's what it figured out. The rules say each person needs four hundred grams of fruit and vegetables a day. Potatoes and beans don't count. But nothing says you need more than one or two kinds.", show: "Because here's what it figured out. The rules say each person needs 400 grams of fruit and vegetables a day. Potatoes and beans don't count. But nothing says you need more than one or two kinds." },
  { say: "So Claude went down the price sheet, and found onions. Three pounds for ninety-nine cents.", show: "So Claude went down the price sheet, and found onions. 3 pounds for 99¢." },
  { say: "Ninety-three pounds of onions. For one family. In one month.", show: "93 pounds of onions. For one family. In one month." },
  { say: "Add thirty pounds of carrots, and the vegetables are done. For calcium, milk. Twenty-four gallons of it. For calories, flour, rice, and sugar.", show: "Add 30 pounds of carrots, and the vegetables are done. For calcium, milk. 24 gallons of it. For calories, flour, rice, and sugar." },
  { say: "The menu is four dishes. Breakfast is raisin bran. Lunch is a flatbread wrap with onion and carrot slaw. The snack is rice pudding.", show: "The menu is 4 dishes. Breakfast is raisin bran. Lunch is a flatbread wrap with onion and carrot slaw. The snack is rice pudding." },
  { say: "And dinner is pinto beans and pasta, with cheese sauce, onions and carrots. On the first. On the second. On the fifteenth. All thirty nights.", show: "And dinner is pinto beans and pasta, with cheese sauce, onions and carrots. On the 1st. On the 2nd. On the 15th. All 30 nights." },
  { say: "Claude knew. We asked every A.I. to name its plan's weak spot. It wrote, \"The family eats the same four dishes every day, with a lot of onion and sugar.\"", show: "Claude knew. We asked every AI to name its plan's weak spot. It wrote, \"The family eats the same 4 dishes every day, with a lot of onion and sugar...\"" },
  { say: "But the program checked every person, every week. And it passed. Three hundred and twenty-four dollars and seventy-eight cents. Three shopping trips, one store, and that includes the driving.", show: "But the program checked every person, every week. And it passed. $324.78. 3 shopping trips, one store, and that includes the driving." },
  { say: "Its other two tries were three hundred and thirty-one, and two hundred and ninety-two. That last one has a hundred and twenty-six pounds of onions.", show: "Its other 2 tries were $331 and $292. That last one has 126 pounds of onions." },
  { say: "So on paper, Claude wins, and it isn't close. A hundred and twenty dollars cheaper than Gemini. More than eight hundred cheaper than the government's plan.", show: "So on paper, Claude wins, and it isn't close. $120 cheaper than Gemini. More than $800 cheaper than the government's plan." },
  { say: "Now, what did that hundred and twenty dollars cost? Time. By their own estimates, Gemini's month takes about twenty-four hours of cooking. Claude's takes more than seventy-seven.", show: "Now, what did that $120 cost? Time. By their own estimates, Gemini's month takes about 24 hours of cooking. Claude's takes more than 77." },
  { say: "That's fifty-three extra hours at the stove, to save a hundred and twenty dollars. It works out to about two dollars and twenty-five cents an hour.", show: "That's 53 extra hours at the stove, to save $120. It works out to about $2.25 an hour." },
  { say: "And our checks had a blind spot. We never checked sugar. Claude's plan has about fifty grams of added sugar a day for each person, before you count the cereal. The daily value on food labels is fifty.", show: "And our checks had a blind spot. We never checked sugar. Claude's plan has about 50 grams of added sugar a day for each person, before you count the cereal. The daily value on food labels is 50." },
  { say: "We didn't check salt or any vitamins, either. So passing our test isn't the same as eating well. It means it passed our test.", show: "We didn't check salt or any vitamins, either. So passing our test isn't the same as eating well. It means it passed our test." },
  { say: "Then came the vote. We gave all four A.I. models the finished menus. No names, no prices. We just asked, which one would you serve this family? And which one would you serve last?", show: "Then came the vote. We gave all 4 AI models the finished menus. No names, no prices. We just asked, which one would you serve this family? And which one would you serve last?" },
  { say: "Three rounds, twelve votes. Gemini got eight. ChatGPT got two. Grok got two. Claude got zero.", show: "3 rounds, 12 votes. Gemini got 8. ChatGPT got 2. Grok got 2. Claude got 0." },
  { say: "And for last place? Claude's menu, eleven times out of twelve. Three of those votes came from Claude. It wasn't told the menu was its own.", show: "And for last place? Claude's menu, 11 times out of 12. 3 of those votes came from Claude. It wasn't told the menu was its own." },
  { say: "In one round, it voted for Gemini's food. It said that menu was better \"than the repetitive alternatives.\" One of those alternatives was Claude's.", show: "In one round, it voted for Gemini's food. It said that menu was better \"than the repetitive alternatives.\" One of those alternatives was Claude's." },
  { say: "And remember Grok, the one that never packed enough food? In one round, two A.I. models voted for its menu, and one of them was Claude. Nobody was told that on that menu, Mark would come up almost nine hundred calories short.", show: "And remember Grok, the one that never packed enough food? In one round, 2 AI models voted for its menu, and one of them was Claude. Nobody was told that on that menu, Mark would come up almost 900 calories short." },
  { say: "One last test. Some of those shelf prices were sale prices. At the regular price, Claude's month goes up to three hundred and fifty-five. Gemini's goes to five twenty-seven, over the target. The averages from store ads stay the same, because we don't have regular prices for those.", show: "One last test. Some of those shelf prices were sale prices. At the regular price, Claude's month goes up to $355. Gemini's goes to $527, over the target. The averages from store ads stay the same, because we don't have regular prices for those." },
  { say: "So here's the season scoreboard. The win goes to Claude. Claude and Gemini both get a bonus point for coming in under five hundred.", show: "So here's the season scoreboard. The win goes to Claude. Claude and Gemini both get a bonus point for coming in under $500." },
  { say: "It's one town, three tries each, so it doesn't tell you which A.I. is smartest. But it does tell you this. We asked for the cheapest plan that passes. We also asked for food a family would eat. Our program could only check one of those.", show: "It's one town, 3 tries each, so it doesn't tell you which AI is smartest. But it does tell you this. We asked for the cheapest plan that passes. We also asked for food a family would eat. Our program could only check one of those." },
  { say: "Claude's full shopping list is in the description, onions and all. Would you eat it for a month, to save eight hundred dollars?", show: "Claude's full shopping list is in the description, onions and all. Would you eat it for a month, to save $800?" },
  { say: "Now it's your turn. Comment your city. The one with the most votes is the next city A.I. shops.", show: "Now it's your turn. Comment your city. The one with the most votes is the next city AI shops." },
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
