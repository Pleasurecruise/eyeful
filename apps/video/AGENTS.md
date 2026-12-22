# eyeful workflow film

A film of under four minutes that shows someone new to eyeful what it does and how it is used, in three scenarios:
a developer reviewing a branch before pushing, a maintainer whose pull requests are reviewed in GitHub Actions,
and someone checking a coding agent's work. Made with
[HyperFrames](https://hyperframes.heygen.com): HTML, CSS and a seekable GSAP timeline that the `hyperframes` CLI
previews and renders to MP4. Docs: `npx hyperframes@0.10.30 docs <topic>`.

## Workflow

1. `SPEC.md`: the film shot by shot.
2. `pnpm takes` stages the demo (`scripts/stage.sh`) and records the terminal takes into `footage/`
   (see `footage/README.md`); `pnpm data` writes `footage/run.js`; `pnpm soundtrack` synthesises
   `assets/audio/soundtrack.m4a`.
3. `cuts.js` (cut points, the timeline sweep and the verdicts, read by the film and the soundtrack) and
   `index.html` (the film; clip `data-start` values must match `cuts.js`, video `data-duration` the lengths in
   `footage/takes.js`). Check, look at snapshots, render.
4. `REVIEW.md`: what was measured, looked at and not checked.

## Commands

```sh
pnpm preview                                   # Studio preview
pnpm check                                     # lint, layout, motion, contrast
npx hyperframes@0.10.30 snapshot --at 15,50   # frames to look at before rendering
pnpm render                                    # MP4 into renders/
```

## Rules

1. No review is run for the film. The terminal replays a run saved by the evaluation; a guard `pi` on the
   demo `PATH` fails any call except `--version`, and `pnpm takes` stops if anything else reached it.
2. Every number and sentence about the run comes from its files: `eyeful.log` for the timeline, `result.json`
   through `workflow/report` for the pull request review. The evaluation's numbers come from eyeful-eval's
   `docs/RESULTS.md`, with the benchmark, build and model on screen; the comparison table from eyeful's
   `docs/REFERENCES.md`.
3. The terminal is never redrawn in HTML. The pull request page is a mock-up and says so; the text on it is
   eyeful's own output for the run.
4. Plain words in the subtitles, written for someone who has never used eyeful.
5. Deterministic only: no `Date.now()`, `Math.random()` or network fetches in the film.
