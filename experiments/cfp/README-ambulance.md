# Four AIs redesign San Francisco's ambulances (AIRunsEverything long-form, planned for Sun Feb 28 2027)

Four AIs get the same 2025 facts and the same ambulance hours. Each writes a plan: shifts, waiting posts, and how many ambulances to hold
back. The code then replays the 2026 calls against each plan. **It is a simulation. It does not show that a plan would work in the real city.**

Data: data.sf.gov `nuek-vuh3` (one row per vehicle sent), downloaded Dec 30 2026. Raw files are not committed.

## The gate before the paid run (written Dec 30 2026, before the simulator existed; do not loosen)

The simulator is fitted on January to June 2025 only. It then replays July to December 2025 with today's setup. All must hold against the
real records for the same months, for life-threatening calls (final priority 3, not upgraded on the way), clock = ambulance dispatched to
first ambulance on scene:

1. Share reached within 10 minutes: within 2.0 percentage points of the real share.
2. Median response time: within 0.5 minutes.
3. 90th percentile: within 1.5 minutes.
4. Each 4-hour block of the day: share within 5 points of the real share.
5. Neighborhoods with 200 or more such calls: correlation of the simulated and real share is 0.6 or higher.
6. Common sense: 15% fewer ambulances gives a worse share, 15% more gives a better one.

If any fails, the paid run does not start and Daniel is told.
