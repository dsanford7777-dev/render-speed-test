# ambulance: shots (written by scripts/plancheck.mjs; do not edit by hand)

| # | shot | frames | time | camera | words |
|---|---|---|---|---|---|
| 1 | goal | 0-86 | 0:00.0-0:02.9 | moves | San Francisco wants an ambulance at life-threatening calls |
| 2 | goalB | 87-178 | 0:02.9-0:06.0 | moves | within 10 minutes, 9 times out of 10. |
| 3 | goalC | 179-275 | 0:06.0-0:09.2 | moves | It hasn't hit that goal in more than 3 years. |
| 4 | job | 276-362 | 0:09.2-0:12.1 | moves | So we gave the job to 4 AI models, |
| 5 | jobB | 363-476 | 0:12.1-0:15.9 | moves | and tested their plans on a year of real 911 calls. |
| 6 | jobC | 477-579 | 0:15.9-0:19.3 | moves | Gemini beat the city's setup 3 times out of 3. |
| 7 | jobD | 580-713 | 0:19.3-0:23.8 | moves | GPT, in one try, cut 1,000 hours of ambulances a week, |
| 8 | jobE | 714-788 | 0:23.8-0:26.3 | moves | and didn't seem to notice. |
| 9 | sim | 789-837 | 0:26.3-0:27.9 | moves | First, the honest part. |
| 10 | simB | 838-886 | 0:27.9-0:29.6 | moves | This is a simulation. |
| 11 | simC | 887-932 | 0:29.6-0:31.1 | moves | Nobody's ambulance moved. |
| 12 | simD | 933-1000 | 0:31.1-0:33.4 | moves | We can't tell you what would happen in the real city, |
| 13 | simE | 1001-1096 | 0:33.4-0:36.6 | moves | and we're not telling San Francisco to do any of this. |
| 14 | real | 1097-1232 | 0:36.6-0:41.1 | moves | But the calls are real. San Francisco publishes every one. |
| 15 | realB | 1233-1400 | 0:41.1-0:46.7 | moves | When it came in, which corner it was near, when the ambulance got there, and when it was free again. |
| 16 | copy | 1401-1461 | 0:46.7-0:48.7 | moves | We built a copy of the city's streets, |
| 17 | copyB | 1462-1524 | 0:48.7-0:50.8 | moves | with its fire stations and hospitals, |
| 18 | copyC | 1525-1572 | 0:50.8-0:52.4 | moves | and drove ambulances through it. |
| 19 | copyD | 1573-1657 | 0:52.4-0:55.3 | moves | Then we checked it against real life. |
| 20 | chk | 1658-1775 | 0:55.3-0:59.2 | moves | In the second half of 2025, by our count of the city's records, |
| 21 | chkB | 1776-1986 | 0:59.2-1:06.2 | moves | 84.7% of life-threatening calls were reached in 10 minutes. Our copy said 84.2%. |
| 22 | chkC | 1987-2033 | 1:06.2-1:07.8 | moves | Close enough to start. |
| 23 | got | 2034-2156 | 1:07.8-1:11.9 | moves | Here's what each AI got. The facts from 2025. |
| 24 | gotB | 2157-2251 | 1:11.9-1:15.1 | moves | How many calls each neighborhood has, and at what hour. |
| 25 | gotC | 2252-2300 | 1:15.1-1:16.7 | moves | How long the drives take. |
| 26 | gotD | 2301-2358 | 1:16.7-1:18.6 | moves | Where the city is slow. |
| 27 | qs | 2359-2442 | 1:18.6-1:21.4 | moves | And it had to answer 4 questions. |
| 28 | qsA | 2443-2491 | 1:21.4-1:23.1 | moves | When do the crews work? |
| 29 | qsB | 2492-2555 | 1:23.1-1:25.2 | moves | Where do free ambulances wait? |
| 30 | qsC | 2556-2640 | 1:25.2-1:28.0 | moves | How many do you hold back for the worst calls? |
| 31 | qsD | 2641-2756 | 1:28.0-1:31.9 | moves | And when one leaves, does another move up to take its place? |
| 32 | lim | 2757-2858 | 1:31.9-1:35.3 | moves | 2 limits. 3,500 ambulance hours a week, |
| 33 | limB | 2859-2934 | 1:35.3-1:37.8 | moves | about what the city's own crews work now. |
| 34 | limC | 2935-3031 | 1:37.8-1:41.1 | moves | And never more than 35 on duty at once. |
| 35 | limD | 3032-3128 | 1:41.1-1:44.3 | moves | So nobody wins by just buying more ambulances. |
| 36 | tst | 3129-3295 | 1:44.3-1:49.9 | moves | Then the test. Every ambulance call of 2026, up to December 29th. |
| 37 | tstB | 3296-3373 | 1:49.9-1:52.5 | moves | About 135,000 of them. |
| 38 | tstC | 3374-3479 | 1:52.5-1:56.0 | moves | The AI models never saw a single one. |
| 39 | sc | 3480-3525 | 1:56.0-1:57.5 | moves | One score. How often |
| 40 | scB | 3526-3654 | 1:57.5-2:01.8 | moves | does the first ambulance reach a life-threatening call within 10 minutes? |
| 41 | scC | 3655-3773 | 2:01.8-2:05.8 | moves | Each AI got 3 tries, because one good answer can be luck. |
| 42 | beat | 3774-3844 | 2:05.8-2:08.2 | moves | The number to beat is 84%. |
| 43 | beatB | 3845-3957 | 2:08.2-2:11.9 | moves | That's today's setup, run through the same simulation. |
| 44 | beatC | 3958-4109 | 2:11.9-2:17.0 | moves | In real life, by our count, the city did a little better. 85.4%. |
| 45 | tl | 4110-4217 | 2:17.0-2:20.6 | moves | Let's start with the busiest place on the map. The Tenderloin. |
| 46 | tlB | 4218-4308 | 2:20.6-2:23.6 | moves | It has almost 200 life-threatening calls a week, |
| 47 | tlC | 4309-4370 | 2:23.6-2:25.7 | moves | more than any other neighborhood. |
| 48 | cl | 4371-4457 | 2:25.7-2:28.6 | moves | Claude looked at that and put its ambulances right there. |
| 49 | clB | 4458-4536 | 2:28.6-2:31.2 | moves | The Tenderloin, South of Market, the Mission. |
| 50 | clC | 4537-4583 | 2:31.2-2:32.8 | moves | Go where the calls are. |
| 51 | dt | 4584-4641 | 2:32.8-2:34.7 | moves | And downtown, it worked. |
| 52 | dtB | 4642-4886 | 2:34.7-2:42.9 | moves | In our replay, today's setup reaches 88% of the Tenderloin's worst calls in time. Claude's plans reached 96%. |
| 53 | ls | 4887-4948 | 2:42.9-2:45.0 | moves | Now go to the other end of the city. |
| 54 | lsB | 4949-5008 | 2:45.0-2:47.0 | moves | Lakeshore, in the southwest corner. |
| 55 | lsC | 5009-5113 | 2:47.0-2:50.5 | moves | Today's setup gets there in time for about 2 calls out of 3. |
| 56 | lc | 5114-5198 | 2:50.5-2:53.3 | moves | Under Claude's plans, it was 1 out of 3. |
| 57 | lcB | 5199-5306 | 2:53.3-2:56.9 | moves | In one try, only a quarter. In this simulation, |
| 58 | lcC | 5307-5366 | 2:56.9-2:58.9 | moves | if your heart stops in Lakeshore, |
| 59 | lcD | 5367-5457 | 2:58.9-3:01.9 | moves | the ambulance probably doesn't make it in 10 minutes. |
| 60 | wn | 5458-5525 | 3:01.9-3:04.2 | moves | The other AI models warned it. |
| 61 | wnB | 5526-5676 | 3:04.2-3:09.2 | moves | Each one read the other 3 plans, with the names removed, and wrote down the biggest flaw. |
| 62 | wnC | 5677-5740 | 3:09.2-3:11.4 | moves | On the first try, 2 of them told Claude |
| 63 | wnD | 5741-5803 | 3:11.4-3:13.5 | moves | it had left out the far corners. |
| 64 | ag | 5804-5845 | 3:13.5-3:14.9 | moves | Claude agreed. It added |
| 65 | agB | 5846-5920 | 3:14.9-3:17.4 | moves | Lakeshore. Down at the bottom of the list. |
| 66 | agC | 5921-6063 | 3:17.4-3:22.1 | moves | And an ambulance only goes to the bottom of the list when everything above it is covered. |
| 67 | agD | 6064-6153 | 3:22.1-3:25.1 | moves | Lakeshore went from 31% to 34%. |
| 68 | av | 6154-6277 | 3:25.1-3:29.3 | moves | Its average came out at 84.1%. Basically a tie with today. |
| 69 | avB | 6278-6365 | 3:29.3-3:32.2 | moves | Faster in the middle, slower at the edges. |
| 70 | gk | 6366-6412 | 3:32.2-3:33.8 | moves | Grok went the other way. |
| 71 | gkB | 6413-6515 | 3:33.8-3:37.2 | moves | It named one plan "Outer posts, peak crews." |
| 72 | gkC | 6516-6610 | 3:37.2-3:40.4 | moves | The first 3 spots are still in the busy middle of the city. |
| 73 | gkD | 6611-6752 | 3:40.4-3:45.1 | moves | But right after that, it sends ambulances to Bayview, the Sunset and the Richmond. |
| 74 | g2 | 6753-6929 | 3:45.1-3:51.0 | moves | In its first 2 tries, Grok beat the city's setup. 87.5% and 86.3%. |
| 75 | g2B | 6930-7019 | 3:51.0-3:54.0 | moves | Lakeshore did about as well as today, or better. |
| 76 | g3 | 7020-7067 | 3:54.0-3:55.6 | moves | Then came try 3. |
| 77 | g3B | 7068-7220 | 3:55.6-4:00.7 | moves | Grok gave its ambulances only 5 places to wait, for up to 25 crews. |
| 78 | g3C | 7221-7292 | 4:00.7-4:03.1 | moves | And it left more than 600 hours a week on |
| 79 | g3D | 7293-7366 | 4:03.1-4:05.6 | moves | the table. The reviewers caught both. |
| 80 | g4 | 7367-7468 | 4:05.6-4:09.0 | moves | Grok fixed one. It went from 5 places to 10. |
| 81 | g4B | 7469-7586 | 4:09.0-4:12.9 | moves | The unused hours? It said that criticism was "incorrect." |
| 82 | g4C | 7587-7652 | 4:12.9-4:15.1 | moves | Its score was 76%. |
| 83 | sub | 7653-7757 | 4:15.1-4:18.6 | moves | Real quick. If you're enjoying this, a subscribe really helps. |
| 84 | subB | 7758-7871 | 4:18.6-4:22.4 | moves | We're going to do this with more cities, and you get to pick one at the end. |
| 85 | gp | 7872-7972 | 4:22.4-4:25.8 | moves | Now, GPT. As a reviewer, it was strict. |
| 86 | gpB | 7973-8119 | 4:25.8-4:30.7 | moves | On the first try, it told Claude that 43 of its ambulances were on duty at once. |
| 87 | gpC | 8120-8166 | 4:30.7-4:32.2 | moves | The limit is 35. |
| 88 | gpD | 8167-8247 | 4:32.2-4:34.9 | moves | It told Grok it was 600 hours over. |
| 89 | gpE | 8248-8325 | 4:34.9-4:37.5 | moves | It told Gemini it had too many on duty too. |
| 90 | ck | 8326-8472 | 4:37.5-4:42.4 | moves | All 3 went back and checked. And all 3 wrote the same answer. No. |
| 91 | ckC | 8473-8534 | 4:42.4-4:44.5 | moves | We counted too, and they were right. |
| 92 | ckD | 8535-8633 | 4:44.5-4:47.8 | moves | GPT got the math wrong 3 times out of 3. |
| 93 | f1 | 8634-8725 | 4:47.8-4:50.9 | moves | Then it was GPT's turn to fix its own plan. |
| 94 | f1B | 8726-8861 | 4:50.9-4:55.4 | moves | The first version was good. 3,480 hours, spread around the city. |
| 95 | f1C | 8862-8960 | 4:55.4-4:58.7 | moves | It scored 84.9%, a little better than today. |
| 96 | wk | 8961-9094 | 4:58.7-5:03.2 | moves | But 2 of its reviewers said the same thing. Your weekends are too thin. |
| 97 | wkB | 9095-9240 | 5:03.2-5:08.0 | moves | You have 15 ambulances on a Saturday afternoon, and that's not enough. |
| 98 | rw | 9241-9287 | 5:08.0-5:09.6 | moves | GPT listened. Its |
| 99 | rwB | 9288-9407 | 5:09.6-5:13.6 | moves | first rewrite went over the limit, so our program sent it back. |
| 100 | rwC | 9408-9500 | 5:13.6-5:16.7 | moves | Then it wrote that it had cut its all-day crews a little, |
| 101 | rwD | 9501-9658 | 5:16.7-5:22.0 | moves | and added 14 on weekdays, 10 on weekday evenings, and 13 on weekends. |
| 102 | rwE | 9659-9715 | 5:22.0-5:23.9 | moves | That it had raised its reserve. |
| 103 | rwF | 9716-9850 | 5:23.9-5:28.4 | moves | And that the new plan was 3,464 hours a week. |
| 104 | no | 9851-9904 | 5:28.4-5:30.2 | moves | It wasn't. We added it up. |
| 105 | noB | 9905-10089 | 5:30.2-5:36.3 | moves | 2,456. More than 1,000 hours, gone. |
| 106 | noC | 10090-10172 | 5:36.3-5:39.1 | moves | That's like taking 6 ambulances off the street, |
| 107 | noD | 10173-10235 | 5:39.1-5:41.2 | moves | day and night, all year. |
| 108 | ex | 10236-10325 | 5:41.2-5:44.2 | moves | GPT expected to score 86.5%. |
| 109 | exB | 10326-10400 | 5:44.2-5:46.7 | moves | It scored 62.9%. |
| 110 | exC | 10401-10486 | 5:46.7-5:49.6 | moves | The median wait for a life-threatening call was |
| 111 | exD | 10487-10579 | 5:49.6-5:52.7 | moves | 2 minutes longer than with its first version. |
| 112 | sy | 10580-10670 | 5:52.7-5:55.7 | moves | And that's the scary part. Not the bad math. |
| 113 | syB | 10671-10721 | 5:55.7-5:57.4 | moves | Everybody makes a mistake. |
| 114 | syC | 10722-10811 | 5:57.4-6:00.4 | moves | It's that the explanation sounded great. |
| 115 | syD | 10812-10905 | 6:00.4-6:03.5 | moves | If you only read the summary, you might have approved it. |
| 116 | ot | 10906-11024 | 6:03.5-6:07.5 | moves | GPT's other tries were better. 81% and 78%. |
| 117 | otB | 11025-11137 | 6:07.5-6:11.3 | moves | But it finished last, with an average of 74%. |
| 118 | ge | 11138-11197 | 6:11.3-6:13.3 | moves | Which leaves Gemini. Its map |
| 119 | geB | 11198-11335 | 6:13.3-6:17.9 | moves | looks a lot like Grok's. The busy middle first, then the slow corners. |
| 120 | geC | 11336-11411 | 6:17.9-6:20.4 | moves | But it did that in all 3 tries, |
| 121 | geD | 11412-11505 | 6:20.4-6:23.5 | moves | and it used almost every hour it was given. |
| 122 | hb | 11506-11609 | 6:23.5-6:27.0 | moves | It held 4 ambulances back for life-threatening calls. |
| 123 | hbB | 11610-11722 | 6:27.0-6:30.8 | moves | And when one left an important spot, another moved up to fill it. |
| 124 | wn3 | 11723-11905 | 6:30.8-6:36.9 | moves | 3 tries. 88.6%. 87.6%. 87.4%. |
| 125 | wn3B | 11906-12018 | 6:36.9-6:40.6 | moves | It beat today's setup every time, and it's the only one that did. |
| 126 | pc | 12019-12111 | 6:40.6-6:43.7 | moves | The Tenderloin went up to 95%. |
| 127 | pcB | 12112-12193 | 6:43.7-6:46.5 | moves | Lakeshore went up too, by about 3 points. |
| 128 | pcC | 12194-12317 | 6:46.5-6:50.6 | moves | But it's not free. The Inner Sunset lost more than 9 points, |
| 129 | pcD | 12318-12381 | 6:50.6-6:52.7 | moves | and the Outer Richmond lost 7. |
| 130 | rh | 12382-12445 | 6:52.7-6:54.9 | moves | So did the reviews help? |
| 131 | rhB | 12446-12577 | 6:54.9-6:59.3 | moves | 9 plans out of 12 got better. Most of them by less than 3 points. |
| 132 | rhC | 12578-12676 | 6:59.3-7:02.6 | moves | And one of them got 22 points worse. |
| 133 | rhD | 12677-12770 | 7:02.6-7:05.7 | moves | Good advice still needs somebody who can add. |
| 134 | bd | 12771-12868 | 7:05.7-7:09.0 | moves | Next, we made things worse on purpose. |
| 135 | bdB | 12869-12950 | 7:09.0-7:11.7 | moves | A city is easy to run on a normal day. |
| 136 | ho | 12951-13076 | 7:11.7-7:15.9 | moves | What if every hospital takes 20 minutes longer to take a patient? |
| 137 | hoB | 13077-13165 | 7:15.9-7:18.9 | moves | Crews are stuck in the hallway instead of on the street. |
| 138 | hoC | 13166-13329 | 7:18.9-7:24.3 | moves | Today's setup drops to 79%. Gemini's plans drop to 83%. |
| 139 | ms | 13330-13430 | 7:24.3-7:27.7 | moves | What if 15% of the crews don't show up? |
| 140 | msB | 13431-13591 | 7:27.7-7:33.1 | moves | Today, 78%. Gemini, 82%. GPT, 64%. |
| 141 | fr | 13592-13642 | 7:33.1-7:34.8 | moves | And the worst one. |
| 142 | frB | 13643-13712 | 7:34.8-7:37.1 | moves | It's 7 o'clock on a Friday night. |
| 143 | frC | 13713-13791 | 7:37.1-7:39.7 | moves | 20 people are badly hurt at Market and Powell, |
| 144 | frD | 13792-13907 | 7:39.7-7:43.6 | moves | all within 10 minutes, while the rest of the city keeps calling. |
| 145 | fq | 13908-13994 | 7:43.6-7:46.5 | moves | We ran that on every Friday of the year. |
| 146 | fqB | 13995-14041 | 7:46.5-7:48.1 | moves | For the next 4 hours, |
| 147 | fqC | 14042-14230 | 7:48.1-7:54.4 | moves | today's setup reached fewer than half of the worst calls in time. Gemini reached 57%. |
| 148 | fqD | 14231-14287 | 7:54.4-7:56.3 | moves | Nobody was good at it. |
| 149 | go | 14288-14372 | 7:56.3-7:59.1 | moves | But look at the goal again. 90%. |
| 150 | goB | 14373-14463 | 7:59.1-8:02.1 | moves | With today's hours, none of the 4 got there. |
| 151 | goC | 14464-14531 | 8:02.1-8:04.4 | moves | Not once in 12 plans. |
| 152 | nl | 14532-14674 | 8:04.4-8:09.2 | moves | So we took the hours limit away. Use as many ambulances as you want. |
| 153 | nlB | 14675-14780 | 8:09.2-8:12.7 | moves | Just reach 90%, with as few hours as you can. |
| 154 | mo | 14781-14883 | 8:12.7-8:16.1 | moves | You'd think they'd all ask for more. They didn't. |
| 155 | moB | 14884-15031 | 8:16.1-8:21.1 | moves | GPT's shifts never added up to more than the old limit. |
| 156 | moC | 15032-15202 | 8:21.1-8:26.8 | moves | And Claude, in one try, asked for 1,744 hours. Half of what the city uses today. |
| 157 | ln | 15203-15292 | 8:26.8-8:29.8 | moves | It called that plan "Peak-weighted lean fleet." |
| 158 | lnB | 15293-15350 | 8:29.8-8:31.7 | moves | It expected to reach 90%. |
| 159 | lnC | 15351-15454 | 8:31.7-8:35.2 | moves | The ambulances were busy 99% of the time, |
| 160 | lnD | 15455-15508 | 8:35.2-8:37.0 | moves | and it reached 35%. |
| 161 | ad | 15509-15587 | 8:37.0-8:39.6 | moves | Claude did admit one thing, in writing. |
| 162 | adB | 15588-15715 | 8:39.6-8:43.9 | moves | "I did not simulate this." It said its fleet sizes were guesses. |
| 163 | p3 | 15716-15858 | 8:43.9-8:48.6 | moves | 3 plans really made it past 90%. 2 from Gemini, one from Grok. |
| 164 | p3B | 15859-15982 | 8:48.6-8:52.8 | moves | The cheapest was Gemini's. 3,940 hours. |
| 165 | p3C | 15983-16132 | 8:52.8-8:57.8 | moves | That's between 2 and 3 more ambulances, day and night, on top of the limit. |
| 166 | dw | 16133-16253 | 8:57.8-9:01.8 | moves | So that's the answer? A few more ambulances, and Gemini's list? |
| 167 | dwB | 16254-16300 | 9:01.8-9:03.4 | moves | Not so fast. |
| 168 | dwC | 16301-16393 | 9:03.4-9:06.5 | moves | We had one more plan in the drawer. Ours. |
| 169 | ru | 16394-16474 | 9:06.5-9:09.2 | moves | No AI at all. Just a simple rule. |
| 170 | ruB | 16475-16520 | 9:09.2-9:10.7 | moves | Take the old calls. Put |
| 171 | ruC | 16521-16585 | 9:10.7-9:12.9 | moves | the first ambulance where it covers the most of them. |
| 172 | ruD | 16586-16672 | 9:12.9-9:15.8 | moves | Then the next one, where it covers most of what's left. |
| 173 | ruE | 16673-16727 | 9:15.8-9:17.6 | moves | And keep going down the list. |
| 174 | ks | 16728-16927 | 9:17.6-9:24.3 | moves | We kept the city's own shifts, the ones the crews really worked in 2026, as close as we can tell from the records. |
| 175 | ksB | 16928-17019 | 9:24.3-9:27.3 | moves | Same hours as today. No extra ambulances. |
| 176 | ksC | 17020-17069 | 9:27.3-9:29.0 | moves | 90.6%. |
| 177 | bt | 17070-17155 | 9:29.0-9:31.9 | moves | Better than all 12 AI plans. |
| 178 | btB | 17156-17284 | 9:31.9-9:36.2 | moves | In our simulation, today's ambulance hours were enough to reach the goal. |
| 179 | wr | 17285-17336 | 9:36.2-9:37.9 | moves | Now, a big warning. |
| 180 | wrB | 17337-17458 | 9:37.9-9:42.0 | moves | The simulation assumes every crew drives to its spot, every time. |
| 181 | wrC | 17459-17596 | 9:42.0-9:46.6 | moves | Real crews get tired. They need fuel, and food, and a bathroom. |
| 182 | wrD | 17597-17805 | 9:46.6-9:53.5 | moves | If half of the free crews don't go, our list drops to 87.7%, and Gemini's to 85.8%. |
| 183 | gs | 17806-17966 | 9:53.5-9:58.9 | moves | And we couldn't find a public list of where the city's ambulances wait today, or a full shift plan. |
| 184 | gsB | 17967-18027 | 9:58.9-10:00.9 | moves | We worked out the shifts from the records. |
| 185 | gsC | 18028-18098 | 10:00.9-10:03.3 | moves | For the waiting places, we had to guess. |
| 186 | gsD | 18099-18257 | 10:03.3-10:08.6 | moves | In our copy of today, a free crew stays put or drives to a random fire station. |
| 187 | gsE | 18258-18336 | 10:08.6-10:11.2 | moves | So treat the gap as a clue, not a promise. |
| 188 | cu | 18337-18425 | 10:11.2-10:14.2 | moves | There's a clue about the AI models, too. |
| 189 | cuB | 18426-18530 | 10:14.2-10:17.7 | moves | We took their waiting lists, and put them on the city's own shifts. |
| 190 | cuC | 18531-18708 | 10:17.7-10:23.6 | moves | All 12 did better than today. Gemini's got to about 89.5% or more, every time. |
| 191 | sd | 18709-18791 | 10:23.6-10:26.4 | moves | So the AI models were pretty good at the map. |
| 192 | sdB | 18792-18848 | 10:26.4-10:28.3 | moves | The schedule was the weaker part. |
| 193 | sdC | 18849-19004 | 10:28.3-10:33.5 | moves | In our simulation, the shifts the city really worked beat the ones all 4 of them wrote. |
| 194 | sdD | 19005-19127 | 10:33.5-10:37.6 | moves | To be fair, the AI models had to plan one fixed week in advance. |
| 195 | nr | 19128-19211 | 10:37.6-10:40.4 | moves | This was one city, and 3 tries each. |
| 196 | nrB | 19212-19275 | 10:40.4-10:42.5 | moves | It's not a ranking of AI models. |
| 197 | nrC | 19276-19420 | 10:42.5-10:47.4 | moves | But if you're going to let one plan your ambulances, check its math first. |
| 198 | nx | 19421-19524 | 10:47.4-10:50.8 | moves | So where do we go next? Comment your city and state. |
| 199 | nxB | 19525-19600 | 10:50.8-10:53.4 | moves | The most requested city with public 911 records |
| 200 | nxC | 19601-19664 | 10:53.4-10:55.5 | moves | gets the next test. |
