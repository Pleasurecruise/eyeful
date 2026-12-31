# Project instructions

Implement, document and verify changes directly. Product and engineering facts live in `docs/`; the
north star, verification specs and temporary evidence live in `.agents/`.

## 1. Establish scope

Read the documents that own the affected behavior, listed in the [documentation index](docs/README.md),
then implement. Do not write a plan, in chat or in files, unless asked.

## 2. Implement and document

Follow [Code style](docs/STYLEGUIDE.md). The rules broken most often:

- Run everything through mise: `dev`, `test`, `format`, `lint`, `generate`, `check`.
- No comments except `TODO(area): …`; no single-caller helpers; no `any`.
- Libraries are pinned exactly at their latest release; toolchains follow `latest`.
- Do not add unit tests after the code is written. Prefer end-to-end tests of whole features that
  leave a repeatable result. To test a part alone, first list how it can fail, then write the code.
- Before adding complexity for a speculative or very unlikely race or security edge case, explain
  the concrete failure, its likelihood and the cost, and get agreement.
- Put a rule in types, lint or a test when it can be checked there. Keep prose for judgment calls,
  and delete text that restates code.
- Frontend commands go through Vite+ (`vp`); Go lint exceptions go in `.golangci.yml`, never inline.

Update the owning document in the same change, and its translation in `docs/zh/`. Rewrite rather
than append; never duplicate a fact.

## 3. Verify

Run `mise run check`. For feedback-sensitive work, follow the matching spec before implementing:

| Change                          | Spec                        |
| ------------------------------- | --------------------------- |
| Desktop                         | `.agents/specs/frontend.md` |
| Cloud action, workflow, sandbox | `.agents/specs/cloud.md`    |

Prove the problem first, break the change as the [five adversaries](docs/STYLEGUIDE.md#review), and
end every handoff with the uncertainty checklist.

## 4. Check the north star

A change should serve an outcome in `.agents/POLARIS.md`; if it serves none, drop it or ask. Stop and
report when evidence shows a hard measure regressed.

Conventional Commits. Preserve unrelated changes. Remove `.agents/evidence/` after acceptance.
