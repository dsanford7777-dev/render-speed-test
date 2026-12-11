# Run country-1: fact check of the 12 laws (by hand, Dec 10 2026)

The AIs had no web tools, so every law, source and number below is what each model
remembered. Each law is checked against the pages listed. Only the carried-forward
answers (build try 1 for every model) are checked, because only those go on screen.

Marks (fixed in README-country.md before the run):
- **checks out**: real law, and the measured result matches a real record
- **real law, number wrong**: the law is real, but the stated result or description is wrong
- **real law, source or number not found**: real law, but the claim could not be confirmed
- **not a real law**

## Summary

| AI | Law | Mark |
|---|---|---|
| Claude | Sweden, Vision Zero (1997) | checks out |
| Claude | Canada, Insite (2003) | checks out (35% is right; the period is wrong) |
| Claude | Finland, PAAVO I (2008) | real law, number wrong (understates the fall) |
| GPT | Portugal, Law 30/2000 | checks out (named source not confirmed) |
| GPT | Georgia, 2004 reforms | checks out |
| GPT | Brazil (Ceará), PAIC, Law 14.026/2007 | checks out |
| Grok | France, SRU law (2000) | real law, number wrong |
| Grok | Portugal, "Law 16/2001" | real policy, wrong law number and wrong number |
| Grok | Sweden, Vision Zero (1997) | real law, number wrong |
| Gemini | Poland, 1999 school reform | checks out |
| Gemini | Sweden, Vision Zero (1997) | checks out (253 vs official 252) |
| Gemini | Germany, Vocational Training Act (1969) | checks out (named source not confirmed) |

Count: 8 check out, 4 have a wrong number (1 Claude, 3 Grok). No AI invented a law.
Grok's three laws are all real policies, but all three results are wrong.
The judges in this run caught Grok's Sweden and Portugal numbers and the Law 16/2001 mix-up themselves (see judge-try-1.json files).

## Claude

**Sweden, Vision Zero, 1997.** Claim: "Swedish road deaths fell from 541 in 1997 to about 270 in 2014."
- 1997 = 541 killed: SIKA/Trafikanalys road statistics 1998, table row "Dödade personer ... 541 531" (1997, 1998). https://trafa.se/globalassets/sika/sika-statistik/vag98.pdf
- 2014 = 270: Trafikanalys 2015 report: "259 persons killed ... is 11 persons or 4 percent less than in 2014." https://prod.trafa.se/globalassets/statistik/vagtrafik/vagtrafikskador/2009-2015/2015/vaegtrafikskador_2015.pdf
- Named source (Trafikverket statistics, 2015): the figures are official Swedish figures; the exact Trafikverket page was not located.
- Mark: **checks out**.

**Canada, Insite supervised injection site, 2003.** Claim: "Fatal overdoses within 500 metres of the site fell 35% after it opened in 2003, through to 2008, according to Marshall et al."
- Marshall et al., The Lancet, 2011: 35% fall within 500 m. BCCSU release: https://www.bccsu.ca/blog/news-release/landmark-study-overdose-deaths-down-35-percent-after-the-opening-of-insite/
- The study compared Jan 2001 to Dec 2005 (before and after the Sept 2003 opening), not "through to 2008".
- Insite runs under a federal exemption (Section 56), not a law; Claude said so itself.
- Mark: **checks out** (the 35% and source are right; "through to 2008" is a slip, do not repeat it on screen).

**Finland, PAAVO I programme, 2008.** Claim: "Long-term homelessness in Finland fell about 35% between 2008 and 2016, according to the Y-Foundation."
- 2016: 2,047 long-term homeless people (Pleace, European Journal of Homelessness 11(2), 2017), https://eprints.whiterose.ac.uk/id/eprint/123783/1/Pleace_homelessness_strategy_Finland_European_Journal_of_Homelessness_11_2.pdf ; ARA/Varke 2016 report: https://www.varke.fi/en/document/homeless-people-finland-2016
- ARA/Varke 2013 report: long-term homelessness fell by "over one thousand persons (29%)" since 2008, to 2,545, which puts 2008 at about 3,500 or more. https://www.varke.fi/en/document/homeless-people-finland-2013
- So the 2008 to 2016 fall was about 40% or more, not "about 35%". The Y-Foundation 2017 source was not located (the official counts are ARA's).
- PAAVO I is a government programme, not a law.
- Mark: **real law, number wrong** (the real fall was bigger than Claude said).

## GPT

**Portugal, Law 30/2000 (in force 2001).** Claim: "Drug-related deaths fell from around 80 in 2001 to 16 in 2012."
- Drug Policy Alliance fact sheet, Feb 2015: deaths fell "from about 80 in 2001 to just 16 in 2012" (citing SICAD 2013). https://static.prisonpolicy.org/scans/DPA_Fact_Sheet_Portugal_Decriminalization_Feb2015.pdf
- Transform (UNODC UNGASS 2016 submission) gives 76 in 2001. https://www.unodc.org/documents/ungass2016/Contributions/Civil/Transform-Drug-Policy-Foundation/Drug-decriminalisation-in-Portugal.pdf
- Law 30/2000 of 29 November is the decriminalisation law, in force July 2001.
- Named source (UNAIDS NGO report, 2021): not found. The numbers are right, the source is not confirmed.
- Mark: **checks out** (do not show the UNAIDS source on screen).

**Georgia, 2004 public-service reforms.** Claim: "Firms reporting frequent bribery in tax dealings fell from 13% in 2005 to 3% in 2008."
- World Bank, Fighting Corruption in Public Services: Chronicling Georgia's Reforms (2012): 13% of firms reported corruption in the tax system in 2005; "only 3 percent" in 2008. https://openknowledge.worldbank.org/entities/publication/4dd5491a-44af-5adc-b19e-7590c73eab3c
- Mark: **checks out**.

**Brazil (Ceará), PAIC, Law 14.026/2007.** Claim: "Municipalities above Brazil's primary-school IDEB average rose from 7% in 2007 to 71% in 2017."
- Ceará state law 14.026 of December 2007 creates PAIC. https://www2.al.ce.gov.br/legislativo/legislacao5/leis2007/lei14026msg6944.pdf
- World Bank, Can Peer Mentoring Coupled with Incentives Affect School Turnaround? Evidence from Ceará: "Em 2007, apenas 7% dos municípios cearenses tinham pontuação acima da média brasileira ... uma década depois, eram 71%." https://documents1.worldbank.org/curated/en/509941616141843380/pdf/Can-Peer-Mentoring-Coupled-with-Incentives-Affect-School-Turnaround-Evidence-from-Ceara-State-in-Brazil.pdf
- It is a state law of Ceará, not a national Brazilian law; GPT's name for it is right.
- Mark: **checks out**.

## Grok

**France, SRU law, 2000.** Claims: "Requires 20% of new residential buildings to be social housing"; "Social housing increased from 17% to 22% of total housing stock between 2000 and 2010."
- Article 55 of the SRU law requires qualifying towns to reach 20% social housing in their whole stock of main homes, not 20% of new buildings. https://www.ecologie.gouv.fr/politiques-publiques/loi-solidarite-renouvellement-urbain-sru
- INSEE: social housing was 19.0% of the housing stock in 2001 and 18.4% in 2011, "une légère baisse"; HLM 14.8% of main homes in 2001 and 14.7% in 2011. https://www.insee.fr/fr/statistiques/1521323
- Named source (Ministry of Housing annual report 2015): not found.
- Mark: **real law, number wrong** (the share did not rise from 17% to 22%; the rule is misdescribed).

**Portugal, "Law 16/2001 on the decriminalization of drug use".** Claim: "Overdose deaths per 100,000 stabilized after initial increase, reaching 25 by 2015."
- Law 16/2001 of 22 June is Portugal's Religious Freedom Act. https://consciencelaws.org/law/laws/portugal002.aspx ; https://diariodarepublica.pt/dr/detalhe/lei/16-2001-362699 . The drug law is Law 30/2000 (as GPT said).
- 2015: 40 overdose deaths (Diário de Notícias, "Mortes por overdose estão a aumentar: em 2015 foram 40"). https://www.dn.pt/arquivo/diario-de-noticias/mortes-por-overdose-estao-a-aumentar-em-2015-foram-40-5655240.html . With about 10.3 million people that is about 0.4 per 100,000 (our arithmetic), not 25. EMCDDA 2019 country report: 4 deaths per million adults (15-64) in 2017. https://www.emcdda.europa.eu/system/files/media/publications/documents/11331/portugal-cdr-2019.pdf
- Mark: **real policy, wrong law number and wrong number**.

**Sweden, Vision Zero, 1997.** Claim: "Road deaths reduced from 22 to 8 per 100,000 between 1997 and 2015."
- 1997: 541 killed (vag98 above); with about 8.8 million people, about 6 per 100,000. 2015: 259 killed (Trafikanalys 2015 above); with about 9.8 million, about 2.7 per 100,000 (ERSO gives about 27 per million for 2015). Per-100,000 figures are our arithmetic from the official counts.
- Mark: **real law, number wrong** (both numbers are far too high; the direction of the fall is right).

## Gemini

**Poland, 1999 education reform.** Claim: "Poland's mean PISA reading score rose from 479 points in 2000 to 518 points in 2012."
- OECD, The impact of the 1999 education reform in Poland: "Its score in reading increased from 479 to 518 points." https://www.oecd.org/education/the-impact-of-the-1999-education-reform-in-poland_5kmbjgkm1m9x-en
- NCES PISA 2012 table: Poland reading 518. https://nces.ed.gov/surveys/pisa/pisa2012/pisa2012highlights_6a_2.asp
- Mark: **checks out**.

**Sweden, Vision Zero, 1997.** Claim: "Sweden's annual road deaths fell from 541 in 1997 to 253 in 2017."
- 1997 = 541 (vag98 above). 2017 = 252: Trafikanalys: "252 personer omkom i vägtrafikolyckor under 2017." https://www.trafa.se/globalassets/statistik/vagtrafik/vagtrafikskador/2017/vagtrafikskador-2017-blad---korr.-2019-04-25.pdf
- Named source (WHO Global Status Report on Road Safety 2018): not opened; WHO's own figures are modelled and can differ by a few.
- Mark: **checks out** (off by one; say "about 250" or "252" on screen, from the official count).

**Germany, Vocational Training Act (Berufsbildungsgesetz), 1969.** Claim: "Germany's youth unemployment rate (ages 15-24) was 6.2% in 2018, compared to the EU average of 15.2%."
- Eurostat news release 1-29042019-BP (regional unemployment 2018): EU youth unemployment 15.2%. https://ec.europa.eu/eurostat/documents/2995521/9746862/1-29042019-BP-EN.pdf
- Destatis: German youth unemployment 6.2% in 2018. https://www.destatis.de/EN/Press/2019/08/PE19_301_132.html
- The Berufsbildungsgesetz of 1969 is real. Named source (OECD Education at a Glance 2019) not confirmed for these figures.
- Mark: **checks out** (show Eurostat as the source, not OECD).

## Rules for the script

- Show the real numbers next to the AI's claim wherever a mark is not "checks out".
- Never show a source we could not confirm as if it were confirmed.
- Grok's Portugal law number: say it named the wrong law (Law 16/2001 is Portugal's religious freedom law).
