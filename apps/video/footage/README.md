# Footage

Four terminal takes (`change`, `review`, `workflow`, `agent`), recorded in one bash session served by `ttyd` and
driven by Playwright at 1440×900 with 2× device pixels (2880×1800) through Chrome's screencast, resampled to
30 fps. `takes.js` holds the terminal's row height, each take's length and, for the rows the camera visits,
the time and their top in page pixels. The `.mp4` files are not committed.
`run.js` holds the saved run's timeline and the pull request comment.

## Recording

`pnpm takes` runs `scripts/stage.sh`, which rebuilds `/Users/Shared/eyeful-demo`: a clone of the evaluation's
pytest repository with `main` at the base and `caplog-reset` at the change, the saved run under
`.eyeful/runs/20261123-022802`, the evaluation's eyeful build, a guard `pi` and settings with no real key. It needs
`../eyeful-eval` with its `.eval` directory (or `EYEFUL_EVAL`), `ttyd`, `glow`, Chrome and `ffmpeg`. The `workflow` take
fetches `.github/workflows/eyeful.yml` from GitHub and commits it only in the demo clone. The `review` take pipes
the report through [glow](https://github.com/charmbracelet/glow) (`brew install glow`), configured in the demo's
home to page it as Markdown. The `agent` take reviews the `agent-work` branch, which points at the change, with `--yes`,
and reads `findings.json` with `jq`; a saved run replays only for the same request, so it cannot be uncommitted
work on another base.

`pnpm data` reads the saved run's `eyeful.log`, and renders its `result.json` as the pull request comment
with `go run ./apps/video/scripts/comment`.

After re-recording, check `cuts.js` and the video `data-start` / `data-duration` in `index.html` against the new
take lengths in `takes.js`.
