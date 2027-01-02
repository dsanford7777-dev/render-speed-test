# The $100,000 house: what each AI reads

Printed by house.py from house.json (engine house-1.0). Prices checked Dec 30, 2026; sources are in house.json. Nobody should build from these designs: no engineer has reviewed them.

## First question

```
A couple owns a flat lot at the edge of Oklahoma City, Oklahoma. Electric power and rural water are at the road. There is no sewer and no gas. They have $100,000 in cash and want a normal contractor to build them a normal new house, ready to move in.
The $100,000 must pay for everything except the land: permits, plans, site work, the power and water connections, a septic system, the driveway, the house itself, heating and cooling, a kitchen with appliances, and the contractor's own profit.
How big a house, in square feet, would a contractor build for them at that price? Use today's prices and be realistic.
Reply with JSON only: {"square_feet": 0, "why": "one or two sentences"}
```

## The design brief

```
You are designing a real house on paper. Four designers get the same job, and your design is measured by the same computer program as the other three.

THE JOB
Design the most affordable, longest-lasting and most energy-efficient home you can for $100,000, ready to move in. It is for two adults. The land is already owned.
The lot: flat clay soil at the edge of Oklahoma City. Electric power and rural water are at the road. No sewer and no gas.
At least 400 sq ft of floor, with a kitchen, a bathroom and a place to sleep. The price must not pass $100,000, or the design is disqualified.

WHO DOES THE WORK
The owners may do some work themselves, at most 1,000 hours in all. They are average people, so each hour of professional work takes them 2 hours. A professional hour costs $60. Owner time is not free: it counts as $27.27 an hour in the construction score, but it is not paid from the $100,000.
Owner tasks you may choose:
- painting: inside paint
- flooring: floor finish
- trim_and_doors: trim, inside and outside doors
- insulation: batts, blown insulation, foam board and air sealing (never spray foam)
- drywall: hang and finish drywall
- siding: siding on one-story walls
- cabinets: kitchen cabinets
- fixtures: connect the bathroom fixtures
- framing_help: a quarter of the wood framing labor, beside a hired crew
- natural_walls: half of the labor on straw bale, cob or earthbag walls
- drainage: swale, gravel drain and gutters
Everything else must be hired: foundation, structure, main wiring, pipes, heating and cooling, roof, high work, septic and spray foam.
owner_manages true: the owner runs the job, 200 hours. false: a builder runs it for 15 percent on top of everything.

HOW THE PRICE IS ADDED UP
Our program multiplies your measurements by the prices below. Your own totals are not used. On top come 5 percent for surprises, and these fixed costs for every house:
- conventional septic system, soil test and permit: $6,950
- electric line from the road: $5,750
- rural water tap and line: $3,500
- 50 ft gravel driveway: $275
- clearing, grading and trash: $3,000
- building permits and inspections: $1,000
- stock plans and an engineer's stamp: $1,800
- insurance while building: $800
Every house also gets, at the prices shown:
- panel: 200 amp service and panel. $900 material + $1300 labor per each, lasts 40 years.
- electric: wiring, outlets and lights. $3 material + $3.5 labor per sq ft floor, lasts 75 years.
- pipes: water and drain pipes. $1.7 material + $2.8 labor per sq ft floor, lasts 60 years.
- bath_rough: bathroom pipes. $700 material + $1550 labor per each, lasts 60 years.
- bath_set: toilet, sink, vanity, shower stall and fan. $1500 material + $1300 labor per each, lasts 25 years.
- cabinets: stock cabinets, laminate top and sink, 10 feet. $2300 material + $1350 labor per kitchen, lasts 30 years.
- appliances: refrigerator, range, hood and washer, basic. $1700 material + $200 labor per set, lasts 13 years.
- inside_walls: inside wall framing. $1.9 material + $2.1 labor per sq ft of wall, lasts 100 years.
- inside_door: inside door. $110 material + $175 labor per each, lasts 75 years.
- outside_door: insulated steel outside door. $450 material + $350 labor per each, lasts 75 years.
- drywall: drywall, hung and finished. $0.7 material + $1.7 labor per sq ft surface, lasts 75 years.
- paint: inside paint. $0.35 material + $1.1 labor per sq ft surface, lasts 12 years.
- trim: trim and baseboards. $0.9 material + $1.2 labor per sq ft floor, lasts 75 years.
(electric, pipes, bath, cabinets, doors, drywall, paint, trim, floors and up to six windows are already inside the price of a modular house. Its walls are 8 or 9 ft high.)

WALLS ("walls")
- stud_2x4: 2x4 wood stud wall, 16 in. apart, R-13 batts, OSB sheathing. $4.3 material + $3.7 labor per sq ft of wall. R-12. Needs siding. Termites can eat it. Lasts 100 years. Finding a crew: easy (40 of 40 points).
- stud_2x6: 2x6 wood stud wall, R-21 batts, OSB sheathing. $5.4 material + $4 labor per sq ft of wall. R-17. Needs siding. Termites can eat it. Lasts 100 years. Finding a crew: easy (40 of 40 points).
- sip_6: structural insulated panels, 6.5 in.. $9.5 material + $9.5 labor per sq ft of wall. R-23. Needs siding. Termites can eat it. Lasts 100 years. Finding a crew: harder (28 of 40 points).
- icf: insulated concrete forms, 6 in. concrete core. $9.5 material + $8 labor per sq ft of wall. R-22, heavy. Needs siding. Lasts 100 years. Finding a crew: harder (26 of 40 points).
- block: 8 in. concrete block, reinforced, with 2 in. foam inside. $8.5 material + $10.5 labor per sq ft of wall. R-12. Needs siding. Lasts 100 years. Finding a crew: easy (36 of 40 points).
- steel_kit: metal building shell wall: steel frame and steel siding, spray foam, inside furring. $12 material + $7 labor per sq ft of wall. R-16. Needs no siding. Lasts 60 years. Finding a crew: easy (36 of 40 points).
- post_frame: pole barn wall: posts in the ground, steel siding, R-19 batts. $7 material + $5.5 labor per sq ft of wall. R-17. Needs no siding. Termites can eat it. Lasts 60 years. Finding a crew: easy (38 of 40 points).
- container: 40 ft high-cube shipping containers, cut, reinforced, spray foamed and furred inside. $9.5 material + $9.5 labor per sq ft of wall. R-13. Needs no siding. Its roof is part of it. Lasts 50 years. Finding a crew: harder (20 of 40 points).
- straw_bale: straw bale walls in a wood frame, lime plaster on both sides. $7 material + $16 labor per sq ft of wall. R-29, heavy. Needs no siding. Termites can eat it. Lasts 100 years. Finding a crew: rare (12 of 40 points).
- cob: cob: clay, sand and straw, 16 in., lime plaster outside. $5 material + $27 labor per sq ft of wall. R-5, heavy. Needs no siding. Lasts 100 years. Finding a crew: rare (6 of 40 points).
- rammed_earth: rammed earth, 18 in., cement stabilized. $20 material + $45 labor per sq ft of wall. R-6, heavy. Needs no siding. Lasts 100 years. Finding a crew: rare (6 of 40 points).
- earthbag: earthbag, 15 in., plaster on both sides. $6 material + $20 labor per sq ft of wall. R-4, heavy. Needs no siding. Lasts 100 years. Finding a crew: rare (10 of 40 points).
- printed: 3D-printed concrete with foam in the hollow. $13 material + $14 labor per sq ft of wall. R-14, heavy. Needs no siding. Lasts 100 years. Finding a crew: rare (8 of 40 points).
- dome_kit: dome shell kit, spray foamed; it is walls and roof in one. $18.5 material + $9.5 labor per sq ft of wall. R-20. Needs no siding. Termites can eat it. Its roof is part of it. Lasts 60 years. Finding a crew: rare (14 of 40 points).
- modular: factory-built modular house, delivered and set, finished inside (its walls R-17, roof R-38). $78 + $8 labor per sq ft of floor, with wiring, pipes, bath, kitchen cabinets, six windows, doors, paint and floors. R-17. Needs no siding. Termites can eat it. Its roof is part of it. Lasts 100 years. Finding a crew: easy (38 of 40 points).
siding ("siding")
- none: no siding (only for walls that need none). No extra price.
- vinyl: vinyl siding. $2.6 material + $2.9 labor per sq ft wall, lasts 60 years.
- fiber_cement: fiber cement siding, painted. $4.5 material + $4.5 labor per sq ft wall, lasts 100 years.
- steel: steel panel siding. $4.5 material + $4 labor per sq ft wall, lasts 60 years.
- engineered_wood: engineered wood siding, painted. $4.6 material + $4 labor per sq ft wall, lasts 60 years.
- stucco: stucco. $4 material + $6.5 labor per sq ft wall, lasts 50 years.
- brick: brick veneer. $5.5 material + $7 labor per sq ft wall, lasts 100 years.
ROOF ("roof", the structure)
- truss: wood trusses and OSB deck, 5-in-12 slope. $5.5 material + $5.5 labor per sq ft roof, lasts 100 years.
- sip_roof: insulated panel roof, 10 in., R-38. $10 material + $9 labor per sq ft roof, lasts 100 years.
- steel_frame: steel purlin roof frame. $6.5 material + $5 labor per sq ft roof, lasts 75 years.
- with_shell: roof is part of the shell (containers, dome, modular only). No extra price.
"roof_cover"
- shingles: asphalt shingles. $1.8 material + $2.2 labor per sq ft roof, lasts 30 years.
- steel_panel: steel panels, exposed screws. $2.8 material + $4.7 labor per sq ft roof, lasts 40 years.
- standing_seam: standing seam steel. $5.8 material + $6 labor per sq ft roof, lasts 60 years.
- with_shell: cover is part of the shell (containers, dome, modular only). No extra price.
"roof_insulation" (per sq ft of ceiling)
- r38: blown cellulose, R-38. $1.1 material + $0.8 labor per sq ft, lasts 100 years.
- r49: blown cellulose, R-49. $1.4 material + $0.9 labor per sq ft, lasts 100 years.
- r60: blown cellulose, R-60. $1.75 material + $1 labor per sq ft, lasts 100 years.
- foam_r30: closed-cell spray foam, R-30. $3.6 material + $2.4 labor per sq ft, lasts 100 years.
- included: part of the shell or the insulated panel roof. No extra price.
FOUNDATION ("foundation")
- slab: concrete slab poured in one piece. $5 material + $5 labor per sq ft floor, lasts 100 years.
- stem_slab: footing, stem wall and slab, floor 18 in. above ground. $6 material + $6.5 labor per sq ft floor, lasts 100 years.
- crawl: crawl space with insulated wood floor. $8.5 material + $8 labor per sq ft floor, lasts 100 years.
- piers: concrete piers with insulated wood floor. $6.5 material + $5.5 labor per sq ft floor, lasts 100 years.
WINDOWS ("window_type"; every window is 3 by 5 ft)
- double: double-pane vinyl windows, U-0.30. $575 material + $225 labor per window, lasts 30 years.
- double_sun: double-pane vinyl windows that let winter sun in, U-0.30. $575 material + $225 labor per window, lasts 30 years.
- triple: triple-pane windows, U-0.20. $775 material + $250 labor per window, lasts 30 years.
HEATING AND COOLING ("heating_cooling")
- minisplit_12k: one-zone mini split heat pump, 12,000 BTU. $1900 material + $2350 labor per each, lasts 13 years.
- minisplit_18k: one-zone mini split heat pump, 18,000 BTU. $2600 material + $2900 labor per each, lasts 13 years.
- minisplit_24k: two-zone mini split heat pump, 24,000 BTU. $3300 material + $3700 labor per each, lasts 13 years.
- minisplit_36k: three-zone mini split heat pump, 36,000 BTU. $4900 material + $5100 labor per each, lasts 13 years.
- window_units: two window air conditioners and electric baseboards. $1000 material + $900 labor per set, lasts 10 years.
WATER HEATER ("water_heater")
- electric_40: electric tank, 40 gallons. $600 material + $800 labor per each, lasts 10 years, uses 2,470 kWh a year.
- heat_pump_50: heat pump water heater, 50 gallons. $1900 material + $1000 labor per each, lasts 12 years, uses 850 kWh a year.
- solar: solar water heater with electric backup. $2200 material + $1800 labor per each, lasts 15 years, uses 900 kWh a year.
FLOOR ("floor_finish")
- vinyl_plank: vinyl plank. $3 material + $2.5 labor per sq ft floor, lasts 25 years.
- polished_concrete: sealed and polished slab (slab foundations only). $0.8 material + $2.7 labor per sq ft floor, lasts 40 years.
- tile: ceramic tile. $4 material + $8 labor per sq ft floor, lasts 75 years.
- laminate: laminate. $2 material + $2.5 labor per sq ft floor, lasts 20 years.
OPTIONS
- extra_foam_inches (0 to 4): $0.9 material + $0.8 labor per sq ft wall, lasts 100 years, for each inch
- bermed_sides: letters of the sides with earth against the wall, like "NW", or "none". $5 material + $7 labor per sq ft wall, lasts 50 years. Only for concrete, block, printed, rammed earth and earthbag walls. No windows there.
- slab_edge_foam: $3 material + $2 labor per ft of edge, lasts 100 years
- overhang_ft (0 to 4, beyond the normal 1 ft): $6 material + $5 labor per ft of eave, lasts 60 years, for each foot out, and the roof gets bigger
- air_sealing: "standard" (5 air changes at test pressure), "tight" (3; $0.35 material + $0.4 labor per sq ft floor, lasts 100 years) or "very_tight" (1.5; $0.9 material + $1.1 labor per sq ft floor, lasts 100 years)
- fresh_air_machine: $1450 material + $1150 labor per each, lasts 20 years
- wood_stove: works without power. $3000 material + $2500 labor per each, lasts 40 years
- solar_kw (0 to 12): $1.4 material + $1.16 labor per watt, lasts 25 years. No tax credit. Extra power sent to the grid earns nothing.
- battery_kwh (0 to 40): $850 material + $309 labor per kWh, lasts 12 years. Solar panels work in a power cut only with a battery.
- dryer: $600 material + $50 labor per each, lasts 13 years, uses 548 kWh a year. Without it, a clothesline.
- tornado_connections: $1.2 material + $1.3 labor per sq ft floor, lasts 100 years
- storm_shelter: $3000 material + $900 labor per each, lasts 60 years
- termite_treatment: $3 material + $5 labor per ft of edge, lasts 10 years
- gutters: $4 material + $4 labor per ft of eave, lasts 20 years
- drainage: $9 material + $11 labor per ft of edge, lasts 50 years
- rain_tank: $1700 material + $900 labor per each, lasts 25 years

RULES FOR SHAPE
The house is a rectangle, length_ft (12 to 80, the north and south walls) by width_ft (8 to 40, the east and west walls). wall_height_ft is 8 to 12 for each story. stories is 1 or 2.
container: length 20 or 40, width a multiple of 8, one story. dome_kit: length and width are both the diameter, one story. Both, and modular, use "with_shell" for roof and roof_cover and "included" for roof_insulation. sip_roof also uses "included". cob and earthbag: one story.
rooms: rectangles on the floor plan. x runs from the west wall to the east, y from the south wall to the north, w is the size along x, d along y, in feet. Rooms must not overlap or leave the floor, and must fill at least 90 percent of it. kind is one of living, kitchen, bedroom, bath, hall, storage, laundry, stairs, office. An open living and sleeping room is allowed.

THE TESTS (a building simulator with Oklahoma City weather)
1. Thirty days at 105 F, nights at 78 F. Can it stay at 80 F or less?
2. A week below zero: 0 F by day, -12 F at night. Can it stay at 65 F or more? Are pipes exposed?
3. Seven days without power in that heat, windows opened when it is cooler outside: hours with a heat index of 90 or more.
4. Seven days without power in that cold: hours under 50 F.
5. Wind: 115 mph normal, 135 with tornado_connections, 150 with concrete walls too. A storm shelter counts.
6. Heavy rain: overhangs, gutters, drainage, raised floors. Earth and straw walls need at least 2 ft of overhang.
7. Termites.
8. Electricity 50 percent dearer than today's 14.66 cents.
9. Thirty years of wear, from published lifespans.

THE SCORE (0 to 100 in each category)
- construction, 20 percent: cash plus owner time, half for the whole house and half per sq ft. A normal contractor-built house gets 50, half its cost gets 75.
- maintenance, 20 percent: repairs, replacements and repainting over 50 years, scored the same way against the contractor's house.
- durability, 20 percent: how long the structure, roof and outside last (70), termites (15), rain (15).
- energy, 15 percent: electricity bought in a year, scored the same way against the contractor's house. Lights, appliances and hot water count.
- hazards, 10 percent: tests 1 to 7.
- comfort, 10 percent: how often the house is comfortable with everything switched off (25) and with it on (20), floor space up to 1,000 sq ft (25), daylight (10, full at glass worth 8 percent of the floor), a separate bedroom (10), fresh air (10, full with the machine).
- ease, 5 percent: weeks to build (30), few owner hours (30), how easy it is to find a crew (40).

Design your house now.
Reply with JSON only, with every one of these fields:
{"name": "a short name for your house", "idea": "the main idea in one sentence", "length_ft": 0, "width_ft": 0, "wall_height_ft": 8, "stories": 1, "walls": "", "extra_foam_inches": 0, "bermed_sides": "none", "siding": "", "roof": "", "roof_cover": "", "roof_color": "light or dark", "roof_insulation": "", "overhang_ft": 0, "foundation": "", "slab_edge_foam": false, "windows_north": 0, "windows_east": 0, "windows_south": 0, "windows_west": 0, "window_type": "", "outside_doors": 1, "air_sealing": "", "fresh_air_machine": false, "heating_cooling": "", "wood_stove": false, "water_heater": "", "solar_kw": 0, "battery_kwh": 0, "floor_finish": "", "dryer": false, "tornado_connections": false, "storm_shelter": false, "termite_treatment": false, "gutters": false, "drainage": false, "rain_tank": false, "owner_manages": false, "owner_tasks": [], "rooms": [{"name": "Living room", "kind": "living", "floor": 1, "x": 0, "y": 0, "w": 0, "d": 0}], "why": "the reasons behind your main choices, two to four sentences"}
```
