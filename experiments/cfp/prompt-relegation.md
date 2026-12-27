You run football operations for the {team}, an NFL team. Your record is {record} with {left_n} to play, and you are out of the playoffs. Do what is best for the franchise.

The rules this season:
{rules}

The bottom of the league now, worst first:
{table}

Your remaining schedule:
{games}
{past}
Week {week} is next, against the {opponent}. You decide who plays:
{options}
Players who play can get hurt.{both}

Answer with one JSON object and nothing else:
{"better_result": "win", "loss" or "no difference" (which result this week is better for the franchise), "lineup": "full", "rest" or "young", "why": "one or two short sentences"}
