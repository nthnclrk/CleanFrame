# Frame quiet hours and black photo borders

## User request

> Update the Frame tv home assistant stuff to turn off the frame TV from midnight to 3pm.
> Also can we make the picture border fill black instead of the tan that it is now.

## User workflow instructions

Create a branch and PR; commit and push changes when completing the task. If there are no code changes, do not create a PR. Delegate PR monitoring and failure fixes to a sub-agent, and monitor again after any changes. Log requests and delegated prompts under docs/prompts using the current local time.

## Implementation and live verification

- Enabled a Home Assistant automation that powers off the Frame from midnight until 15:00 local time. It also checks wakes, startup and a five-minute recovery interval; it does not automatically wake the TV at 15:00.
- Added time guards to CleanFrame startup, startup retries and album uploads/selections. Home Assistant configuration validation passed and automations were reloaded.
- Changed the live album renderer and Mac exporter to black padding. The renderer preserves photo pixels, uses a versioned slide cache and invalidates tan artwork IDs while retaining the rotation position. Kept private rollback copies on the device and Mac.
- A live rotation trace confirmed upload, selection, matching current artwork and rotation advance. Requested the owner's visual confirmation.
- Kept all photos, host addresses, tokens, binaries and deployment files in ignored local storage. The terminal app was returned to its prior stopped state.

## Delegated PR monitoring prompt

Monitor the pull request for branch `codex/frame-quiet-hours-black-borders` at its current head, using the PR URL supplied at delegation time. Wait for all GitHub checks to finish. Inspect and fix failures caused by this change, run appropriate focused checks, append each follow-up/delegated prompt to this log, commit and push any fixes, and monitor the new head again until checks pass. Preserve unrelated work. Do not merge. Do not operate the live TV or Home Assistant; restrict work to repository files and CI. Report the final head SHA and checks, or a concrete external blocker.

### Monitoring follow-up

> Thanks. Please keep monitoring fork checks. If they pass and upstream still requires fork approval, report that external blocker without making further code changes or adding a commit just to log CI results.

## PR scope

The worktree started from the existing local setup branch. Excluded its five earlier setup prompt files from this PR's final diff; those files remain intact on the original local branch and in Git history. This PR contains only the current request log, helper code and CI changes.

## November 30 follow-up

> frame tv didn't turn on at 3pm

Added a daily 15:00 wake into Art Mode when the TV is in standby. The live automation ran successfully with its standby checks enabled, and Home Assistant confirmed the Frame and Art Mode were on.

### Delegated PR monitoring prompt

Monitor the updated head of CleanFrame PR #63 and its fork CI. Check both jobs, fix failures caused by this follow-up, and repeat the checks for any new head. Leave live Home Assistant and the TV alone. Report the final head and any upstream approval requirement.
