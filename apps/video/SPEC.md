# SPEC: eyeful for someone who has never heard of it

3 min 32 s, 1920×1080, 30 fps, English subtitles, synthesised music, no voice. Subject: SWE-bench's
`pytest-dev__pytest-10051`, a refactor of pytest's logging whose saved review (eyeful 61c1b8b, the planner's panel,
execution) reproduced two findings and verified both fixes.

## Goal

A viewer who knows nothing about eyeful finishes knowing: why an AI review needs checking; that eyeful tries to
prove each bug with a test it runs on the change, on the code before it and with the fix; why that verification is
more than testing, since the project's own tests passed on this change; how a developer uses it before pushing, how a
maintainer gets it on every pull request and how a coding agent's work is checked; how it differs from similar tools;
that it never approves; and how often the proof held up in the evaluation.

## Look

- Plain dark screen `#111318`, Inter and Menlo, one accent per job: blue for an agent at work, green for passed,
  red for failed. Music at 116 BPM: marimba, plucked bass and light drums that drop out under each scenario card. No serif, no italic emphasis, no taglines.
- The terminal fills the frame and the subtitles sit under it, as in a screen recording; the camera only zooms in
  on the lines a subtitle talks about.
- The pull request is a light, GitHub-like page with a cursor, labelled as a mock-up in its address bar.

## Shots

| Time  | Shot                                                                                          |
| ----- | --------------------------------------------------------------------------------------------- |
| 0     | Logo and what eyeful is, in one line                                                          |
| 4.5   | Sixteen comments from one unchecked review, two about a real bug (Code Review Bench)          |
| 15    | What eyeful does: your change, reviewers, a test per suspected bug, the three runs            |
| 33    | Scenario 1: you are about to push a branch                                                    |
| 36    | `git diff main`: the deleted `clear()` and the new `reset()` call                             |
| 43.8  | `eyeful review … \| glow`: the commands, the prompt, the report as Markdown, the test and fix |
| 69    | Inside that review: the run's 3 min 25 s as lanes from `eyeful.log`, and both verdicts        |
| 83    | Testing is not verification: the 15 existing caplog tests passed; the new test proves the bug |
| 97    | Scenario 2: you maintain an open-source project                                               |
| 100   | `curl` the workflow, `cat` it, commit it; the two secrets                                     |
| 114.7 | The pull request: the check runs, the review, the line comment with test and fix, `/eyeful`   |
| 156.7 | Scenario 3: your coding agent wrote the change                                                |
| 159.7 | `eyeful review --yes` on the agent's branch, then `jq` over `findings.json`                   |
| 175.3 | How eyeful compares with Claude Code ultrareview, revmux and Open Code Review                 |
| 192.3 | 154 suspected bugs tested on SWE-bench: 117 passed all six checks; where the rest stopped     |
| 205.3 | How to try it, repository and docs                                                            |

## Honesty

The review is a replay of a saved run, said on screen; the pull request page is a mock-up, said on screen, and its
text is what eyeful generated for this run; the evaluation's numbers are its own, with the benchmark, build and
model on screen; the comparison is the one in eyeful's docs, as each tool describes itself.
