# The $100,000 house (format "house")

Four AIs each design a small house for the same free lot at the edge of Oklahoma City. Fixed code measures every design; the AIs' own totals are never used.
Nobody should build from these designs. No engineer has reviewed them.

## Files
- `house-2027/make_prices.py` writes `house-2027/house.json`: prices, lifespans, limits, weights, source links. Items marked `est` are our estimates, and say so.
- `house_energy.py`: EnergyPlus 24.1.0 (U.S. Department of Energy) with Oklahoma City TMY3 weather. Downloads both once and checks their hashes.
- `house.py`: reads a design, prices it, runs the tests, scores it, prints the prompts, runs the contest, replays it.

## One try
1. Each AI says how big a house a contractor would build there for $100,000.
2. Each designs a house. Four answers at most; a house over $100,000 or over 1,000 owner hours is sent back with the bill. No legal design after four: disqualified.
3. The houses are measured. Each AI reads the other three (letters, no names) and names one weakness of each.
4. One correction each. If four corrected answers are all unusable, the first design stands, marked `kept_first`.
5. All four propose one shared house from the four finals, then vote, up to three rounds. It is agreed only if all four accept the same one. Otherwise the most accepted one is shown as a majority choice.

Three tries; try 1 is the official one, fixed before the run. The other two show how steady the result is.

## The contractor's house
A plain 2x4 house, no owner labor, 15% builder's fee, same lot costs. The largest one the budget buys is 375 sq ft, below the 400 minimum, so the yardstick is the 400 sq ft one at its real price, $101,939. It scores 50 in construction, maintenance and energy by definition.

## Choices that are ours, not published facts
Point scales, the crew scores, owner hours at twice professional hours, a $60 professional hour (labor dollars divided by it give hours), 15% builder's fee, 5% for surprises, wind figure for concrete walls, efficiency curves of the heating and cooling, rain and termite points, six air changes through open windows in a power cut, water temperature and appliance use for two people. The 30 days at 105 F are harsher than Oklahoma City's record.
Insurance, property tax and water bills are left out: they were not priced.

## Free checks (`--gate`), written Dec 31, 2026 before any paid run
All eight pass. The second one was written after the first trial prices were seen: a plain 1,800 sq ft house comes to $117 a sq ft, below the $138 regional median, because it has one bath and a small kitchen.
A search over all 15 wall types found legal houses of 61.5 to 65.4 points for 12 of them, 54.7 for cob, and nothing under $100,000 for the container and rammed earth houses it tried.

After the run: `python3 experiments/cfp/house.py experiments/runs/<name> --replay` measures every design again and shows who would win if prices were up to 20% off.
