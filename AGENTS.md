# Repository instructions

## Required reviews before every push

Run the applicable review skills before pushing to any branch. A push request also requests this review. Local commits and amendments can accumulate before the pre-push review. Review all outgoing commits and their changes relative to the destination branch tip, or the relevant common base for a new branch. Read the surrounding implementation and configuration needed to assess the impact.

| Skill | What it checks |
| --- | --- |
| `code-review` | Correctness, reliability, compatibility, and failure handling |
| `test-review` | Assertion quality, isolation, determinism, and diagnostics |
| `coverage-review` | Changed behaviors exercised by tests and gaps in scenario or measured coverage |
| `documentation-review` | Accuracy of documentation, commands, and diagrams against the implementation |
| `test-modernization-skill` | Fit with current upstream guidance and the repository’s pinned versions |
| `security-review` | Dependency advisories, credentials, trust boundaries, and artifact publication |

- **Markdown-only pushes** require only `documentation-review`. Any non-Markdown change in the outgoing commits, including a deletion or a comment-only edit, requires all six skills.
- Read and apply each required skill. Recheck affected review outcomes if the outgoing scope changes after review. Reuse verification evidence only when the relevant code, assertions, and environment still match.
- Follow the active test execution instructions. Record execution, coverage, and upstream verification limits accurately. If a required skill or mandatory review step is unavailable, explain the blocker before pushing. An explicit user exception can authorize proceeding.

## Required review records

- Record actionable review findings in GitHub Issues when identified, including findings discovered during implementation. Reuse an existing issue and finding ID when the work is already tracked. Record the priority, evidence, impact, requested outcome, and acceptance criteria in the issue.

- Record each applicable skill’s outcome in [docs/REVIEW.md](docs/REVIEW.md) and include the ledger update in one of the outgoing commits. Include the review date, reviewed commit range, verification performed, and any limits. For a skill with no findings or no applicable changes, record the outcome and reason.
- Use `docs/REVIEW.md` for dated review outcomes, blocked and pending-verification records, and closed findings, including fixes made before a push. Link their issues and retain the evidence and acceptance criteria needed to verify the outcome. Assign the next available finding ID to each new finding, attribute overlapping findings to the relevant skills, and redact sensitive evidence.
- Summarize the review outcomes and any remaining findings in the push handoff. For Markdown-only pushes, state that the documentation-only exception applied.

## Repository workflow

- Before implementing a feature or addressing an actionable review comment, find or create a GitHub issue in this repository. Reuse an existing issue for the same work. Record the requested outcome and acceptance criteria in the issue. Link the issue from the implementation pull request and any corresponding historical record in `docs/REVIEW.md`.
- Give each commit one clear purpose. Keep it to one feature, behavior change, bug fix, or logical step within a larger change.
- Split larger changes at reviewable boundaries. Keep related implementation, tests, and documentation together where needed so each commit is coherent and verifiable. Prefer more focused commits to a single large commit.
- Before committing, inspect the staged diff. Stage only the files or hunks that serve the commit's purpose, and leave unrelated work for its own commit.
- Prefer targeted edits to existing files.
- Prefer focused test cases when verifying a specific change.
- In Jest tests that depend on mocked modules, declare mocks before loading the module under test. Use `require()` when import order would otherwise load the real module first.
- If a file operation fails, verify that the file exists and that the path is correct before retrying.
- Update relevant documentation after significant changes. Use clear commit messages when asked to commit.
- Use shell syntax appropriate to the current platform.
