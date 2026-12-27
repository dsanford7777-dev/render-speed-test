# Sources of the Washington's Crossing fact file

`check_crossing.py` looks every "find" of `../crossing.json` up in these files, word for word.

| file | what it is | downloaded from | how |
| --- | --- | --- | --- |
| founders-online-washington-to-hancock-27-dec-1776.md | Washington's report to Congress on the attack, with the editors' notes (The Papers of George Washington, Revolutionary War Series, vol. 7) | https://founders.archives.gov/documents/Washington/03-07-02-0355 | 2026-12-11, about 04:00 UTC, through a scraping service (Firecrawl), which returns the page as Markdown. The file is that Markdown, unchanged. founders.archives.gov sends GitHub's runners an empty page, so the repo's fetch-files workflow could not be used for it. |
| stryker-1898-battles-of-trenton-and-princeton.txt | William S. Stryker, The Battles of Trenton and Princeton (Boston, 1898), the whole book as archive.org's machine reading of the scan. Public domain. It prints the letters in full (Reed to Washington, 22 Dec; Washington to Reed, 23 Dec; Washington to Cadwalader, 25 Dec; Knox to his wife, 28 Dec) | https://archive.org/download/battlesoftrenton00stry/battlesoftrenton00stry_djvu.txt | 2026-12-11, 04:00 UTC, by the fetch-files workflow on a GitHub runner |
| wikipedia-crossing.txt | Wikipedia, "George Washington's crossing of the Delaware River", raw wikitext | https://en.wikipedia.org/w/index.php?title=George_Washington%27s_crossing_of_the_Delaware_River&action=raw | same |
| wikipedia-battle-of-trenton.txt | Wikipedia, "Battle of Trenton", raw wikitext | https://en.wikipedia.org/w/index.php?title=Battle_of_Trenton&action=raw | same |
| wikisource-washington-to-cadwalader-25-dec-1776.txt | Washington to Colonel John Cadwalader, 25 December 1776, six in the evening (the text of Founders Online document 03-07-02-0343) | https://en.wikisource.org/w/index.php?title=Washington_to_Col._John_Cadwalader,_December_25,_1776,_6_P.M.&action=raw | same |

Notes on the Stryker file. It is a machine reading: page headings and picture captions break into sentences, and words split at
a line end keep their hyphen where the scan had two columns ("cur- rent"). The look-ups use stretches of text that are whole.
Stryker modernised the spelling of the letters; where the fact file quotes Washington it quotes the Founders Online text if this
folder has it, and Stryker's printing otherwise (it says which).

Not used, on purpose:

- The "Diary of an officer on Washington's staff" that Stryker prints (appendix No. 37, from page 360 of the book). Historians doubt it is a
  diary of 1776. Nothing in the fact file rests on it, and `check_crossing.py` fails if a look-up is found only there.
- The story of the spy John Honeyman, which has no record from the time.
