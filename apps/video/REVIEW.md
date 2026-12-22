# Review

Render: `renders/eyeful-workflow.mp4`, 1920×1080, 30 fps, 3 min 32 s, with audio.

## Measured

- `npx hyperframes@0.10.30 check`: 0 errors. Remaining warnings: the root file is large, its scenes are not
  sub-compositions, and text under the phone type floor (terminal, code, chart labels).
- Soundtrack in the render: mean −20.6 dB, peak −4.3 dB.
- `pnpm takes`: the guard `pi` was called only with `--version`, once per replayed review.

## Looked at

Snapshots around every subtitle that points at a line, and twenty frames of the render.

## Not checked

- Listening on speakers or headphones.
- Playback on a phone.
- Whether a viewer new to eyeful follows it: no one outside the project has watched it.
- The pull request page against GitHub's own: it is a mock-up, and says so.
- The comparison against the other tools' current releases: it is eyeful's own table, as each tool describes
  itself.
