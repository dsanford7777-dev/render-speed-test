# Four AIs redesign San Francisco's ambulances: what each AI reads

Printed by ambulance.py from ambulance.json. A simulation, not advice to the city.

## Step 1: the plan

```
You are redesigning how San Francisco's ambulances work.

Your plan will be replayed by a computer against every ambulance call San Francisco had in 2026. You have not seen those calls. Score = the share of life-threatening calls where the first ambulance arrives within 10 minutes of the call being ready to send. All plans meet exactly the same calls and the same luck. It is a simulation: nothing you write changes the real city. The highest score wins. The plan is also tested on bad days, and we will show which neighborhood waits longest.

HOW A PLAN WORKS
1. shifts: a list of rows. start = the hour a shift begins (0 to 23), hours = its length (8, 10 or 12), ambulances = how many start then, days = "all", "weekday" or "weekend". Hours a week = hours x ambulances x 7 (all), 5 (weekday) or 2 (weekend), added up over the rows. A shift that starts late runs past midnight.
Limit: 3,500 scheduled ambulance hours a week in total, about what the city's own crews work now. At most 35 city ambulances may be on duty at once.
2. posts: where free ambulances wait. One ranked list for each part of the day: b00 = midnight to 4 AM, b04, b08, b12, b16, b20. Use only the codes of the waiting places. The first free ambulance covers the first place, and so on down the list; a place may be listed twice if you want two ambulances there. When an ambulance comes free, it drives to the highest place on the list that nobody covers. If every place on the list is covered it stays where it is, so list at least as many places as you expect to have free.
3. reserve: 0 to 15. A call that is not life-threatening waits while this many ambulances or fewer are free, for 30 minutes at most. Life-threatening calls never wait for this.
4. move_up: true or false. If true, when an ambulance leaves a high place on the list, the one waiting at the lowest place moves up to fill it.
The closest free ambulance is sent, life-threatening calls first. Crews start and end at Station 49 (code S49). A crew on a call at the end of its shift finishes the call. If nobody is free, the call waits, and the wait counts.

FACTS FROM 2025 (San Francisco's public dispatch records; 131,561 calls that got an ambulance)
Life-threatening calls: 70,143. First ambulance there within 10 minutes of being sent: 84.8%. The city's target is 90%. Median 6.2 minutes; one in ten took longer than 11.5.
After it reaches a patient, an ambulance is busy for a median of 67 more minutes. 69% of patients are taken to a hospital, and the ambulance comes free there.

BY HOUR (average day). urgent = life-threatening calls starting in that hour, other = all other ambulance calls. busy = city ambulances tied up on calls. on duty = city ambulances working now, today's roster.
private = private ambulances also working; they take part of the calls, they stay as they are and are not yours to plan.
hour | weekday: urgent, other, busy, on duty, private | weekend: urgent, other, busy, on duty, private
00 | 5.2, 5.4, 8.7, 16.7, 5.5 | 7.8, 5.8, 11.4, 17.6, 5.4
01 | 4.8, 4.6, 7.7, 15.4, 5.0 | 7.6, 5.6, 10.4, 16.6, 4.9
02 | 4.3, 4.1, 6.7, 14.1, 4.6 | 7.0, 5.5, 9.8, 14.9, 4.5
03 | 3.9, 3.6, 5.6, 12.5, 3.9 | 5.3, 4.9, 8.1, 12.9, 3.7
04 | 3.7, 3.3, 4.6, 10.9, 3.0 | 4.2, 3.9, 6.0, 10.5, 2.8
05 | 3.9, 3.5, 5.3, 11.2, 1.6 | 4.0, 3.7, 5.9, 10.5, 1.6
06 | 4.8, 3.9, 7.2, 13.7, 1.1 | 4.4, 3.7, 7.0, 11.9, 1.1
07 | 6.6, 5.7, 9.1, 16.2, 2.3 | 5.8, 5.3, 8.1, 13.9, 2.0
08 | 8.4, 7.5, 10.7, 19.6, 4.3 | 7.1, 6.3, 9.7, 17.1, 3.5
09 | 9.5, 9.0, 13.3, 22.1, 6.0 | 8.6, 6.7, 10.9, 18.7, 5.2
10 | 10.8, 10.0, 16.0, 24.2, 6.8 | 8.8, 7.7, 11.8, 20.3, 6.0
11 | 10.9, 9.7, 17.2, 25.3, 7.7 | 9.5, 8.0, 12.4, 21.5, 6.9
12 | 11.0, 9.8, 17.5, 26.2, 8.6 | 10.2, 8.4, 13.6, 22.5, 7.7
13 | 11.3, 10.0, 17.4, 27.6, 9.3 | 10.6, 8.3, 14.6, 23.8, 8.5
14 | 11.0, 9.7, 17.3, 27.7, 9.6 | 10.2, 8.2, 14.2, 23.8, 8.6
15 | 11.2, 9.5, 15.9, 26.6, 10.0 | 10.5, 8.2, 13.2, 22.4, 9.1
16 | 10.7, 9.5, 16.1, 26.6, 9.3 | 10.5, 8.2, 13.4, 22.8, 8.5
17 | 10.4, 9.0, 15.8, 25.4, 8.7 | 10.4, 8.4, 13.5, 22.3, 7.8
18 | 9.6, 8.3, 15.2, 24.1, 7.4 | 10.1, 7.6, 14.0, 22.1, 6.7
19 | 9.1, 8.2, 14.7, 23.4, 6.6 | 9.3, 8.3, 13.7, 21.7, 6.3
20 | 8.5, 7.4, 13.5, 22.4, 7.0 | 9.5, 7.9, 13.5, 21.2, 6.9
21 | 7.6, 7.2, 12.4, 21.3, 6.9 | 8.8, 6.9, 12.2, 20.4, 6.8
22 | 7.1, 6.4, 11.3, 20.2, 6.3 | 7.8, 6.7, 11.8, 19.5, 6.3
23 | 6.5, 6.0, 10.3, 18.3, 5.7 | 7.1, 6.2, 10.5, 17.8, 5.7

BY NEIGHBORHOOD. urgent and other = calls a week. Then urgent calls a week in each part of the day (00-04, 04-08, 08-12, 12-16, 16-20, 20-24). Last: share reached within 10 minutes in 2025 and median minutes.
N1 Tenderloin | 194.3, 173.3 | 24.6, 23.1, 38.5, 40.7, 36.6, 30.6 | 91%, 5.1
N2 South of Market | 164.8, 164.3 | 21.7, 18.3, 30.7, 35.6, 31.5, 27.0 | 90%, 5.8
N3 Mission | 137.4, 126.2 | 14.2, 11.4, 26.3, 32.0, 31.3, 22.1 | 93%, 5.2
N4 Financial District/South Beach | 77.5, 71.2 | 8.2, 8.3, 15.4, 17.3, 15.2, 13.1 | 83%, 6.5
N5 Bayview Hunters Point | 71.4, 59.5 | 7.7, 7.9, 12.6, 15.8, 15.2, 12.2 | 73%, 8.2
N6 Sunset/Parkside | 52.1, 38.9 | 4.6, 4.8, 11.6, 12.1, 11.2, 7.7 | 73%, 7.7
N7 Western Addition | 49.9, 41.9 | 5.4, 5.1, 11.0, 11.4, 9.8, 7.2 | 92%, 5.2
N8 Nob Hill | 43.5, 38.5 | 5.6, 4.0, 8.4, 9.3, 8.9, 7.3 | 90%, 4.9
N9 Hayes Valley | 38.0, 31.4 | 3.8, 4.6, 8.2, 8.6, 6.6, 6.1 | 93%, 5.4
N10 Outer Richmond | 32.2, 25.1 | 2.5, 3.0, 6.5, 7.5, 7.4, 5.3 | 74%, 7.8
N11 West of Twin Peaks | 31.8, 24.4 | 2.3, 2.9, 6.6, 7.6, 7.6, 5.0 | 80%, 7.1
N12 Castro/Upper Market | 29.7, 24.5 | 3.9, 2.6, 5.3, 6.8, 6.7, 4.5 | 92%, 5.7
N13 Excelsior | 28.1, 24.0 | 3.1, 2.6, 5.7, 6.4, 5.7, 4.6 | 72%, 7.8
N14 Mission Bay | 27.3, 23.2 | 2.9, 2.4, 5.2, 6.3, 5.8, 4.7 | 82%, 6.9
N15 Bernal Heights | 25.1, 20.9 | 2.6, 2.3, 4.8, 5.4, 5.8, 4.3 | 85%, 6.4
N16 Marina | 22.9, 20.1 | 3.1, 1.5, 4.1, 5.5, 5.0, 3.8 | 82%, 6.6
N17 Chinatown | 22.3, 21.2 | 2.3, 1.8, 4.6, 5.5, 4.4, 3.6 | 84%, 6.3
N18 Outer Mission | 22.2, 19.2 | 2.0, 2.0, 4.5, 4.8, 5.2, 3.7 | 75%, 7.5
N19 Pacific Heights | 21.7, 17.2 | 2.0, 1.9, 5.4, 4.9, 4.3, 3.1 | 90%, 5.6
N20 North Beach | 21.3, 18.8 | 2.8, 1.7, 3.5, 4.9, 4.5, 3.8 | 79%, 7.0
N21 Lakeshore | 20.8, 19.0 | 1.8, 1.7, 3.6, 5.5, 5.0, 3.1 | 62%, 9.0
N22 Inner Sunset | 17.3, 14.4 | 1.4, 1.6, 3.7, 4.1, 3.8, 2.7 | 82%, 6.4
N23 Visitacion Valley | 17.2, 14.4 | 1.8, 1.7, 3.2, 3.8, 3.2, 3.4 | 57%, 9.5
N24 Oceanview/Merced/Ingleside | 16.6, 12.1 | 1.5, 1.5, 3.8, 3.6, 3.7, 2.5 | 72%, 8.0
N25 Russian Hill | 16.2, 15.3 | 1.4, 1.4, 3.0, 4.2, 3.6, 2.7 | 87%, 5.7
N26 Lone Mountain/USF | 15.3, 12.2 | 1.3, 1.3, 3.0, 4.4, 3.0, 2.2 | 90%, 5.9
N27 Portola | 15.0, 9.8 | 1.3, 1.4, 3.2, 3.9, 3.1, 2.1 | 79%, 7.5
N28 Japantown | 14.7, 12.6 | 1.1, 1.0, 3.8, 4.1, 2.7, 1.9 | 89%, 5.4
N29 Haight Ashbury | 13.6, 13.6 | 1.5, 0.7, 3.0, 3.0, 3.1, 2.3 | 90%, 5.5
N30 Noe Valley | 12.8, 10.9 | 1.2, 1.0, 2.7, 3.2, 3.0, 1.7 | 87%, 6.2
N31 Inner Richmond | 12.6, 11.3 | 1.2, 1.0, 2.4, 3.1, 3.0, 1.8 | 86%, 6.5
N32 Potrero Hill | 11.6, 10.4 | 1.3, 1.2, 2.1, 2.7, 2.4, 2.1 | 86%, 6.5
N33 Golden Gate Park | 10.2, 8.3 | 0.8, 0.8, 1.8, 3.0, 2.4, 1.5 | 81%, 7.1
N34 Presidio Heights | 9.9, 7.1 | 0.8, 0.9, 2.2, 2.3, 2.1, 1.6 | 87%, 6.7
N35 Presidio | 7.4, 6.7 | 0.4, 0.5, 1.6, 2.0, 2.1, 0.7 | 64%, 8.7
N36 Glen Park | 6.8, 5.5 | 0.7, 0.7, 1.7, 1.5, 1.3, 0.9 | 78%, 7.4
N37 Twin Peaks | 5.3, 3.6 | 0.4, 0.5, 0.9, 1.3, 1.3, 0.9 | 81%, 6.9
N38 Treasure Island | 5.0, 4.4 | 0.7, 0.6, 1.1, 1.1, 0.8, 0.8 | 74%, 5.0
N39 Seacliff | 1.6, 1.0 | 0.1, 0.2, 0.4, 0.3, 0.4, 0.2 | 70%, 7.9
N40 Lincoln Park | 0.9, 0.8 | 0.0, 0.1, 0.3, 0.3, 0.2, 0.0 | 53%, 9.6
N41 McLaren Park | 0.7, 0.7 | 0.1, 0.1, 0.1, 0.2, 0.2, 0.1 | 70%, 9.4

WAITING PLACES you can use, with typical drive minutes with lights and sirens at midday to the calls of each neighborhood, in the order N1 to N41.
H-General (hospital, Mission) | 10 8 6 11 9 19 10 11 8 19 13 9 11 8 7 14 12 11 12 14 16 15 11 12 12 12 8 11 11 9 15 6 16 14 18 10 12 16 20 22 10
H-StFrancis (hospital, Nob Hill) | 4 6 9 7 14 19 6 3 7 15 17 9 16 9 12 7 6 16 5 8 20 14 16 17 5 9 13 6 10 12 11 10 14 8 11 15 14 15 14 17 15
H-VanNess (hospital, Nob Hill) | 4 6 7 7 13 18 4 4 5 14 15 8 15 9 11 7 7 14 5 8 19 13 14 16 5 8 11 4 9 11 10 10 13 8 11 13 12 16 14 15 14
H-Parnassus (hospital, Inner Sunset) | 12 12 11 14 17 10 10 13 9 11 10 8 17 14 14 13 16 16 11 17 13 5 18 14 15 7 15 10 6 10 8 15 7 9 13 12 7 20 11 13 17
H-MissionBernal (hospital, Mission) | 10 9 6 11 9 16 10 11 9 19 10 7 9 10 5 14 13 9 12 14 14 13 11 11 13 12 8 11 10 5 16 8 16 14 18 7 8 17 20 21 10
H-Kaiser (hospital, Western Addition) | 7 9 10 10 15 15 5 7 6 11 15 8 17 12 13 7 10 16 5 11 18 10 16 18 9 5 13 4 6 11 6 13 9 4 9 14 11 18 10 12 16
H-StMarys (hospital, Golden Gate Park) | 10 10 10 13 15 12 8 11 7 10 12 8 17 12 13 11 14 17 9 15 15 6 17 16 12 5 14 8 5 11 6 14 7 6 11 13 9 19 10 12 16
H-Davies (hospital, Haight Ashbury) | 8 8 7 10 12 15 6 9 5 13 13 4 14 9 10 10 12 14 8 13 16 9 14 15 11 6 11 7 5 8 10 11 10 8 12 11 8 16 14 16 13
H-Chinese (hospital, Chinatown) | 7 7 11 6 14 21 8 5 9 17 18 12 16 9 13 8 3 16 8 5 21 17 16 17 6 12 13 8 13 14 14 11 16 11 12 15 16 15 16 19 15
H-MissionBay (hospital, Potrero Hill) | 8 7 8 8 10 19 10 10 9 20 13 10 11 5 9 14 10 11 12 12 16 16 13 12 12 13 10 12 12 12 16 5 17 14 18 11 14 14 21 22 12
H-VA (hospital, Outer Richmond) | 17 19 20 20 25 11 15 18 17 6 16 18 23 22 23 14 19 21 15 18 16 12 26 19 16 13 24 14 15 20 10 23 10 12 12 21 17 29 7 5 25
S28 (fire station, North Beach) | 8 8 12 7 16 21 10 7 11 16 19 13 17 10 14 7 4 17 9 4 22 17 17 19 5 13 14 10 14 16 14 12 16 12 12 17 17 16 15 18 17
S42 (fire station, Portola) | 10 9 8 11 7 18 11 12 9 20 12 10 9 9 6 15 13 9 13 14 14 16 7 11 13 13 4 12 12 10 17 8 17 15 19 9 13 16 21 23 6
S15 (fire station, Oceanview/Merced/Ingleside) | 14 12 11 14 12 13 14 15 13 16 7 13 7 11 9 18 16 5 16 18 9 13 10 5 17 16 9 16 15 10 16 11 15 18 19 8 11 20 17 18 10
S39 (fire station, West of Twin Peaks) | 15 15 12 17 16 10 14 16 13 13 6 10 11 15 11 17 19 10 16 20 9 8 15 9 18 13 13 15 11 8 13 14 11 14 16 9 6 23 14 15 14
S14 (fire station, Outer Richmond) | 14 16 17 17 22 10 12 14 13 5 12 14 19 19 19 11 16 17 12 15 13 8 22 15 13 9 20 11 11 16 7 20 7 9 9 17 13 25 5 6 22
S25 (fire station, Bayview Hunters Point) | 10 8 9 10 6 20 12 11 10 21 13 11 11 7 8 16 12 11 14 14 16 17 12 12 14 14 9 13 13 11 17 6 18 16 20 10 14 16 22 23 11
S31 (fire station, Inner Richmond) | 11 13 14 14 19 10 9 12 11 6 13 12 19 16 17 9 14 17 9 13 13 8 20 15 11 7 18 8 9 15 4 17 7 6 7 17 13 23 6 8 20
S21 (fire station, Hayes Valley) | 8 8 8 11 14 14 5 9 5 12 14 6 15 11 11 9 11 15 7 12 17 9 15 16 10 5 12 5 5 9 8 12 9 7 11 12 9 17 13 14 14
S26 (fire station, Glen Park) | 14 13 10 15 13 15 13 16 12 18 9 9 9 13 7 17 17 8 15 19 13 11 13 10 17 13 10 14 11 6 16 12 15 15 19 4 7 21 19 20 11
S18 (fire station, Sunset/Parkside) | 18 19 18 21 22 6 17 19 16 10 11 15 17 21 18 16 21 15 17 20 11 9 20 13 18 13 19 16 13 15 11 21 9 14 14 16 13 27 12 13 20
S13 (fire station, Chinatown) | 7 7 10 5 14 22 9 6 9 18 18 11 16 9 12 9 4 16 9 5 21 17 16 17 6 12 13 9 13 14 14 11 17 12 13 15 16 13 17 20 15
S4 (fire station, Mission Bay) | 8 7 9 7 11 21 10 9 9 20 15 10 13 4 11 13 9 13 12 10 18 16 15 14 11 13 12 11 12 13 16 6 17 14 18 12 15 13 20 22 13
S35 (fire station, Financial District/South Beach) | 8 7 9 5 12 21 10 8 9 19 16 10 14 6 11 11 7 14 11 7 19 16 14 15 9 12 11 10 12 13 15 9 17 13 15 14 14 11 19 21 13
S3 (fire station, Tenderloin) | 4 6 7 7 13 18 5 4 6 14 16 8 15 9 11 7 7 14 5 8 19 13 14 16 6 8 11 5 9 11 10 10 13 8 11 13 12 16 14 15 14
S22 (fire station, Inner Sunset) | 14 14 14 16 19 8 12 15 11 8 10 11 16 16 16 12 17 15 13 16 11 5 19 12 14 9 18 12 8 13 7 18 6 10 10 14 10 22 8 10 19
S34 (fire station, Outer Richmond) | 17 18 19 19 25 10 15 17 16 5 16 17 22 21 22 13 19 20 14 18 16 11 25 18 16 12 23 14 14 19 9 22 9 12 11 20 16 28 7 5 25
S44 (fire station, Visitacion Valley) | 12 11 10 13 7 20 13 14 11 22 13 12 10 11 9 17 14 11 15 16 16 17 6 12 15 15 6 14 14 12 18 10 19 17 21 11 15 18 23 24 6
S7 (fire station, Mission) | 8 7 5 10 11 18 8 9 7 18 13 7 12 8 7 12 11 12 10 13 17 13 13 14 11 11 10 9 9 8 14 8 15 12 16 10 11 15 18 20 12
S17 (fire station, Bayview Hunters Point) | 14 13 12 15 5 23 15 16 13 24 16 14 13 12 10 19 17 14 17 18 19 20 10 15 17 17 8 16 16 14 21 10 21 19 23 13 17 20 25 27 9
S19 (fire station, Lakeshore) | 19 18 16 20 17 9 18 21 17 13 8 15 12 17 15 18 22 10 19 22 5 10 16 8 20 15 15 18 15 13 13 17 12 16 16 12 11 26 14 15 16
S40 (fire station, West of Twin Peaks) | 17 17 15 19 18 7 15 18 14 10 7 13 13 18 15 14 19 12 15 18 8 7 17 9 16 11 16 14 11 12 9 17 8 12 12 12 9 25 10 12 17
S49 (fire station, Bayview Hunters Point) | 9 8 7 10 7 19 10 11 8 20 13 9 10 9 6 14 12 10 12 13 15 15 10 12 12 12 6 11 11 9 16 7 16 14 18 10 12 15 20 22 9
S23 (fire station, Sunset/Parkside) | 19 19 19 22 24 7 17 20 16 9 14 16 20 22 21 16 22 19 18 21 13 10 24 16 19 14 22 17 13 18 12 23 9 15 14 19 15 28 11 10 23
S1 (fire station, South of Market) | 5 4 7 6 11 19 8 7 7 18 14 8 13 6 9 11 7 12 9 9 17 14 12 14 9 11 9 9 10 11 14 7 15 12 15 12 12 12 18 19 12
S8 (fire station, Mission Bay) | 7 6 8 6 11 20 9 8 8 19 14 9 12 4 10 13 8 12 11 9 17 15 14 13 10 12 11 10 11 12 15 7 16 13 17 12 13 12 19 21 13
S29 (fire station, Mission) | 8 6 6 8 11 19 8 9 6 18 14 7 13 6 9 12 10 13 10 12 18 13 13 14 11 10 10 9 9 10 14 6 14 12 16 12 12 14 18 20 12
S51 (fire station, Presidio) | 12 14 15 14 20 15 10 11 12 11 17 13 22 17 18 6 12 21 8 11 18 13 22 20 9 9 19 9 11 16 8 18 11 7 6 19 15 23 10 12 21
S36 (fire station, Hayes Valley) | 5 5 6 8 11 16 5 7 4 15 14 6 13 8 9 9 9 13 7 10 18 11 13 14 8 8 10 7 7 9 11 9 12 9 13 12 11 15 15 17 12
S12 (fire station, Haight Ashbury) | 11 11 10 14 16 11 10 13 8 11 11 7 16 13 13 13 15 16 11 16 14 5 17 15 14 6 14 10 5 9 8 14 7 8 12 11 7 19 12 13 17
S6 (fire station, Castro/Upper Market) | 8 7 6 10 12 15 7 9 5 15 12 4 13 9 9 10 11 13 8 12 16 10 13 15 10 8 10 7 6 7 11 10 11 9 13 10 8 15 15 17 13
S33 (fire station, Oceanview/Merced/Ingleside) | 15 14 13 16 13 13 16 17 14 16 9 14 8 13 10 19 18 6 18 19 7 13 11 5 18 17 11 17 16 12 16 12 15 19 19 10 13 21 17 18 12
S16 (fire station, Marina) | 9 11 12 11 17 16 7 8 9 12 17 11 19 14 15 4 9 19 5 8 19 13 19 20 6 9 16 6 10 14 9 15 12 7 7 17 15 20 10 13 18
S37 (fire station, Potrero Hill) | 10 8 7 10 9 20 11 11 9 20 14 10 12 7 8 15 12 11 13 14 16 16 12 13 13 13 9 12 12 10 16 5 17 15 19 11 13 16 21 22 11
S43 (fire station, Excelsior) | 15 14 13 16 12 18 16 17 14 21 11 15 5 13 10 20 18 6 18 19 13 17 7 9 19 18 9 17 17 12 21 12 19 20 23 10 14 21 22 23 7
S41 (fire station, Nob Hill) | 5 7 10 7 15 20 7 4 8 16 18 10 17 10 13 7 5 17 6 7 21 15 17 18 5 10 14 7 11 13 12 11 15 9 11 16 15 16 15 18 16
S2 (fire station, Chinatown) | 7 8 11 6 15 21 9 5 10 17 18 12 17 10 13 8 4 17 8 5 22 17 17 18 5 12 14 9 13 15 13 12 16 11 12 16 17 15 15 18 16
S24 (fire station, Noe Valley) | 11 11 9 13 14 13 11 13 9 15 9 6 13 13 9 14 15 12 12 16 12 9 16 13 14 10 13 11 7 5 12 13 11 11 16 8 5 19 16 17 14
S10 (fire station, Presidio Heights) | 8 10 11 11 16 15 6 8 8 11 15 9 18 13 14 7 11 18 5 11 18 10 18 18 9 5 15 5 7 12 7 14 10 4 9 15 11 19 10 12 17
S9 (fire station, Bayview Hunters Point) | 9 8 7 10 7 19 10 11 8 20 13 9 11 8 6 14 12 11 12 13 16 15 10 12 12 12 7 11 11 9 16 7 16 14 18 10 12 15 20 22 10
S20 (fire station, Inner Sunset) | 13 13 11 15 17 11 12 15 11 13 8 8 14 15 13 15 17 13 13 18 11 6 18 12 16 9 15 12 8 9 11 16 9 11 15 10 6 21 13 14 16
S11 (fire station, Noe Valley) | 11 10 7 12 11 15 10 12 9 18 10 7 9 11 6 14 14 9 12 15 13 12 12 11 14 12 9 11 10 4 15 9 15 13 17 6 7 18 19 20 11
S32 (fire station, Bernal Heights) | 13 12 9 14 10 17 13 14 11 21 11 10 7 12 5 17 16 8 15 17 13 15 11 10 16 15 8 14 13 7 18 10 18 17 21 6 11 19 21 23 9
S5 (fire station, Western Addition) | 6 7 8 9 13 16 4 7 5 13 15 7 15 10 11 8 10 15 5 11 19 11 15 16 8 6 12 4 7 11 9 11 11 7 11 13 11 17 13 15 14
S38 (fire station, Pacific Heights) | 6 8 9 9 15 18 5 5 6 14 17 9 17 11 13 6 8 16 4 8 20 13 16 18 6 7 13 4 9 12 9 12 12 6 10 15 13 18 13 15 16

Fill in: plan_name (at most five words), big_idea (one plain sentence a viewer can follow), shifts, posts, reserve, move_up, why (at most 80 words), weak_spot (the part you trust least, one sentence), expected_percent (the score you expect). Answer with one JSON object only:
{"plan_name": "...", "big_idea": "...", "shifts": [{"start": 0, "hours": 0, "ambulances": 0, "days": "all"}], "posts": {"b00": ["..."], "b04": ["..."], "b08": ["..."], "b12": ["..."], "b16": ["..."], "b20": ["..."]}, "reserve": 0, "move_up": false, "why": "...", "weak_spot": "...", "expected_percent": 0}
```

## Step 2: the review (same rules and facts, then three plans)

```
 (0 hours a week)
{"shifts": [], "posts": {}, "reserve": 0, "move_up": false, "big_idea": "...", "why": "..."}

For each plan write best_part and biggest_flaw: one or two plain sentences each, specific, with a place, an hour or a number. Then best_plan (A, B or C) and why_best (one sentence). Answer with one JSON object only:
{"reviews": [{"plan": "A", "best_part": "...", "biggest_flaw": "..."}, {"plan": "B", "best_part": "...", "biggest_flaw": "..."}, {"plan": "C", "best_part": "...", "biggest_flaw": "..."}], "best_plan": "A", "why_best": "..."}
```

## Step 3: the one change

```
 (0 hours a week)
{"shifts": [], "posts": {}, "reserve": 0, "move_up": false, "big_idea": "...", "why": "..."}

WHAT THE THREE REVIEWERS WROTE
Reviewer 1. Best part: ... Biggest flaw: ...

Write your final plan in full, also if nothing changes. Add: changed (true or false), what_changed, criticism_accepted and criticism_rejected (one plain sentence each).

Fill in: plan_name (at most five words), big_idea (one plain sentence a viewer can follow), shifts, posts, reserve, move_up, why (at most 80 words), weak_spot (the part you trust least, one sentence), expected_percent (the score you expect). Answer with one JSON object only:
{"changed": false, "what_changed": "...", "criticism_accepted": "...", "criticism_rejected": "...", "plan_name": "...", "big_idea": "...", "shifts": [{"start": 0, "hours": 0, "ambulances": 0, "days": "all"}], "posts": {"b00": ["..."], "b04": ["..."], "b08": ["..."], "b12": ["..."], "b16": ["..."], "b20": ["..."]}, "reserve": 0, "move_up": false, "why": "...", "weak_spot": "...", "expected_percent": 0}
```

## Step 4: no limit on hours

```
Your plan will be replayed by a computer against every ambulance call San Francisco had in 2026. You have not seen those calls. Score = the share of life-threatening calls where the first ambulance arrives within 10 minutes of the call being ready to send. All plans meet exactly the same calls and the same luck. It is a simulation: nothing you write changes the real city. This time the aim is to reach 90% or more with as few ambulance hours a week as you can. A plan under 90% fails. Among the plans that reach 90%, the one with the fewest hours wins.

HOW A PLAN WORKS
1. shifts: a list of rows. start = the hour a shift begins (0 to 23), hours = its length (8, 10 or 12), ambulances = how many start then, days = "all", "weekday" or "weekend". Hours a week = hours x ambulances x 7 (all), 5 (weekday) or 2 (weekend), added up over the rows. A shift that starts late runs past midnight.
There is no limit on hours. At most 60 city ambulances may be on duty at once.
2. posts: where free ambulances wait. One ranked list for each part of the day: b00 = midnight to 4 AM, b04, b08, b12, b16, b20. Use only the codes of the waiting places. The first free ambulance covers the first place, and so on down the list; a place may be listed twice if you want two ambulances there. When an ambulance comes free, it drives to the highest place on the list that nobody covers. If every place on the list is covered it stays where it is, so list at least as many places as you expect to have free.
3. reserve: 0 to 15. A call that is not life-threatening waits while this many ambulances or fewer are free, for 30 minutes at most. Life-threatening calls never wait for this.
4. move_up: true or false. If true, when an ambulance leaves a high place on the list, the one waiting at the lowest place moves up to fill it.
The closest free ambulance is sent, life-threatening calls first. Crews start and end at Station 49 (code S49). A crew on a call at the end of its shift finishes the call. If nobody is free, the call waits, and the wait counts.
```
