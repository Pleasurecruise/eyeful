# Product north star

Give every change a full set of reviewers whose findings a maintainer can trust without redoing the
review, because each one comes with evidence that runs.

## Outcomes

- Evidence: strong findings are backed by a reproduction that eyeful itself saw fail before the fix
  and pass after, against an expected behaviour that does not come from the agent (a crash, an
  existing test, or a quoted specification); everything else is labelled with the weaker evidence
  it has.
- Precision: a maintainer acts on what eyeful reports instead of triaging it; false positives fall
  measurably against read-only verification.
- Proportion: a review spends only what the change needs, and each level that has shipped shows what
  its extra time and money buy over the one below it.
- Simplicity: the fewest services, stores, routes and agents that achieve the above.

## Hard measures

- eyeful never approves a change; approval belongs to a person.
- A finding is marked verified only when eyeful's verifier, not the agent that wrote it, ran the
  reproduction and saw it fail.
- No credential (GitHub token, API token, model key) enters a log or an error response.
- On a user's machine, only the project commands that user confirmed run.
- Local and cloud never mix: no code, record, account or key crosses between a user's machine and
  the cloud.
- A review that runs out of budget still returns what it verified, marked partial.

## The cloud action

The action, `cmd/eyeful-action` run by `action.yml`, is a separate program with one more outcome and
its own hard measures.

- Safety: reviewing an untrusted pull request is as safe as not reviewing it.
- No credential enters a sandbox.
- Code under review runs only inside its review's sandbox, which reaches only package registries;
  agents read the code with read-only tools outside it.
- A pull request's own code never changes which action runs: the workflow checks out only the base
  branch's eyeful.
- A re-run of a review's job never posts what the review already posted.

A change may improve one outcome without a numeric before/after result. Hard measures are release
gates and may never regress. Outcomes are measured as [Evaluation](https://github.com/Pleasurecruise/eyeful-eval/blob/main/docs/EVALUATION.md) describes;
other documents name this file instead of restating a hard measure.
