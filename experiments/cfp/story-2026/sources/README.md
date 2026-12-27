# Sources of the story-of-2026 fact sheet

Every file here is an excerpt of a page downloaded on 2026-12-20 (about 14:02 to 14:07 UTC; first downloaded
2026-12-10, about 13:05 to 13:21 UTC) by the repo's fetch-files workflow on a GitHub runner. `check_story.py` looks every passage of `stories.json` up in these files.

How the excerpts were made (`story_sources.py`, from `sources.json`): Wikipedia pages were downloaded as raw wikitext; the
excerpt keeps the infobox, the lead section and any section named below, with footnotes, comments, files and link
markup taken out and the text of unit conversions kept. Other pages are HTML with the tags stripped; of news articles
only the lines the sheet uses are kept, so that no article is copied whole. Nothing was reworded.

The full downloads are not on `main`. They are in the history of the branch `claude/project-thread-lxqvn0`, under
`public/story2026/raw/` (10 December: commit 6e63b6c; 20 December: commit 6509e249).

No longer used since 20 December (their stories dropped to one list) but kept: the Liushenyu coal mine and
hantavirus ship excerpts.

Did not download: searchengineland.com, substack.com, parade.com (no file came back); usnews.com and yahoo.com made the
workflow hang (its curl has no time limit), so leave them out of a fetch list.

| file | downloaded from | what is kept |
| --- | --- | --- |
| afp-ten-events-that-defined-2026.txt | https://www.brecorder.com/news/40450854/ten-events-that-defined-2026 | the AFP list (headings and their lines) |
| cnn-2026-in-review.txt | https://www.cnn.com/us/2026-in-review | the lines the sheet uses |
| google-year-in-search-2026-us.txt | https://trends.withgoogle.com/year-in-search/2026/us/ | the lists |
| onclusive-top-news-stories-2026.txt | https://onclusive.com/resources/blog/top-news-stories-2026/ | the lines the sheet uses |
| time-person-of-the-year-2026.txt | https://time.com/article/2026/12/10/person-of-the-year-2026-dario-amodei-choice/ | the lines the sheet uses |
| today-time-person-of-the-year-2026.txt | https://www.today.com/news/time-person-of-the-year-2026-dario-amodei-anthropic-rcna613717 | the lines the sheet uses |
| wikipedia-2025-2026-iranian-protests.txt | https://en.wikipedia.org/w/index.php?title=2025%E2%80%932026_Iranian_protests&action=raw | infobox, lead |
| wikipedia-2026-colombia-earthquake.txt | https://en.wikipedia.org/w/index.php?title=2026_Colombia_earthquake&action=raw | infobox, lead |
| wikipedia-2026-cyberattacks-by-rogue-openai-agents.txt | https://en.wikipedia.org/w/index.php?title=2026_cyberattacks_by_rogue_OpenAI_agents&action=raw | infobox, lead |
| wikipedia-2026-ebola-epidemic.txt | https://en.wikipedia.org/w/index.php?title=2026_Ebola_epidemic&action=raw | infobox, lead |
| wikipedia-2026-european-unrest.txt | https://en.wikipedia.org/w/index.php?title=2026_European_unrest&action=raw | infobox, lead |
| wikipedia-2026-events.txt | https://en.wikipedia.org/w/index.php?title=2026&action=raw | section "Events" |
| wikipedia-2026-faa-nationwide-ground-stop.txt | https://en.wikipedia.org/w/index.php?title=2026_FAA_nationwide_ground_stop&action=raw | infobox, lead |
| wikipedia-2026-fifa-world-cup.txt | https://en.wikipedia.org/w/index.php?title=2026_FIFA_World_Cup&action=raw | infobox, lead |
| wikipedia-2026-french-civil-unrest.txt | https://en.wikipedia.org/w/index.php?title=2026_French_civil_unrest&action=raw | infobox, lead |
| wikipedia-2026-hungarian-parliamentary-election.txt | https://en.wikipedia.org/w/index.php?title=2026_Hungarian_parliamentary_election&action=raw | infobox, lead |
| wikipedia-2026-in-the-united-states.txt | https://en.wikipedia.org/w/index.php?title=2026_in_the_United_States&action=raw | infobox, lead |
| wikipedia-2026-iran-war.txt | https://en.wikipedia.org/w/index.php?title=2026_Iran_war&action=raw | infobox, lead |
| wikipedia-2026-israeli-legislative-election.txt | https://en.wikipedia.org/w/index.php?title=2026_Israeli_legislative_election&action=raw | infobox, lead |
| wikipedia-2026-labour-party-leadership-election.txt | https://en.wikipedia.org/w/index.php?title=2026_Labour_Party_leadership_election&action=raw | infobox, lead |
| wikipedia-2026-liushenyu-coal-mine-explosion.txt | https://en.wikipedia.org/w/index.php?title=2026_Liushenyu_coal_mine_explosion&action=raw | infobox, lead |
| wikipedia-2026-minab-school-attack.txt | https://en.wikipedia.org/w/index.php?title=2026_Minab_school_attack&action=raw | infobox, lead |
| wikipedia-2026-mindanao-earthquake.txt | https://en.wikipedia.org/w/index.php?title=2026_Mindanao_earthquake&action=raw | infobox, lead |
| wikipedia-2026-nba-finals.txt | https://en.wikipedia.org/w/index.php?title=2026_NBA_Finals&action=raw | infobox, lead |
| wikipedia-2026-nepal-tibet-floods.txt | https://en.wikipedia.org/w/index.php?title=2026_Nepal%E2%80%93Tibet_floods&action=raw | infobox, lead |
| wikipedia-2026-serbian-parliamentary-election.txt | https://en.wikipedia.org/w/index.php?title=2026_Serbian_parliamentary_election&action=raw | infobox, lead |
| wikipedia-2026-strait-of-hormuz-crisis.txt | https://en.wikipedia.org/w/index.php?title=2026_Strait_of_Hormuz_crisis&action=raw | infobox, lead |
| wikipedia-2026-united-kingdom-local-elections.txt | https://en.wikipedia.org/w/index.php?title=2026_United_Kingdom_local_elections&action=raw | infobox, lead |
| wikipedia-2026-united-states-elections.txt | https://en.wikipedia.org/w/index.php?title=2026_United_States_elections&action=raw | infobox, lead |
| wikipedia-2026-united-states-federal-government-shutdowns.txt | https://en.wikipedia.org/w/index.php?title=2026_United_States_federal_government_shutdowns&action=raw | infobox, lead |
| wikipedia-2026-united-states-house-of-representatives-elections.txt | https://en.wikipedia.org/w/index.php?title=2026_United_States_House_of_Representatives_elections&action=raw | infobox, lead |
| wikipedia-2026-united-states-intervention-in-venezuela.txt | https://en.wikipedia.org/w/index.php?title=2026_United_States_intervention_in_Venezuela&action=raw | infobox, lead |
| wikipedia-2026-united-states-senate-elections.txt | https://en.wikipedia.org/w/index.php?title=2026_United_States_Senate_elections&action=raw | infobox, lead |
| wikipedia-2026-venezuela-earthquakes.txt | https://en.wikipedia.org/w/index.php?title=2026_Venezuela_earthquakes&action=raw | infobox, lead |
| wikipedia-2026-winter-olympics.txt | https://en.wikipedia.org/w/index.php?title=2026_Winter_Olympics&action=raw | infobox, lead |
| wikipedia-2026.txt | https://en.wikipedia.org/w/index.php?title=2026&action=raw | infobox, lead, captions of the lead pictures |
| wikipedia-alpoge-s-proof-of-the-riemann-hypothesis.txt | https://en.wikipedia.org/w/index.php?title=Alp%C3%B6ge%27s_proof_of_the_Riemann_hypothesis&action=raw | infobox, lead |
| wikipedia-artemis-ii.txt | https://en.wikipedia.org/w/index.php?title=Artemis_II&action=raw | infobox, lead |
| wikipedia-chuck-norris.txt | https://en.wikipedia.org/w/index.php?title=Chuck_Norris&action=raw | infobox, lead |
| wikipedia-claude-mythos.txt | https://en.wikipedia.org/w/index.php?title=Claude_Mythos&action=raw | infobox, lead |
| wikipedia-disappearance-of-nancy-guthrie.txt | https://en.wikipedia.org/w/index.php?title=Disappearance_of_Nancy_Guthrie&action=raw | infobox, lead |
| wikipedia-dolly-parton.txt | https://en.wikipedia.org/w/index.php?title=Dolly_Parton&action=raw | infobox, lead |
| wikipedia-economic-impact-of-the-2026-iran-war.txt | https://en.wikipedia.org/w/index.php?title=Economic_impact_of_the_2026_Iran_war&action=raw | infobox, lead |
| wikipedia-epstein-files.txt | https://en.wikipedia.org/w/index.php?title=Epstein_files&action=raw | infobox, lead |
| wikipedia-gadi-eisenkot.txt | https://en.wikipedia.org/w/index.php?title=Gadi_Eisenkot&action=raw | infobox, lead |
| wikipedia-grand-theft-auto-vi.txt | https://en.wikipedia.org/w/index.php?title=Grand_Theft_Auto_VI&action=raw | infobox, lead |
| wikipedia-hayden-panettiere.txt | https://en.wikipedia.org/w/index.php?title=Hayden_Panettiere&action=raw | infobox, lead |
| wikipedia-initial-public-offering-of-anthropic.txt | https://en.wikipedia.org/w/index.php?title=Initial_public_offering_of_Anthropic&action=raw | infobox, lead |
| wikipedia-initial-public-offering-of-spacex.txt | https://en.wikipedia.org/w/index.php?title=Initial_public_offering_of_SpaceX&action=raw | infobox, lead |
| wikipedia-islamabad-memorandum.txt | https://en.wikipedia.org/w/index.php?title=Islamabad_Memorandum&action=raw | infobox, lead |
| wikipedia-jensen-huang-scandal.txt | https://en.wikipedia.org/w/index.php?title=Jensen_Huang_scandal&action=raw | infobox, lead |
| wikipedia-killing-of-alex-pretti.txt | https://en.wikipedia.org/w/index.php?title=Killing_of_Alex_Pretti&action=raw | infobox, lead |
| wikipedia-killing-of-renee-good.txt | https://en.wikipedia.org/w/index.php?title=Killing_of_Ren%C3%A9e_Good&action=raw | infobox, lead |
| wikipedia-learning-resources-inc-v-trump.txt | https://en.wikipedia.org/w/index.php?title=Learning_Resources%2C_Inc._v._Trump&action=raw | infobox, lead |
| wikipedia-mv-hondius-hantavirus-outbreak.txt | https://en.wikipedia.org/w/index.php?title=MV_Hondius_hantavirus_outbreak&action=raw | infobox, lead |
| wikipedia-november-2026-technology-outages.txt | https://en.wikipedia.org/w/index.php?title=November_2026_technology_outages&action=raw | infobox, lead |
| wikipedia-tariffs-in-the-second-trump-administration.txt | https://en.wikipedia.org/w/index.php?title=Tariffs_in_the_second_Trump_administration&action=raw | infobox, lead |
| wikipedia-united-states-semiquincentennial.txt | https://en.wikipedia.org/w/index.php?title=United_States_Semiquincentennial&action=raw | infobox, lead |
