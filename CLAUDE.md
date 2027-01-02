# Notes for Claude

## Merging pull requests

The repository owner (Daniel, dsanford7777-dev) has given standing permission, in his own words on Dec 6 2026,
for Claude to merge pull requests that Claude itself opened in this repository into `main`, without asking
again for each one, when all of these hold:

- every check on the pull request has passed (or the PR has no checks), and it has no merge conflict;
- the merge does not start a paid or public action. A PR that changes any of these files needs Daniel's
  explicit OK in the thread first (unless he already approved that exact run or upload), because merging it
  to `main` starts a workflow that spends money or changes YouTube:
  - `experiment.json` (paid model run),
  - `upload.json`, `manage.json`, `video-flags.json` (YouTube uploads and video changes),
  - anything under `.github/workflows/` (CI and automation changes).

Other trigger files (`render.json`, `qa.json`, `stills.json` and the like) start free GitHub Actions jobs and
are fine to merge under this permission.

Use the merge method (`merge_method=merge`). Never force-push `main` or merge someone else's pull request.

## AIRunsEverything episodes

Read `AI-CHANNEL.md` before choosing a topic, writing a script, reviewing or scheduling. It holds what the YouTube
numbers say, the script rules and the review steps for that channel. `PRODUCTION.md` and `REVIEW.md` are written for
Paradox Town.

Before paying for narration, run `python3 scripts/scriptcheck.py <folder>`.

## Faults and fixes

Before planning shots for any video, read `FAULTS.md`. After any fix round, add each fault and the fix that worked to it
(Daniel, Dec 30 2026: "always remember what was wrong and what the fix was so it won't keep happening").
