# Four AIs plan a family vacation (AIRunsEverything long-form, planned for Wed Feb 10 2027)

The Bennetts of Oklahoma City (44, 43, twins 17) get one U.S. trip and one overseas trip from each AI.

## The fare test before the paid run (limits written Jan 1 2027, before any fare was seen; do not loosen)

`fare_test.py` asks the Aviasales Data API for round trips of 4 to 8 nights in March, June, July and August 2027, from Oklahoma City
and three airports the family can drive to (Tulsa, Dallas, Wichita), to 12 U.S. and 12 overseas places.

- A route counts when it has fares in at least 2 of the 4 months.
- Pass: 8 of 12 U.S. routes and 6 of 12 overseas routes. Otherwise no paid run; go back to Daniel.

Push `fare-test.json` on the branch to run it (`.github/workflows/fare-test.yml`). Free, asks no AI.

## Showing fares (Travelpayouts support, email to Daniel, Jan 1 2027)

Cached fares may be shown in YouTube videos and descriptions without affiliate links. Say when the prices were found and that actual fares
may differ. A price is for ONE adult, taxes and mandatory fees included, both directions on a round trip: multiply by four. Checked bags are
not necessarily included; the GraphQL API gives the allowance as `baggage_code` where it is known.
