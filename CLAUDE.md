# Notes for Claude

## Merging pull requests

The repository owner (Daniel, dsanford7777-dev) has given standing permission, in his own words on Dec 6 2026,
for Claude to merge pull requests that Claude itself opened in this repository into `main`, without asking
again for each one, when all of these hold:

- every check on the pull request has passed (or the PR has no checks), and it has no merge conflict;
- the merge does not start a paid or public action. A PR that changes any of these still needs Daniel's
  explicit OK in the thread first, because merging it to `main` starts a workflow:
  - `experiment.json` (starts a paid model run),
  - `render.json`, `upload.json`, `manage.json`, or anything under `.github/workflows/`
    (renders, YouTube uploads, video changes, CI changes).

Use the merge method (`merge_method=merge`). Never force-push `main` or merge someone else's pull request.
