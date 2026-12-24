# 4 AIs rank college football's most dominant seasons: where each line comes from

Run: `experiments/runs/dominant-1` (40 of 40 answers valid). Method and rules fixed before the run:
`experiments/cfp/README-dominant.md`. Season totals: `experiments/cfp/dominant-26/seasons.csv` (James Howell's archive,
bowls included). `chart` = names hidden, no bowls before 2002; `bowls` = names hidden, bowls in; `names` = names shown.
Try 1 is each AI's official answer; tries 2 and 3 are used only in line 3.

0. `bowls-1` and `chart-1`: no AI has S13 (1995 Nebraska) first. `names-1`: GPT and Gemini have it first.
1. 26 seasons at +391 or better since 1936 (major college teams; the 1944 military base teams are left out, said in the description). NCAA season statistics left out bowls until 2002 (NCAA News, Sep 2 2002).
2. 1995 Nebraska 12-0, 638-174, +38.7 a game. `bowls-1`: Gemini 2nd, GPT 4th. `names-1`: both 1st; GPT: "overwhelming from start to finish."
3. Nebraska first: 0 of 12 in `bowls` (also 0 of 12 in `chart`), 4 of 12 in `names` (GPT tries 1, 2; Gemini tries 1, 3). `who-1`: GPT, Grok and Gemini name S13 as 1995 Nebraska; Claude names no team.
4. `bowls-1`: GPT and Claude have 1944 Army first (9-0, 504-35). `names-1`: GPT 4th; Claude 2nd, "wartime competition is a caveat"; Claude 1st 1956 Oklahoma, 3rd 2013 Florida State.
5. 2013 Florida State 14-0, 723-170, +553, the largest. Gemini: 1st in `bowls-1`, 3rd in `names-1` behind 1995 Nebraska and 1944 Army.
6. 2019 LSU 15-0, 726-328: most scored, most allowed and smallest average margin (+26.5) of the 26. In no hidden top ten (0 of 24). `names-1`: only Gemini, 10th.
7. Grok `bowls-1` and `names-1`: the same ten in the same order, the ten largest average margins. 1989 Houston (9-2, +39.9) 3rd, 2013 Florida State (+39.5) 4th. 2001 Miami (+32.9) not in it.
8. 1987 Oklahoma 11-1, lost the Orange Bowl to Miami 20-14 (Jan 1 1988). `chart-1` (without it): all four in the top ten. `bowls-1`: only Claude, 8th.
9. `names-1` ballots, 10 points for first down to 1 for tenth: Army 35, 1995 Nebraska 33, 2013 Florida State and 1956 Oklahoma 32, 2005 Texas 16. The points were added up after the run.
10. Next: the all-time four-team playoff with 1995 Nebraska, planned for Jan 14.
