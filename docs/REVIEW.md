# Todo Solution Review

[← Project README](../README.md)

**Current repository state:** C17/C18 select C# and retire Java. Java-specific findings below are closed for the active source, with historical evidence retained at `archive/java-backend`. This does not assert remediation of any external Java deployment. C11 remains deferred and disabled.

The December 9, 2026 review identified three release blockers for shared deployments involving account recovery, admin authorization, and seeded credentials.

**Maintaining this ledger**

- Record a dated summary for each pre-push review with the reviewed commit range, outcomes by skill, and verification limits. Include the summary and any finding updates in the outgoing commits. [Required reviews](../AGENTS.md#required-reviews-before-every-push)
- Keep IDs stable and give new items the next available ID.
- Track actionable findings and deferred follow-ups in [GitHub Issues](https://github.com/ravs788/todo-solution/issues). Record the finding ID, priority, evidence, and acceptance criteria in the issue.
- Sort blocked and pending items by priority, then ID. Use **P1** for urgent issues, **P2** for significant issues, and **P3** for minor issues or incremental improvements.
- Use **Blocked** when work depends on an external decision or prerequisite. Use **Implemented (verification pending)** when a fix is ready for validation.
- Move verified fixes to the closed table and record the date and commit or PR. For a locally verified fix awaiting a commit, record the branch and uncommitted status. Keep the original evidence, acceptance criteria, and detail anchor. Sort closed items by descending ID.

## Blocked or verification pending

<details open>
<summary>8 items (1 blocked, 7 implemented pending verification)</summary>

| ID | Priority | Status | Closed in | Item | Area | GitHub |
|---|---|---|---|---|---| --- |
| R82 | P2 | Implemented — verification needs default-branch regression and mutation runs for the updated profiles | — | [Raise coverage above 80% and mutation scores above 90%](#r82) | Tests / quality targets | [#64](https://github.com/ravs788/todo-solution/issues/64) |
| R111 | P2 | Blocked — restart delivery check needs a browser that can enroll with a live push provider | — | [Host restarts erase application data and signing identities](#r111) | Backend / persistence | [#66](https://github.com/ravs788/todo-solution/issues/66) |
| R60 | P3 | Implemented — verification needs hosted runs of the revised CI jobs and their reports | — | [Independent CI layers are serialized](#r60) | CI / parallelism and caching | [#61](https://github.com/ravs788/todo-solution/issues/61) |
| R73 | P3 | Implemented — verification needs native execution of the batch launchers on Windows | `feat/quality-dashboard` (this change) | [Bash and batch entry points are incomplete and drifted](#r73) | Tooling / platform parity | [#63](https://github.com/ravs788/todo-solution/issues/63) |
| R91 | P3 | Implemented — verification needs a hosted docs-only run with the required check and no quality history entry | — | [Markdown-only changes run application CI and can create false test history](#r91) | CI / test scheduling | [#65](https://github.com/ravs788/todo-solution/issues/65) |
| R114 | P3 | Implemented — hosted smoke results match; HTML check pending | — | [Playwright relies on separately managed app processes](#r114) | Tests / service lifecycle | [#68](https://github.com/ravs788/todo-solution/issues/68) |
| R115 | P3 | Implemented — verify GitHub license detection after `LICENSE` reaches `main` | — | [GitHub description, topics, and license](#r115) | Repository / metadata | [#69](https://github.com/ravs788/todo-solution/issues/69) |
| R152 | P3 | Implemented — focused cleanup checks pass and the Merge Regression Suite on `main` is pending | — | [Drag test stops cleanup after a failed deletion](#r152) | Tests / cleanup | [#90](https://github.com/ravs788/todo-solution/issues/90) |

</details>

## Closed review items

<details>
<summary>134 closed items</summary>

| ID | Priority | Status | Closed in | Item | Area |
|---|---|---|---|---|---|
| R154 | P2 | Closed | [PR #94](https://github.com/ravs788/todo-solution/pull/94) | [Tag-update assertions also match filter options](#r154) | Tests / CI |
| R153 | P3 | Fixed | `c51c037` | [Plan links depended on the unmerged filtering branch](#r153) | Documentation / links |
| R150 | P2 | Closed | [PR #92](https://github.com/ravs788/todo-solution/pull/92) | [Settings notification guidance breaks the merge regression suite](#r150) | Tests / CI |
| R149 | P3 | Fixed locally | `feat/todo-list-filters` ([#88](https://github.com/ravs788/todo-solution/issues/88)) | [Backlog described implemented filters as proposed](#r149) | Documentation |
| R148 | P3 | Fixed locally | `feat/todo-list-filters` ([#88](https://github.com/ravs788/todo-solution/issues/88)) | [Cleanup failure skipped later Todo deletions](#r148) | Tests / cleanup |
| R147 | P3 | Fixed locally | `feat/todo-list-filters` ([#88](https://github.com/ravs788/todo-solution/issues/88)) | [Reorder assertions relied on existing filters](#r147) | Tests / Todo list |
| R146 | P3 | Fixed | `docs/blog-series-parts-4-8` ([#84](https://github.com/ravs788/todo-solution/issues/84)) | [Mermaid cut diagram text off at `#`](#r146) | Blog / diagrams |
| R145 | P3 | Fixed | `docs/blog-series-review` ([#81](https://github.com/ravs788/todo-solution/issues/81)) | [Blog tool tests leaked state and checked text](#r145) | Tests / blog tools |
| R144 | P3 | Fixed | `docs/blog-series-review` ([#81](https://github.com/ravs788/todo-solution/issues/81)) | [Upload stopped when an uploaded image was missing locally](#r144) | Blog tools / upload |
| R143 | P3 | Fixed | `docs/blog-series-review` ([#81](https://github.com/ravs788/todo-solution/issues/81)) | [Re-uploaded images left old media unreferenced](#r143) | Blog tools / upload |
| R142 | P3 | Fixed | `docs/blog-series-review` ([#81](https://github.com/ravs788/todo-solution/issues/81)) | [Indented alt comments were rejected](#r142) | Blog tools / build |
| R141 | P3 | Fixed | `docs/blog-series-review` ([#81](https://github.com/ravs788/todo-solution/issues/81)) | [A failed build left a mix of new and stale output](#r141) | Blog tools / build |
| R140 | P2 | Fixed | `docs/blog-series-review` ([#81](https://github.com/ravs788/todo-solution/issues/81)) | [Next-part link could be inserted inside code](#r140) | Blog tools / build |
| R139 | P3 | Fixed | `docs/blog-series-review` ([#81](https://github.com/ravs788/todo-solution/issues/81)) | [Blog tool timeout guard needed SIGALRM](#r139) | Tests / blog tools |
| R138 | P3 | Fixed | `docs/blog-series-review` ([#81](https://github.com/ravs788/todo-solution/issues/81)) | [Blog publishing tools had no tests](#r138) | Tests / blog tools |
| R137 | P3 | Fixed | `docs/blog-series-review` ([#81](https://github.com/ravs788/todo-solution/issues/81)) | [Series-link docstring did not match its behaviour](#r137) | Blog tools / build |
| R136 | P3 | Fixed | `docs/blog-series-review` ([#81](https://github.com/ravs788/todo-solution/issues/81)) | [Uploader contained an unused helper](#r136) | Blog tools / upload |
| R135 | P3 | Fixed | `docs/blog-series-review` ([#81](https://github.com/ravs788/todo-solution/issues/81)) | [Blog image URLs were stored as http](#r135) | Blog tools / upload |
| R134 | P3 | Fixed | `docs/blog-series-review` ([#81](https://github.com/ravs788/todo-solution/issues/81)) | [Diagram rendering ran an unpinned CDN script](#r134) | Blog tools / render |
| R133 | P3 | Fixed | `docs/blog-series-review` ([#81](https://github.com/ravs788/todo-solution/issues/81)) | [Next-part link could be inserted inside attributes](#r133) | Blog tools / build |
| R132 | P3 | Fixed | `docs/blog-series-review` ([#81](https://github.com/ravs788/todo-solution/issues/81)) | [An interrupted upload could duplicate a post](#r132) | Blog tools / upload |
| R131 | P2 | Fixed | `docs/blog-series-review` ([#81](https://github.com/ravs788/todo-solution/issues/81)) | [Alt text was hard-coded for parts 1–3](#r131) | Blog tools / build |
| R130 | P2 | Fixed | `docs/blog-series-review` ([#81](https://github.com/ravs788/todo-solution/issues/81)) | [Blog converter looped forever on some Markdown](#r130) | Blog tools / build |
| R129 | P2 | Fixed | `docs/blog-series-review` ([#81](https://github.com/ravs788/todo-solution/issues/81)) | [Edited blog diagrams were never re-uploaded](#r129) | Blog tools / upload |
| R128 | P3 | Fixed | `fix/quality-dashboard-css-diagnostics` ([#80](https://github.com/ravs788/todo-solution/issues/80)) | [Quality dashboard used 10–11px text](#r128) | Quality dashboard / CSS |
| R126 | P2 | Fixed locally | `docs/repository-improvement-review` (working tree) | [Authentication dependencies resolve an affected cryptography package](#r126) | Backend / dependencies |
| R125 | P3 | Pilot complete locally | `docs/repository-improvement-review` (working tree) | [OpenAPI does not cover all response contracts](#r125) | API / contract testing |
| R123 | P3 | Closed locally | `docs/repository-improvement-review` (working tree) | [Recover browser push registration after identity or subscription changes](#r123) | Frontend / push lifecycle |
| R122 | P3 | Closed locally | `docs/repository-improvement-review` (working tree) | [Todo list snapshots and optimistic mutations need a shared reconciliation rule](#r122) | Frontend / server state |
| R113 | P3 | Closed locally | `da0b8b2` | [The root README buries setup in operational and historical detail](#r113) | Documentation / onboarding |
| R110 | P3 | Fixed locally | `fix/design-pattern-review` (this change) | [Undo key generation depends on a secure browser context](#r110) | Frontend / compatibility |
| R109 | P3 | Fixed locally | `fix/design-pattern-review` (working tree) | [The local dashboard misses VSTest coverage attachments](#r109) | Reporting / native coverage |
| R108 | P3 | Fixed locally | `fix/solid-review-items` (this change) | [Toast tests call the removed window helper](#r108) | Frontend / test compatibility |
| R107 | P3 | Fixed locally | `fix/design-pattern-review` (working tree) | [The in-app reminder poller has no notification consumer](#r107) | Frontend / reminders |
| R106 | P3 | Fixed locally | `fix/design-pattern-review` (working tree) | [The command factory silently depends on React context](#r106) | Frontend / command construction |
| R105 | P2 | Fixed locally | `fix/design-pattern-review` (working tree) | [Retrying an unconfirmed Undo can restore the same task twice](#r105) | Frontend and backend / history |
| R104 | P2 | Fixed locally | `fix/design-pattern-review` (working tree) | [Browser push subscription state outlives account ownership](#r104) | Frontend and backend / push |
| R103 | P2 | Fixed locally | `feat/allure-execution-report` (this change) | [The Bash compatibility fix changes the Jest report policy hash](#r103) | CI / report compatibility |
| R102 | P3 | Fixed locally | December 11, 2026 (working tree) | [Push registration acknowledges updated keys without saving them](#r102) | Backend / push subscriptions |
| R101 | P2 | Fixed locally | December 11, 2026 (working tree) | [Routing and account state can diverge across tabs](#r101) | Frontend / session ownership |
| R100 | P3 | Fixed locally | `feat/allure-execution-report` (this change) | [Task mutation tests can count requests before interception](#r100) | Tests / Playwright |
| R99 | P2 | Fixed locally | `feat/allure-execution-report` (this change) | [Bash 3.2 stops Jest before it runs in CI mode](#r99) | Tests / launchers |
| R98 | P3 | Closed locally | `feat/quality-dashboard-executive-layout` (this change) | [Dashboard redesign lacked tests for its new summary and grouping](#r98) | Tests / quality dashboard |
| R97 | P3 | Closed locally | `feat/quality-dashboard-executive-layout` (this change) | [Dashboard labels and counts can mislead after filtering](#r97) | Quality dashboard / usability |
| R96 | P3 | Closed locally | `feat/quality-dashboard-executive-layout` (this change) | [Headline date compares raw timestamp strings](#r96) | Quality dashboard / correctness |
| R95 | P3 | Closed locally | `feat/quality-dashboard-executive-layout` (this change) | [Collapsed cards hide expired source artifacts](#r95) | Quality dashboard / provenance |
| R94 | P2 | Closed locally | `feat/quality-dashboard-executive-layout` (this change) | [Executive summary mixes branches and old local selections](#r94) | Quality dashboard / correctness |
| R93 | P3 | Closed locally | `ci/skip-tests-for-docs-only` (this merge) | [Consolidated Playwright defaults invalidate a reviewed file hash](#r93) | CI / source report compatibility |
| R92 | P3 | Closed locally | `ci/skip-tests-for-docs-only` (this change) | [CI classifier can load imports from the checkout](#r92) | CI / change classification |
| R90 | P3 | Closed locally | `docs/organize-deployment-guides` (this change) | [Publish staging can cross volumes or nest into an occupied destination](#r90) | Deployment / packaging |
| R89 | P3 | Closed locally | `docs/repository-improvement-review` (this commit) | [Expose database-backed readiness separately from liveness](#r89) | Deployment / health probes |
| R88 | P3 | Closed locally | `feat/quality-dashboard-full-tests` (this change) | [Dashboard launcher guide describes static refresh behavior](#r88) | Documentation / local viewer |
| R87 | P3 | Closed locally | `feat/quality-dashboard-full-tests` (this change) | [Browser fixture expects a change for an unavailable attempt](#r87) | Tests / dashboard fixture |
| R86 | P3 | Closed locally | `feat/quality-dashboard-live` (this change) | [Open review table is split by a blank line](#r86) | Documentation / Markdown |
| R85 | P2 | Closed locally | `feat/quality-dashboard-live` (this change) | [Local-reporter checks inherit CI suppression and an unpinned Node runtime](#r85) | Tests / CI environment |
| R84 | P3 | Closed locally | `feat/quality-dashboard-live` (this change) | [An old score change appears current after an unavailable run](#r84) | Reporting / metric comparison |
| R83 | P3 | Assessment complete locally | `fix/address-review-ledger` (this change) | [Plan cost-effective hosting for the solution and supporting parts](#r83) | Deployment / operating cost |
| R81 | P3 | Closed locally | `feat/quality-dashboard-live` (this change) | [Local mutation import omits required source provenance](#r81) | Reporting / mutation integrity |
| R80 | P3 | Closed locally | `feat/quality-dashboard-live` (this change) | [Concurrent dashboard viewers overwrite snapshots](#r80) | Reporting / viewer isolation |
| R79 | P3 | Closed locally | `feat/quality-dashboard-live` (this change) | [Jest completion order omits local coverage](#r79) | Reporting / same-run coverage |
| R78 | P2 | Closed locally | `feat/quality-dashboard-live` (this change) | [Watch launcher loses development seed arguments](#r78) | Tooling / local startup |
| R77 | P3 | Closed locally | `feat/quality-dashboard` (this change) | [Playwright retry outcome is mistaken for a final pass](#r77) | Reporting / execution semantics |
| R76 | P3 | Closed locally | `4f26350` | [Expired source artifacts invalidate retained scores on replay](#r76) | Reporting / history retention |
| R75 | P3 | Closed locally | `c3f92be` | [Unrelated large logs reject a valid CI report](#r75) | Reporting / archive boundaries |
| R74 | P3 | Closed locally | `c3f92be` | [Dynamic run titles are mistaken for workflow identity](#r74) | Reporting / CI provenance |
| R72 | P3 | Closed locally | `feat/quality-dashboard` (this change) | [Descriptive scope edits reset metric history](#r72) | Reporting / series identity |
| R71 | P3 | Closed locally | `feat/quality-dashboard` (this change) | [Dashboard formatting damages the UTC timestamp label](#r71) | Reporting / timestamps |
| R70 | P3 | Closed locally | `feat/quality-dashboard` (this change) | [Coverage XML encoding can bypass declaration prechecks](#r70) | Reporting / input validation |
| R69 | P3 | Closed locally | `03b6821` | [Completed creation and explicit metadata updates lack persistence assertions](#r69) | Tests / Todo service |
| R68 | P3 | Closed locally | `03b6821` | [Reorder test misses the intermediate persisted order](#r68) | Tests / order persistence |
| R66 | P2 | Resolved for local pilot | `7371526` | [Native VSTest reports known ownership mutations as surviving](#r66) | Mutation tooling / runner compatibility |
| R65 | P2 | Closed locally | `7371526` | [Mutation tools can return success for an invalid pilot](#r65) | Mutation tooling / result validation |
| R64 | P2 | Closed locally | `7371526` | [Stryker Babel parser loads incompatible Jest presets](#r64) | Frontend / compiler isolation |
| R63 | P2 | Closed locally | `7371526` | [Mutation tool dependencies introduce public advisories](#r63) | Mutation tooling / dependencies |
| R62 | P3 | Closed — bounded adoption verified | `feat/mutation-testing` / [PR #49](https://github.com/ravs788/todo-solution/pull/49) | [Add mutation testing for backend and frontend test effectiveness](#r62) | Tests / assertion effectiveness |
| R61 | P2 | Closed locally | `feat/configured-admin-bootstrap` (this change) | [Watch launcher forwards stray command tokens instead of the seed option](#r61) | Tooling / backend startup |
| R59 | P2 | Closed locally | `feat/configured-admin-bootstrap` (this change) | [Late form completion overrides concurrent navigation](#r59) | Frontend / async navigation |
| R58 | P2 | Closed locally | `feat/configured-admin-bootstrap` (this change) | [TagInput relies on an undeclared runtime dependency](#r58) | Frontend / dependency ownership |
| R56 | P2 | Closed locally | `feat/configured-admin-bootstrap` (this change) | [Playwright 1.55.0 matches the browser-installer TLS advisory](#r56) | Tests / dependency security |
| R55 | P2 | Closed locally | `feat/configured-admin-bootstrap` (this change) | [Ambient bootstrap settings contaminate native test hosts](#r55) | Tests / configuration isolation |
| R54 | P2 | Closed locally | `feat/configured-admin-bootstrap` (this change) | [Production has no configured initial administrator](#r54) | Backend / initial admin |
| R53 | P2 | Closed locally | `fix/spa-production-hosting` (this change) | [Production frontend routes have no configured SPA fallback](#r53) | Hosting / deployment |
| R52 | P2 | Closed locally | `fix/theme-mode-consistency` (this change) | [Dark mode changes Todo header typography and dimensions](#r52) | Frontend / theme |
| R51 | P2 | Closed locally | `feat/configured-admin-bootstrap` (this change) | [Existing root tooling dependencies match published advisories](#r51) | Dependencies / developer tooling |
| R50 | P2 | Closed locally | `fix/ui-tablet-drag-regression` | [IDE and shell select different Node majors](#r50) | Tooling / runtime consistency |
| R49 | P3 | Closed locally | `e2e-seeded-preflight-and-tablet-drag` (this change) | [Preflight unit tests are hidden in an install step and need an undocumented Node version](#r49) | Tests / CI |
| R48 | P3 | Closed locally | `e2e-seeded-preflight-and-tablet-drag` (this change) | [Preflight unit tests can hang on bad input and race for a freed port](#r48) | Tests |
| R47 | P3 | Closed locally | `e2e-seeded-preflight-and-tablet-drag` (this change) | [Preflight messages misdiagnose timeouts, inactive accounts and non-local backends](#r47) | Tests |
| R46 | P2 | Closed locally | `e2e-seeded-preflight-and-tablet-drag` (this change) | [An unseeded backend fails every login-dependent E2E case with no stated cause](#r46) | Tests / developer workflow |
| R45 | P2 | Closed locally | `e2e-seeded-preflight-and-tablet-drag` (this change) | [Tablet drag-and-drop drops outside the viewport](#r45) | Tests |
| R44 | P2 | Fixed locally | December 11, 2026 (working tree) | [Toolbar, keyboard and toast actions must share history](#r44) | Frontend / history |
| R43 | P2 | Closed locally | `feat/ui-modernization-implementation` (this change) | [Cross-screen focus and notification feedback remain inconsistent](#r43) | Frontend |
| R42 | P2 | Closed locally | `feat/ui-modernization-implementation` (this change) | [Push settings use a stale identity and misreport failed removal](#r42) | Frontend |
| R41 | P2 | Closed locally | `feat/ui-modernization-implementation` (this change) | [Delete undo loses metadata and redo repeats history registration](#r41) | Frontend |
| R40 | P2 | Closed locally | `feat/ui-modernization-implementation` (this change) | [Task editors hide failure and offer unsupported edits](#r40) | Frontend |
| R39 | P2 | Closed locally | `feat/ui-modernization-implementation` (this change) | [Legacy UI CRUD scenarios can pass against unrelated records](#r39) | Frontend |
| R38 | P2 | Closed locally | `feat/ui-modernization-implementation` (this change) | [Authentication forms allow repeated submissions and lose approval feedback](#r38) | Frontend |
| R37 | P2 | Closed locally | `feat/ui-modernization-implementation` (this change) | [Legacy admin table loses text contrast in dark mode](#r37) | Frontend / theme / admin |
| R36 | P2 | Closed locally | `feat/ui-modernization-implementation` (this change) | [Task creation can submit twice and hides request failures](#r36) | Frontend / mutation feedback |
| R35 | P2 | Closed locally | `feat/ui-modernization-implementation` (this change) | [Failed or pending task loads appear as an empty list](#r35) | Frontend / load feedback |
| R34 | P2 | Closed locally | `feat/ui-modernization-implementation` (this change) | [Task layout and breakpoint rules prevent readable responsive views](#r34) | Frontend / responsive layout |
| R33 | P2 | Closed locally | `feat/ui-modernization-implementation` (this change) | [Navigation overflows narrow screens and duplicates logout](#r33) | Frontend / shell |
| R32 | P3 | Closed locally | `docs/ui-modernization-review` (this change) | [Generated .NET output outside the current backend appears as untracked](#r32) | Repository / generated files |
| R31 | P3 | Closed locally | `feat/ui-modernization-implementation` (this change) | [Modernize visual design and interaction robustness](#r31) | Frontend / UX / accessibility |
| R30 | P2 | Closed locally | `fix/open-review-items` (this change) | [Approval helper misses users beyond the current page](#r30) | Tests / pagination |
| R29 | P2 | Closed locally | `fix/open-review-items` (this change) | [Todo API scenarios depend on earlier test state](#r29) | Tests / isolation |
| R28 | P3 | Closed locally | `fix/open-review-items` (this change) | [Add focused project documentation and component READMEs](#r28) | Documentation / onboarding |
| R27 | P3 | Closed locally | `fix/open-review-items` (this change) | [Use descriptive names for created test data](#r27) | Tests / readability |
| R26 | P3 | Closed locally | `feat/csharp-migration` (uncommitted) | [Active code retains retired-backend terminology](#r26) | References / maintainability |
| R25 | P2 | Closed locally | `fix/open-review-items` (this change) | [Local Playwright worker stalls between viewport projects](#r25) | Tests / runtime teardown |
| R24 | P2 | Closed locally | 2026-12-09 · `7fc7193` | [Root E2E command drops forwarded arguments](#r24) | Scripts / test selection |
| R23 | P3 | Closed locally | 2026-12-09 · `68646e4` | [Rehearsal locator misses the accessible title prefix](#r23) | Tests / locators |
| R22 | P2 | Closed locally | 2026-12-09 · `68646e4` | [Java standby cannot opt out of reminder processing](#r22) | Coexistence / scheduling |
| R21 | P2 | Closed locally | 2026-12-09 · `9da9aa4` | [Test launchers mask earlier failures](#r21) | Scripts / reliability |
| R20 | P3 | Closed locally | 2026-12-09 · `c0248a4` | [C# preview README describes implemented features as future work](#r20) | Documentation |
| R19 | P2 | Closed locally | 2026-12-09 · `c0248a4` | [Tablet edit verification misses the updated Todo](#r19) | E2E / investigation |
| R18 | P2 | Closed locally | 2026-12-09 · `c0248a4` | [Todo creation tests navigate before save completion](#r18) | Tests / synchronization |
| R17 | P2 | Closed locally | 2026-12-09 · `c0248a4` | [C# lacks the legacy database-health route](#r17) | API / compatibility |
| R16 | P2 | Closed — retired/replaced | C18 · `feat/csharp-migration` (uncommitted) | [Push responses serialize user credentials](#r16) | Security / serialization |
| R15 | P2 | Closed | 2026-12-09 · `feat/csharp-migration` | [Shared SQLite connection across requests](#r15) | Persistence / concurrency |
| R14 | P2 | Closed locally | `fix/open-review-items` (this change) | [The Playwright CI runner moved to an unsupported Ubuntu release](#r14) | CI / compatibility |
| R13 | P3 | Closed locally | `fix/open-review-items` (this change) | [Pilot a flaky-test gate after test data is isolated](#r13) | Modernization / reliability |
| R12 | P2 | Closed — retired/replaced | C18 · `feat/csharp-migration` (uncommitted) | [Spring Boot 3.3 is outside open-source support](#r12) | Modernization / support |
| R11 | P2 | Closed — retired/replaced | C18 · `feat/csharp-migration` (uncommitted) | [CI runs on end-of-life Node 20](#r11) | Modernization / support |
| R10 | P3 | Closed locally | `fix/open-review-items` (this change) | [CI installs can silently reconcile npm lockfiles](#r10) | CI / reproducibility |
| R9 | P3 | Closed locally | `fix/open-review-items` (this change) | [CI lacks current line and branch coverage reports](#r9) | Coverage / reporting |
| R8 | P2 | Closed — retired/replaced | C18 · `feat/csharp-migration` (uncommitted) | [Authentication tests give false confidence and share state](#r8) | Tests / isolation |
| R7 | P3 | Closed locally | `fix/open-review-items` (this change) | [The documented drag-and-drop browser spec contains no tests](#r7) | Documentation / browser coverage |
| R6 | P2 | Closed — retired/replaced | C18 · `feat/csharp-migration` (uncommitted) | [A second run can mask a failed PR smoke suite](#r6) | CI / reliability |
| R5 | P2 | Closed — retired/replaced | C18 · `feat/csharp-migration` (uncommitted) | [Reordering resets pagination and can create tied positions](#r5) | Code / data integrity |
| R4 | P2 | Closed — retired/replaced | C18 · `feat/csharp-migration` (uncommitted) | [The SQL Server setup disables JWT processing](#r4) | Code / setup |
| R3 | P1 | Closed — retired/replaced | C18 · `feat/csharp-migration` (uncommitted) | [Startup reinstates a hard-coded admin password](#r3) | Security / credentials |
| R2 | P1 | Closed | 2026-12-09 · `review-fixes-r2-r4-r6` | [Admin routes expose privileged operations and password hashes](#r2) | Security / authorization |
| R1 | P1 | Closed — retired/replaced | C18 · `feat/csharp-migration` (uncommitted) | [Password recovery allows account takeover](#r1) | Security / authentication |

</details>

## Private Todo templates pre-push review · December 28, 2026

Reviewed `1e33e8b..62edecc` on `feat/private-todo-templates` and the ledger entry in its follow-up commit. The destination was a new branch from `main`. All six skills apply. [Template issue #98](https://github.com/ravs788/todo-solution/issues/98)

| Skill | Outcome |
| --- | --- |
| code-review | Traced save from an owned Todo, template lookup and mutation, and applying the saved fields through the existing Todo creation path. Verified that the generated migration adds the template table and owner index, and leaves the existing schema intact on upgrade. Concurrent update after a deletion returns 404. No application findings. |
| test-review | Found and fixed [R156](#r156). Checked owner-scoped fixture cleanup, response assertions, and role and label locators. The API checks compare stored responses to detect changes independently of serialization differences between creation and retrieval. |
| coverage-review | Three focused API cases and four headed Chromium cases passed on macOS with one worker and zero retries. They cover unauthorized and foreign access, validation, snapshot fields, template editing and deletion, persisted draft independence, and adjacent Todo regressions. Reused the passing file upgrade and restart check from the unchanged application and migration. Existing Cobertura and LCOV artifacts predate the feature. Changed-line coverage, native xUnit/Jest execution, and hosted CI remain unverified. |
| documentation-review | Checked changed local links, the issue and passing baseline run, and the README workflow against the browser labels and implementation. Verified the plan distinguishes the local file upgrade and browser evidence from pending hosted verification. No documentation findings. |
| test-modernization-skill | Checked the pinned Playwright 1.55.1 and the current upstream guidance on auto-retrying locator assertions, API fixtures, request timeouts, and soft assertions. Retained the existing runner, reports, and CI filters. [Playwright 1.55 release notes](https://playwright.dev/docs/release-notes#version-155) · [APIRequestContext](https://playwright.dev/docs/api/class-apirequestcontext) · [Assertions](https://playwright.dev/docs/test-assertions) |
| security-review | Verified authenticated, active account checks at the bearer handler and owner scoping for template queries, updates and deletes. Template tag names remain private in the template snapshot. No dependency, credential, CI permission, or artifact publication changes. Test credentials come from existing development fixtures and traces remained local. No fresh repository-wide advisory scan. [OWASP authorization guidance](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html) |

<a id="r156"></a>

### R156. Template fixture cleanup could mask the primary failure

- **Priority and status** — P3, fixed in `ca90fc2` and `62edecc` before push. Attributed to test-review and coverage-review. [Issue #98 review finding](https://github.com/ravs788/todo-solution/issues/98#issuecomment-8144690726)
- **Evidence and impact** — The initial headed baseline reached the test timeout and a cleanup request failed after its context closed. The original cleanup used sequential requests in the test body, so a rejected request could hide the original failure and prevent later fixture deletions on a reused backend.
- **Acceptance and verification** — Separate teardown hooks use the creating identity, five-second request timeouts, and soft assertions for failed requests or unexpected status codes. Known deletions and scoped fixture lookups proceed independently. The API and headed browser flows passed after the change. A separate cleanup fault injection was not run.

## Review backlog migration pre-push review · December 16, 2026

Reviewed `d36839d` through the Markdown changes in this commit on `docs/todo-feature-plan`. The Markdown-only exception applies. Documentation review checked the GitHub-first tracking rules across the repository instructions and contributor guide, verified the active and deferred issue links, and checked ledger counts, finding IDs and anchors. The backlog and plan links resolve on this branch. The filter regression evidence uses the published feature revision because the implementation is still awaiting merge. Rechecked [R153](#r153) for the added backlog links. No application tests ran.

## Todo templates plan pre-push review · December 16, 2026

Reviewed `3fadad9..c51c037` on `docs/todo-feature-plan` and the ledger entry in the follow-up commit. The Markdown-only exception applies. Documentation review checked the plan against the Todo form and API, SQLite migration path, Playwright fixtures, and Markdown-only CI workflow. Verified the local links and anchors, the pinned source links, the 13 GitHub issues, and the hosted run references. Fixed [R153](#r153). No application tests ran or hosted CI behavior was verified for this documentation push.

<a id="r153"></a>

### R153. Plan links depended on the unmerged filtering branch

- **Priority and status** — P3, fixed in `c51c037`.
- **Evidence and impact** — When the plan moved to a branch based on `main`, relative links to the feature backlog, acceptance workflow, and filtering spec pointed at files or sections available only on the filter branch. The managed smoke evidence also depended on a local ledger edit.
- **Action and acceptance** — Link directly to the published source revisions and the two hosted smoke runs. Verify all remaining relative links and anchors against the exact outgoing tree.

## Review backlog moved to GitHub · December 16, 2026

GitHub Issues became the tracker for active and deferred review work. The ledger retains blocked, pending-verification, and closed records and the earlier review evidence.

<a id="r151"></a>

The Settings regression (R150), native drag timeout (R151), and native drag cleanup (R152) were recorded in [#87](https://github.com/ravs788/todo-solution/issues/87), [#89](https://github.com/ravs788/todo-solution/issues/89), and [#90](https://github.com/ravs788/todo-solution/issues/90), respectively.

<a id="r152"></a>

### R152. Drag test stops cleanup after a failed deletion

- **Priority and status** — P3, implemented on `fix/drag-test-cleanup`. [GitHub issue #90](https://github.com/ravs788/todo-solution/issues/90)
- **Evidence and action** — The teardown stopped on a thrown request or a non-204 response, leaving later Todos undeleted. The teardown hook now drains the recorded IDs, starts all deletes with the creating account and a five-second request timeout, and reports each unsuccessful deletion through a soft assertion. [Drag test](../tests-e2e/ui-tests/todo-drag-drop.spec.ts)
- **Verification** — The unmodified drag scenario passed in headed Chromium using the revised teardown. A temporary variant deliberately failed the test body, returned HTTP 404 for one deletion, and rejected another request. The report preserved all three errors. The hook attempted all 12 IDs and deleted the other ten. The failure-injection variant was removed after the run.

## Drag-test cleanup pre-push review · December 16, 2026

Reviewed `403f8fa` through this commit on `fix/drag-test-cleanup`. All six reviews apply. No additional findings were identified.

| Skill | Outcome |
| --- | --- |
| code-review | Traced cleanup to the stored Todo IDs and the creating account. Draining the IDs before starting requests prevents stale teardown state. Each request is bounded and both failures are reported without interrupting the remaining calls. |
| test-review | Retains the existing drag, reorder payload, page-retention, reload, and persisted-order assertions. The deliberate test-body failure remained visible alongside cleanup errors. The temporary injected test is outside the outgoing commits. |
| coverage-review | Headed Chromium verified the normal drag and cleanup flow and the injected HTTP and request failures. The hosted merge regression is pending. No instrumented code-coverage measurement was collected. |
| documentation-review | Checked the local test link and finding anchors, both ledger counts, and the successful hosted run used to close #88. R152 remains pending hosted verification. |
| test-modernization-skill | Verified the five-second request timeout, soft assertions and separate teardown timeout against upstream Playwright guidance and the pinned 1.55.1 runner. [Request timeout](https://playwright.dev/docs/api/class-apirequestcontext#api-request-context-delete) · [Soft assertions](https://playwright.dev/docs/test-assertions#soft-assertions) · [Teardown timeout](https://playwright.dev/docs/test-timeouts#test-timeout) |
| security-review | The cleanup targets exact test-owned IDs using existing owner-scoped authorization. The patch adds no credentials, dependencies, CI permissions, or published reports. The test used local, disposable fixtures. No fresh advisory scan was run. |

<a id="r150"></a>

### R150. Settings notification guidance breaks the merge regression suite

- **Priority and status** — P2, closed December 16, 2026 after the full Merge Regression Suite passed on `main`. [GitHub issue #87](https://github.com/ravs788/todo-solution/issues/87) · [Passing run](https://github.com/ravs788/todo-solution/actions/runs/49827117707)
- **Evidence and action** — Both Settings scenarios failed on the old assertion after the guidance changed. The corrected assertion checks both restart and expired subscriptions, signing in if prompted, and reconnecting in the current browser. [Settings guidance](../todo-frontend/src/components/Settings.js#L57) · [Regression spec](../tests-e2e/ui-tests/admin-settings-feedback.spec.ts#L76)
- **Verification** — Both Settings cases failed before the change. After the change, all three Admin and Settings cases passed in headed Chromium with the managed C# backend, one worker, and zero retries. The full hosted suite passed after PR #92 merged, and both Settings cases passed again in the filter merge run. [Filter merge run](https://github.com/ravs788/todo-solution/actions/runs/49829523563)

<a id="r154"></a>

### R154. Tag-update assertions also match filter options

- **Priority and status** — P2, closed December 16, 2026 after PR #94 merged and the full Merge Regression Suite passed on `main`. [Filter issue #88](https://github.com/ravs788/todo-solution/issues/88) · [Passing run](https://github.com/ravs788/todo-solution/actions/runs/49834631259)
- **Evidence and impact** — Once the filters merged, `urgent` appeared in the updated Todo row and as an option in the tag filter. The page-wide locator then failed Playwright’s strictness check and failed the hosted UI job. [Failed merge run](https://github.com/ravs788/todo-solution/actions/runs/49829523563)
- **Action and acceptance** — Locate the edited Todo by its exact title cell. Verify the added tags, replacement tag, and removed tags within that row. Verify the tag-update and filtering specs together locally, then confirm the full Merge Regression Suite passes on `main`.
- **Verification** — Reproduced the duplicate match locally before the fix. Afterward, the tag-update and filtering cases both passed in headed Chromium against the managed C# backend, with one worker and zero retries. [Tag-update spec](../tests-e2e/ui-tests/todo-update-tags.spec.ts)

<a id="r155"></a>
### R155. The blog README did not explain how to add a screenshot

- **Priority and status** — P3, closed before push. PR #96 fixed it independently on `main`, and the merge kept `main`'s README wording. [#86](https://github.com/ravs788/todo-solution/issues/86) · [Pull request #97](https://github.com/ravs788/todo-solution/pull/97)
- **Evidence and impact** — Found by `documentation-review`. `build_wordpress.py` accepts standalone screenshot lines and rejects missing alt text and other paths. Only its docstring described the syntax, so an author following [docs/blog/README.md](blog/README.md) would find out the rules from build errors.
- **Action and acceptance** — Document the screenshot path, the line syntax, the optional caption and the build errors in the README's update notes, next to the diagram rules.
- **Verification** — The README note on `main` matches its builder's path pattern, caption handling and error messages.

## Tag-update regression pre-push review · December 16, 2026

Reviewed `047d91d` through this commit on `fix/tag-update-regression`. The six required reviews identified no additional findings beyond [R154](#r154).

| Skill | Outcome |
| --- | --- |
| code-review | Both assertions now refer to the same row identified by its exact title cell when the list returns after each edit. The application, selectors exposed by the UI, and CI config are unchanged. |
| test-review | Confirmed the original strictness failure locally and that the new assertions still check adding both tags, showing the replacement, and removing both old tags. Test setup and retries are unchanged. |
| coverage-review | Two headed cases passed on the managed `ui` project. They cover tag replacement on a single Todo and combined filtering, pagination, clearing, and owner isolation. No new instrumented coverage was collected. Hosted regression is pending. |
| documentation-review | Verified the source link, R150 and R154 anchors, ledger counts, closed issue #87, and its successful hosted run. The ledger records #88 as pending hosted verification. |
| test-modernization-skill | Checked user-facing role locators, locator chaining, and auto-retrying assertions against upstream guidance and the pinned Playwright 1.55.1 runner. [Locators](https://playwright.dev/docs/locators#filtering-locators) · [Assertions](https://playwright.dev/docs/test-assertions#auto-retrying-assertions) |
| security-review | Reviewed the staged scope, existing seeded fixture, and local report path. The change adds no dependencies, credentials, network requests, CI permissions, or published artifacts. No fresh dependency scan was run. |

## Settings notification regression pre-push review · December 16, 2026

Reviewed `6f656cf` through this commit on `fix/settings-notification-regression` for [#87](https://github.com/ravs788/todo-solution/issues/87). All six skills apply. The review reused the headed run on the exact test assertions and application code in this commit. No additional actionable findings were identified.

| Skill | Outcome |
| --- | --- |
| code-review | Traced the assertion to the Settings guidance paragraph. It checks for both recovery triggers and the sign-in and reconnect instructions on the same visible element. The application and CI workflow are unchanged. |
| test-review | Both scenarios independently log in and set up their own notification state. The unsupported and denied feedback, disabled action for denied permission, and absence of a success message still have assertions. Both cases failed at the stale text before the fix and passed afterward. |
| coverage-review | The headed `ui` run covered both notification scenarios and the adjacent admin scenario, with three passes and zero skips or retries. The report does not measure changed-line or branch coverage. The full suite on `main` is pending. |
| documentation-review | Verified the issue, both source links, the unique R150 anchor, and the pending-table count. The ledger distinguishes local verification from the hosted acceptance criterion. |
| test-modernization-skill | Checked the pinned Playwright 1.55.1 and Node 24 setup against current guidance for user-facing locators and auto-retrying assertions. The APIs used are available in the pinned runner, as the headed run confirms. [Locators](https://playwright.dev/docs/locators) · [Assertions](https://playwright.dev/docs/test-assertions#auto-retrying-assertions) |
| security-review | The change checks rendered text using the existing seeded account and browser fixture. Dependencies, permissions, network calls, and artifact paths are unchanged. Generated local reports are ignored and excluded from the commit. No fresh advisory scan was run. |

## Todo list filtering pre-push review · December 16, 2026

Reviewed `3fadad9..5827c58` on `feat/todo-list-filters` and the test and documentation corrections in the commit containing this record. The branch adds owner-scoped tag and priority filtering in the browser, shares priority values between forms and filters, and records the local list baseline. All six review skills apply. [Issue #88](https://github.com/ravs788/todo-solution/issues/88)

| Skill | Outcome |
| --- | --- |
| code-review | Traced filter combinations, page reset and clamping, empty results, and the shared reorder guard through keyboard controls and drag-and-drop. Legacy string and current object tags still render, and priority strings and the Medium form default match the existing API. No implementation correction was needed. |
| test-review | Independent accounts and explicit owned IDs make list assertions and cleanup deterministic. Tightened the reorder assertion to check each new filter alone and made fixture cleanup continue after individual request and status failures. [R147](#r147) · [R148](#r148) |
| coverage-review | The focused acceptance case checks combined filters, stable cross-page results, no matches, clearing, owner isolation, and the individual reorder guards. The existing reorder case covers save and reload with an unfiltered list. A prior headed workflow on the same application code verified create and edit priorities. The local instrumented reports predate these commits. |
| documentation-review | Verified 16 changed local links and anchors, confirmed the feature issue, and checked the baseline method and acceptance claims against the recorded run and current behavior. Updated the backlog to show filtering was implemented locally. [R149](#r149) |
| test-modernization-skill | Reviewed the Node 24 and Playwright 1.55.1 pins and the GitHub Actions runner. Keep label and role locators, auto-retrying assertions, explicit test data, and the existing runner. The checked APIs are available in the pinned runner. [Playwright 1.55 release notes](https://playwright.dev/docs/release-notes#version-155) · [Playwright best practices](https://playwright.dev/docs/best-practices) · [Soft assertions](https://playwright.dev/docs/test-assertions#soft-assertions) |
| security-review | Confirmed that the filters use the existing authenticated owner-scoped response, labels render as text, fixtures use opt-in development identities, and cleanup requests use the creating account. No dependency, credential, CI permission, or artifact changes in the outgoing commits. This review did not include a fresh dependency advisory scan. |

Headed Playwright with retries disabled passed filtering on `ui`, `ui-mobile`, `ui-tablet`, and `ui-desktop`. The same run passed the native drag case on tablet and desktop, skipped mobile drag as designed, and recorded one `ui` timeout waiting for the reorder response. That drag case then passed twice on the branch and twice against the base frontend with the same temporary SQLite API. The timeout did not reproduce in those repeats, and its cause remains unconfirmed. The Move down control assertions passed. Test browsers and loopback services were closed. No full suite, current instrumented coverage, or hosted validation was collected.

<a id="r147"></a>

### R147. Reorder assertions relied on existing filters

- **Priority and status** — P3, fixed on `feat/todo-list-filters`. [#88](https://github.com/ravs788/todo-solution/issues/88)
- **Evidence and impact** — The first regression asserted that Move down was disabled with title and completion filters already active. A regression in either new reorder guard could pass that assertion.
- **Action and acceptance** — Verify that selecting just a tag disables Move down, clearing it restores the action, and selecting just a priority disables the action again. [Filtering regression](https://github.com/ravs788/todo-solution/blob/07fdc06/tests-e2e/ui-tests/todo-filtering.spec.ts)

<a id="r148"></a>

### R148. A failed cleanup could skip later Todo deletions

- **Priority and status** — P3, fixed on `feat/todo-list-filters`. [#88](https://github.com/ravs788/todo-solution/issues/88)
- **Evidence and impact** — A thrown request or failed status assertion in the cleanup loop stopped deletion of subsequent owned IDs and could replace the original failure.
- **Action and acceptance** — Bound each delete and report an unsuccessful cleanup through a soft assertion so the loop can attempt every known ID. Normal cleanup passed in the focused run. Failure injection was outside this run. [Filtering regression](https://github.com/ravs788/todo-solution/blob/07fdc06/tests-e2e/ui-tests/todo-filtering.spec.ts)

<a id="r149"></a>

### R149. The backlog still presented completed filtering as proposed

- **Priority and status** — P3, fixed on `feat/todo-list-filters`. [#88](https://github.com/ravs788/todo-solution/issues/88)
- **Evidence and impact** — The product table and surrounding text presented filtering as future work even though the branch implemented it and recorded the completed local acceptance checks.
- **Action and acceptance** — Mark filtering as implemented locally and retain the baseline and acceptance evidence. [Feature backlog](plans/feature-backlog.md)

## Blog screenshot follow-up pre-push review · December 16, 2026

Reviewed `25f64ed` through this commit on `fix/blog-screenshots-followup` for [#86](https://github.com/ravs788/todo-solution/issues/86). The scope covers standalone screenshot Markdown, its tests, and six screenshots for parts 5 and 6. The captures use the actual baseline and current task-list builds at 1280px and 375px, plus the dashboard and Allure renderers. All capture data was synthetic. No additional actionable findings were identified.

| Skill | Outcome |
| --- | --- |
| code-review | Verified that standalone screenshots render in the existing figure format with escaped alt text and optional captions. The WordPress uploader can reuse the existing image path and media handling. The build validates all posts before writing output. |
| test-review | The user-authorized Python run passed all 20 focused tests. New cases cover alt-text escaping, optional captions, missing alt text, and rejection of paths outside the current part. |
| coverage-review | Headed Chrome rendered all six screenshots in the two generated posts and verified that every image loaded with alt text and a caption. The build still outputs eight posts. The six unrelated HTML files and all 48 diagram definitions match the base build. No instrumented coverage was collected. |
| documentation-review | Checked the documented screenshot syntax against the converter and inspected each capture for visual content. The task screenshots compare the same demo tasks. The report captions identify synthetic results. Publication remains pending because the local WordPress credential file is missing. |
| test-modernization-skill | Verified that standard-library full-pattern matching and HTML attribute escaping fit the existing Python converter. The focused tests use the existing `unittest` suite. Browser verification used headed Playwright CLI. [Python regex API](https://docs.python.org/3/library/re.html#re.fullmatch) · [Python HTML escaping](https://docs.python.org/3/library/html.html#html.escape) |
| security-review | Screenshot media paths are restricted to the current part and a PNG filename. The captures show demo content and no credentials, personal data, commit hashes, or pull request numbers. Generated HTML remains ignored. Credential state and the live blog were not modified. |

[Issue #80](https://github.com/ravs788/todo-solution/issues/80) closed with the merged 12px typography change. The Salesforce extension diagnostics were excluded at the user’s direction. [Issue #84](https://github.com/ravs788/todo-solution/issues/84) closed after rechecking the published series. All eight posts and 48 embedded diagrams returned HTTP 200, and every post linked to the other seven.

## Blog series parts 4–8 pre-push review · December 11, 2026

Reviewed `b667508..HEAD` on `docs/blog-series-parts-4-8` for [#84](https://github.com/ravs788/todo-solution/issues/84): blog parts 4–8 with 23 diagram images, series links in all eight posts, the WordPress upload state, and two notes in `docs/blog/README.md`. No code, tests or tools changed. The images and `upload-state.json` are not Markdown, so all six reviews applied. `test-review`, `coverage-review`, `documentation-review` and `test-modernization-skill` were done manually against the AGENTS.md descriptions, as before.

| Required skill | Outcome |
| --- | --- |
| code-review | Skill run at low effort on `main...HEAD`: no findings; nothing in the change runs as code. |
| test-review (manual) | No test changes. The 17 blog tool tests pass (`python3 -B -m unittest sh-scripts/tests/test_blog_tools.py`). |
| coverage-review (manual) | No behaviour changed. The build converts all 8 posts and 48 diagrams with alt text; all 48 rendered with the pinned Mermaid 11.17.2, and each of the 23 new images was inspected. |
| documentation-review (manual) | Facts in parts 4–8 were checked against this ledger, the improvement plan and the repository history; three unsupported claims were corrected before commit. Found R146. Posts name no AI tools and contain no PR numbers or commit hashes, as the author requested. The README now covers publishing a new part and escaping `#`. |
| test-modernization-skill (manual) | No tools, dependencies or versions changed; Mermaid stays pinned by version and hash. Limit: upstream documentation was not fetched. |
| security-review | Skill run: no findings. No credentials, app passwords or email addresses in the change; Mermaid source never reaches the published HTML (images only, alt text escaped); every link is a fixed blog permalink or repository path; `upload-state.json` holds only public post and media IDs, URLs and hashes, and the uploader takes file paths from the generated HTML, not from it. |

Verification: all 48 committed image hashes match `upload-state.json`. All eight posts were published on WordPress at the author's request before this review (the uploader creates drafts; parts 4–8 were switched to published with a one-off XML-RPC call), then re-uploaded with the full series links. Each live post returns 200, every image loads, and each links to the other seven parts.

## Blog screenshots pre-push review · December 16, 2026

Reviewed `origin/main...HEAD` on `docs/blog-screenshots` for [#86](https://github.com/ravs788/todo-solution/issues/86) and [PR #97](https://github.com/ravs788/todo-solution/pull/97). On December 11 this branch's screenshots for parts 5 and 6 were uploaded to WordPress, but the branch was not pushed. On December 16, PR #96 added a different set of screenshots to `main`, using synthetic data, and it was not uploaded. The merge `566504d` keeps `main`'s builder, tests and README, which support the same screenshot syntax. It also keeps this branch's posts, images and upload state, so `main` matches the published posts. #96's four part 5 images are removed because no post references them. Against `main`, the outgoing change covers parts 5 and 6, their screenshots, `upload-state.json` and this ledger. It includes non-Markdown files, so all six reviews applied. `test-review`, `coverage-review`, `documentation-review` and `test-modernization-skill` were done manually against the AGENTS.md descriptions, as before.

| Required skill | Outcome |
| --- | --- |
| code-review | Skill run at low effort on `main...HEAD` before the merge, then again on `origin/main...HEAD` after it: no findings. The builder is `main`'s, reviewed in the follow-up entry above. |
| test-review (manual) | No findings. Tests are `main`'s, unchanged. All blog tool tests and all tooling tests pass (`python3 -B -m unittest discover -s sh-scripts/tests -p 'test_*.py'`). |
| coverage-review (manual) | No findings. `main`'s builder converts the kept posts: 8 posts, 48 diagrams, 4 screenshots. Every image the HTML references is in `upload-state.json`, and every recorded image is referenced. No measured coverage is claimed. |
| documentation-review (manual) | [R155](#r155) found and closed (already fixed on `main`). The alt text and captions match each screenshot. The part 6 summary no longer claims 13 measures and four tiles, which the screenshot contradicts. Both screenshots and text show real CI and local results, as the posts describe. |
| test-modernization-skill (manual) | No tools, dependencies or versions changed in the outgoing diff. Limit: upstream documentation was not fetched. |
| security-review | Skill run on the pre-merge diff: no findings. The merge removes this branch's builder change in favour of `main`'s, which escapes alt text and restricts paths to `images/<part>/screenshot-<name>.png`. Each kept screenshot was inspected: demo account and synthetic tasks, CI totals and test counts only. They contain no personal details, credentials, commit hashes, run IDs or PR numbers. |

Verification: all 52 committed image hashes match `upload-state.json`. The HTML built from this merge matches the text of all eight live posts, apart from WordPress's curly quotes. Parts 5 and 6 are published and all four screenshots load from WordPress, so no upload was needed.

## Quality dashboard CSS readability review · December 11, 2026

Reviewed `24d5276..6d7ccc1` on `fix/quality-dashboard-css-diagnostics` (two commits) for [#80](https://github.com/ravs788/todo-solution/issues/80). The editor reported 174 problems in `quality-dashboard/dashboard.css`, all from the Salesforce SLDS extension, which this repository does not use. The commits disable that checker for this workspace and raise the dashboard's 10–11px text to 12px (R128).

`test-review`, `coverage-review`, `documentation-review` and `test-modernization-skill` are not installed in this session; following the user's earlier choice for this situation, they were done as manual reviews against the AGENTS.md descriptions. `code-review` and `security-review` ran as skills.

| Required skill | Outcome |
| --- | --- |
| code-review | Skill run at low effort on `main...fix/quality-dashboard-css-diagnostics`: no findings. |
| test-review (manual) | No test changes. Existing assertions do not depend on font sizes; the browser check's theme assertion compares computed table typography between themes, which the change keeps identical. |
| coverage-review (manual) | CSS-only and editor-setting change. Verified by the 115 Python tests (`python3 -B -m unittest discover -s sh-scripts/tests -p 'test_*.py'`), the dashboard browser check against regenerated synthetic fixtures served on loopback, and screenshots at 1440px and 390px with no horizontal overflow. Clearing of the editor diagnostics needs a window reload and was not observed in this session. |
| documentation-review (manual) | No documentation describes dashboard font sizes or editor extensions, so none needed updating. This entry and issue #80 record the change. |
| test-modernization-skill (manual) | No tools, dependencies or versions changed. Limit: upstream documentation was not fetched. |
| security-review | Skill run: no findings. The CSP style hash is recomputed from the stylesheet at render time and still excludes `unsafe-inline`; the edits add no `url()`, imports or dynamic content. The SLDS extension is a design-system linter, not security tooling. |

## Blog series retroactive review · December 11, 2026

Pull request #79 (commits `36b3410` and `5320691`) merged the blog series, its images and the WordPress tools in `docs/blog/` without the pre-push reviews this file requires. This review covers that merge and the follow-up fixes on `docs/blog-series-review`, `eec707e..HEAD`, tracked in [#81](https://github.com/ravs788/todo-solution/issues/81). Findings R129–R145 were all fixed on this branch.

`test-review`, `coverage-review`, `documentation-review` and `test-modernization-skill` are not installed in this session; following the user's earlier choice for this situation, they were done as manual reviews against the AGENTS.md descriptions. `code-review` and `security-review` ran as skills.

| Required skill | Outcome |
| --- | --- |
| code-review | Skill run at medium effort on pull request #79: R129–R137. After the fixes, run again on `main...docs/blog-series-review`: R140–R145, plus a reminder to record this review. All fixed. |
| test-review (manual) | New tests assert exact HTML, saved state and WordPress calls with a fake client, and fail against the merged tools (two by timeout). Found R139 (SIGALRM on Windows). |
| coverage-review (manual) | No tests existed (R138); 17 focused tests now cover the converter, series links, build failure and upload decisions. Not automated: `render_diagrams.cjs` (needs network and Chromium; run manually, 25 of 25 rendered) and the live XML-RPC client (`--check` sign-in run earlier the same day). Full Python suite: 132 tests pass. |
| documentation-review (manual) | `docs/blog/README.md` updated for alt comments, the pinned Mermaid build, hash-based re-upload and the tests; its links resolve. Posts contain no AI tool names or commit hashes, as the author requested. No email addresses in the blog files. |
| test-modernization-skill (manual) | Standard-library `unittest` and the repository's pinned Playwright only. Mermaid moved from a floating major to an exact pinned release with hash verification (R134). Limit: upstream documentation was not fetched. |
| security-review | Skill run over all of `docs/blog/` and the new test: no findings. Credentials stay in `~/.config/todo-blog/wordpress.env` (mode 600 enforced) and are never logged or committed; TLS verification is on; image paths come only from the builder's own output; the Mermaid download is hash-verified; uploads are limited to the configured blog. Low-confidence notes, not exploitable while only the owner writes posts: Markdown link URLs and stored series links are not scheme-filtered or quote-escaped, and the credentials permission check follows symlinks. |

Verification: generated post HTML for parts 1–3 is byte-identical to the published build, and all 25 committed image hashes match `upload-state.json`. Nothing was uploaded to WordPress.

## Issue-first workflow review · December 11, 2026

`documentation-review` checked the staged [repository workflow](../AGENTS.md#repository-workflow) and this review entry. The rule requires a new or existing GitHub issue with an outcome and acceptance criteria before implementing a feature or addressing an actionable review comment. The issue links complement the ledger's existing finding IDs and align with the contribution guide. No actionable findings. The Markdown-only exception applies. No application tests were run.

## Design-pattern branch pre-push review · December 11, 2026

Reviewed the outgoing range on `fix/design-pattern-review` from GitHub tip `26efba6` through `bb3471a` and the documentation commit containing this entry. The scope includes push ownership and reminder behavior, Undo restore receipts, same-account last-save-wins verification, local coverage import, and the move from per-commit to pre-push reviews. All six skills apply. No new actionable finding was identified in this pass.

| Skill | Outcome and verification |
| --- | --- |
| code-review | Traced deletion and restore replay through both React delete entry points and the owner-scoped SQLite transaction. Rechecked push transfer against the unique endpoint index, expiry cleanup against owner and keys, polling cancellation, and TRX attachment resolution. Startup creates the schema for a fresh process-local database. |
| test-review | Rechecked the assertions for concurrent restore replay, owner isolation, the consumed-key response, stale saves from two sign-ins, rejected push transfers, late reminder responses, and competing TRX attachments. Reused the prior run evidence for unchanged code and assertions. The saved logs record 158 passing C# tests, 204 passing Playwright tests, 226 passing Jest tests with one skip after the final UUID edit, and 115 passing tooling tests after the importer edit. |
| coverage-review | Mapped restore success and retry, browser ownership changes, fallback deduplication, stale field overwrites, and attachment precedence and containment to the existing regression evidence. The final UUID change has direct Jest assertions for format, reuse, and rotation. No fresh changed-line coverage, mutation run, or live push delivery verification was collected. |
| documentation-review | Checked the pre-push scope, Markdown-only exception, outgoing ledger update, and local anchors. Rechecked last-save-wins for submitted fields, restore receipt lifetime and HTTP 410, generic push notifications, and account-scoped registration against the implementation. |
| test-modernization-skill | The real SQLite provider and Playwright network interception exercise persistence and response-loss behavior. Route fetching predates the repository's Playwright 1.55.1 pin, and Testing Library's async queries fit the reminder assertions. No runner or version change is needed for this diff. [Playwright route fetching](https://playwright.dev/docs/api/class-route#route-fetch) · [Testing Library async queries](https://testing-library.com/docs/dom-testing-library/api-async/) · [EF Core transactions](https://learn.microsoft.com/en-us/ef/core/saving/transactions) |
| security-review | Rechecked authenticated owner scope, parameterized SQLite updates and transfer conditions, generic notification payloads, and resolved path containment for local report imports. The outgoing commits contain no dependency, credential, CI permission, or artifact publication changes. No fresh advisory scan or hosted run was performed. [SQLite UPSERT](https://www.sqlite.org/lang_upsert.html) · [EF Core SQL guidance](https://learn.microsoft.com/en-us/ef/core/querying/sql-queries) |

## Small-commit workflow review · December 11, 2026

Scope on `fix/design-pattern-review` at `a2439b2` covers the [repository commit rules](../AGENTS.md#repository-workflow) and this review record. The documentation review confirmed that the rule calls for one clear purpose per commit, reviewable steps for larger work, and staged changes limited to that purpose. It aligned with the [contribution guide](CONTRIBUTING.md) and the per-commit review requirements in effect at the time. No actionable findings. The Markdown-only exception applied. No runtime tests were needed for the workflow wording.

## Generated artifact ignore backport review · December 10, 2026

Scope: `.gitignore` and this review record on `main` at `2b4150b`. Switching from the SPA feature branch exposed 64 generated files under `artifacts/spa/`; the root ignore rule existed only in the unmerged `fix/spa-production-hosting` commit `cb7fa9b`. Apply that same `/artifacts/` rule here without importing the hosting implementation. No generated files are deleted or committed. This records the existing artifact-ignore work rather than creating a duplicate finding; existing ledger findings/statuses are unchanged.

| Required skill | Outcome |
| --- | --- |
| code-review | Exact staged rule is anchored to the root deployment directory; no app/build/runtime behavior changes. No additional finding. |
| test-review | No test code changes. Git ignore checks verify the requested behavior; no browser/native suite needed. |
| coverage-review | All 64 existing generated files are ignored and none are tracked. Representative backend/frontend source and setup documentation remain unignored. No measured coverage claim. |
| documentation-review | This record distinguishes the main-branch ignore backport from the still-unmerged SPA implementation. No deployment/setup instructions changed. |
| test-modernization-skill | December 10 live [Git ignore documentation](https://git-scm.com/docs/gitignore) confirms shared root/directory pattern semantics. Retain current tooling; no framework/runtime migration applicable. |
| security-review | Only generated deployment output is excluded; no secrets, source permissions, dependencies or artifact publication changed. Ignore rules do not remove tracked files: confirmed no artifact files tracked. No advisory scan needed for this rule-only change. |

CRLF-aware staged whitespace checks pass. Commit locally; no push.

## Repository improvement pre-push review · December 11, 2026

Reviewed the outgoing changes from GitHub `main` at `8a7d14d` through the local issue-link commit `39a0aa0` and the managed database isolation correction in this commit. The scope includes the managed Playwright trial, SQLite storage and migrations, signing identity continuity, Todo list and push recovery, the OpenAPI pilot, CI report fingerprints, and related documentation.

| Skill | Outcome and verification |
| --- | --- |
| code-review | Traced data store selection and migration, key validation before database writes, list response and rollback guards, push registration, and OpenAPI response metadata. Fixed inherited SQLite configuration for the Playwright-owned backend under R114. Explicit external hosts still bypass the managed process. |
| test-review | Rechecked assertions for restart persistence, key rotation, unrelated database rejection, stale reads and reorder rollback, expired push registrations, and observed API response formats. Ran the managed backend command with a disposable file path in its environment. Headed Playwright confirmed both fixture logins and the file remained byte-for-byte unchanged. Closed the browser and host. The existing Playwright-managed lifecycle results and focused native/Jest/contract evidence remain recorded under their findings. |
| coverage-review | Mapped the changed behavior to R111, R114, R122, R123, and R125. Reused the focused lifecycle and browser results where the implementation and assertions still match. The new isolation check covers the inherited path and seeded login. No fresh measured coverage, full regression, or live provider delivery was collected. |
| documentation-review | Checked managed versus external service instructions, Production file and signing-key prerequisites, the hosted comparison steps, and the issue links for all outstanding entries. Hosted checks, Windows execution, and the live push verification remain outstanding. |
| test-modernization-skill | Checked the pinned Playwright 1.55.1 managed configuration against Playwright's process and environment documentation. Checked the EF migration approach against Microsoft's startup migration guidance. Single-host migration and bounded smoke coverage fit this trial. Keep the existing acceptance jobs until R114 is verified. [Playwright web server](https://playwright.dev/docs/test-webserver) · [EF Core migration guidance](https://learn.microsoft.com/en-us/ef/core/managing-schemas/migrations/applying) |
| security-review | Reviewed storage selection, JWT/VAPID configuration, and the read-only smoke workflow's checkout credentials and artifact paths. The package patch under R126 and the outstanding runtime update under R127 are separate. Verified the exact two backend manifest fingerprints accepted by the dashboard. R57 still lacks approved evidence for the remaining configured-registry advisories. No private audit or hosted deployment scan ran. [Microsoft runtime advisory](https://github.com/advisories/GHSA-jhxf-6qff-p2jg) |

Actionlint and the CRLF-aware diff check passed. The managed backend isolation change was verified through its configured launch command and headed HTTP checks. No new full-suite run or hosted trial was performed.

**Issue tracking documentation review · December 11, 2026** — `documentation-review` checked the staged issue links and R57/R67 evidence updates. All 17 issue links match the open and pending finding IDs, and the report and advisory notes retain their verification limits. The Markdown-only exception applies to this commit. No application tests were rerun.

## Repository improvement finding details

See the [repository improvement plan](plans/repository-improvement-plan.md) for implementation order, completion criteria, and when to revisit accepted trade-offs.

### Repository improvement findings · December 11, 2026

<a id="r111"></a>
#### R111. Host restarts erase application data and signing identities

- **Priority/status** — P2, open. Development and single-host Production file mode are verified locally, including migration, restore, and configured JWT and VAPID continuity. Live push delivery verification is pending.
- **Evidence and impact** — The backend builds a process-local SQLite connection with `SqliteOpenMode.Memory` and generates JWT and VAPID identities at startup. Restarting erases users, Todos, tags, subscriptions, and reminder state. Previously issued sessions and browser push registrations also become unusable. This limits use beyond disposable environments. [Backend startup](../todo-backend/src/TodoBackend.Api/Program.cs) · [Data lifecycle](../README.md#data-and-supported-features) · [Earlier runtime decision](#c04-runtime-scope-adjustment--december-9-2026)
- **Action and acceptance** — Evaluate opt-in file-backed SQLite for local and demo runs and an external EF Core provider such as PostgreSQL or SQL Server for shared deployments. Verify that users, Todos, and tags survive a restart and that tests still get isolated in-memory databases. Define secure storage and rotation for the actual JWT signing key and VAPID key pair. Where continuity is supported, verify that an unexpired token and existing push subscription still work after restart. Evaluate ASP.NET Core Data Protection for protecting stored key material and a secrets store for provisioning it.
- **Development file verification** — Headed Playwright CLI created a Todo with a tag and priority, then reopened the same file in a separate .NET process with seeding disabled. The account could sign in and read the same Todo and tag. The old JWT was rejected and the VAPID key changed. A third process using default in-memory storage saw none of that Todo data. The browser and test hosts were closed. [Local storage setup](GETTING_STARTED.md#keep-local-data-across-restarts)
- **CI regression** — The existing .NET suite now includes a restart case that writes to a temporary file, signs in again on a second host with seeding disabled, and checks the saved Todo and tag. Both hosts are disposed and the temporary directory is deleted after the case. Hosted verification awaits a branch push. [Lifecycle tests](../todo-backend/tests/TodoBackend.Tests/FinalLifecycleTests.cs)
- **Migration and restore verification** — Ten focused xUnit lifecycle tests passed, including fresh file creation, adoption of the initial schema, rejection of an unrelated schema, and default memory isolation. Headed Playwright verified that a restored copy of the original Development file retained its account, Todo, tag, and priority after adoption. The original file remained without migration history. No hosted run occurred. [Migration startup](../todo-backend/src/TodoBackend.Api/Data/TodoDatabaseSchema.cs)
- **JWT continuity verification** — Two independent hosts reopened the same database. With the same configured key, the original JWT remained valid. With a replacement key, the original JWT was rejected and a fresh login succeeded. Malformed, undersized, and blank keys failed startup before the database file was created. All 34 focused authentication and lifecycle tests passed. The existing expiry and generated-key isolation tests also passed. [JWT key setup](GETTING_STARTED.md#keep-login-sessions-across-restarts)
- **VAPID continuity verification** — Two independent hosts used the same configured VAPID pair and database. The restarted host published the same public key, returned the existing subscription to its owner, and used that key in the request to a fake push transport. Missing, malformed, or mismatched keys and an invalid subject failed startup before a database file was created. All 48 focused push, reminder, and lifecycle tests passed. No live push-provider delivery was exercised. [VAPID key setup](GETTING_STARTED.md#keep-browser-push-across-restarts)
- **Production storage verification** — All 38 focused .NET tests passed. Production accepts a new file or one initialized by this application in Production, rejects marked and older unmarked seeded Development files, and requires stable signing keys as appropriate for the reminder configuration. Headed Playwright used two separate loopback processes in Production mode. The second process accepted the original JWT and returned the persisted Todo and tag. The browser and processes were closed. No hosted deployment or real push delivery was exercised. [Production storage setup](GETTING_STARTED.md#configure-single-host-production-storage)
- **Live push verification attempt (December 11, 2026)** — Two isolated headed Chrome runs failed to complete enrollment against a local Production-mode host. On retry, Chrome reported a secure context, granted notifications, and an active service worker, but the browser had no subscription and the SQLite subscription table was empty. The cause of the enrollment failure remains unconfirmed. Both browser sessions and test hosts were closed. Live delivery after restart remains open. To close it, enroll a real browser, restart with the same database and VAPID identity, and verify that a reminder arrives on the original subscription.

**Documentation-only commit review · December 11, 2026** — `documentation-review` checked the staged R111 evidence and acceptance criteria in `docs/REVIEW.md` against the saved headed Chrome output, both SQLite subscription counts, and the documented VAPID setup. No actionable documentation findings. The Markdown-only exception applies. No tests were rerun for this commit. Live provider delivery and the cause of the enrollment failure remain unverified.

<a id="r112"></a>
#### R112. Platform launchers duplicate task orchestration

- **Tracking** — Follow-up moved to [GitHub issue #67](https://github.com/ravs788/todo-solution/issues/67).
- **Status at review** — P3, open.
- **Evidence and impact** — `sh-scripts/` and `bat-scripts/` maintain paired launchers, with additional platform helpers under `scripts/`. The paired inventory catches missing counterparts. Changes to environment setup, arguments, or exit handling can still require synchronized edits. [Launcher inventory](SCRIPTS.md) · [Platform parity finding](#r73)
- **Action and acceptance** — Evaluate a shared task runner, such as npm scripts backed by Node or a cross-platform PowerShell CLI. Consolidate one representative task and verify argument forwarding, environment setup, and exit codes on Windows and a Unix-like platform. Document the canonical entry point and any compatibility wrappers.

<a id="r113"></a>
#### R113. The root README buries setup in operational and historical detail

- **Priority/status** — P3, closed locally in `da0b8b2`.
- **Evidence and impact** — The README combines quickstart and architecture with Java rollback instructions, a single-spec ordering recipe, and the flaky-gate pilot. This makes first-run instructions harder to scan. [Root README](../README.md)
- **Action and acceptance** — Keep prerequisites, startup, architecture, and the basic test entry points in the README. Move detailed Playwright recipes and migration rollback instructions to the relevant guides under `docs/`. Verify that setup commands remain runnable and that links lead to the relocated material.
- **Verification** — The root setup and basic test commands match their previous versions. The focused recipes, flaky-gate commands, and Java archive instructions remain available in the linked guides. Verified command text and local anchors without executing the application suites. The final quickstart check with a self-starting Playwright launcher belongs to [R114](#r114).

<a id="r114"></a>
#### R114. Playwright relies on separately managed app processes

- **Priority/status** — P3, implemented pending verification. Managed local API and desktop UI runs are verified. Open the hosted HTML reports to finish verification.
- **Evidence and impact** — The local launcher expects an already running frontend and seeded backend, and Playwright's global setup checks fixture login. CI already starts and stops its own preview apps in separate workflow steps. Local contributors must coordinate startup, and the two environments maintain different lifecycle paths. [Local test instructions](../README.md#tests) · [Playwright config](../tests-e2e/playwright.config.ts) · [CI workflow](../.github/workflows/reusable-test-template.yml)
- **Action and acceptance** — Evaluate Playwright's `webServer` configuration for a managed local and CI mode. Consider .NET Aspire or Docker Compose if the same orchestration also needs to serve day-to-day development or additional dependencies. Verify that one command from a clean checkout with dependencies installed starts the required services, waits for readiness and seeded login, and tears down only its own processes after success or failure. Preserve explicit URL overrides for externally managed environments and verify that API-only runs do not need the frontend. [Playwright web server guidance](https://playwright.dev/docs/test-webserver)
- **Local API verification** — With the headed Playwright Test runner, one existing Todo API case passed using the managed seeded host. The launcher released its port after success and after an intentional assertion failure. A separate occupied-port check refused to start and preserved the existing listener. The same API case passed with an explicit URL to an independently started seeded host, which remained healthy after Playwright exited. The checks ran on macOS without a frontend. [Managed API command](../tests-e2e/README.md#api-tests-with-a-managed-backend)
- **Local UI verification** — The headed desktop login test passed with the managed React frontend and seeded backend. Both ports were released after the run. With the frontend port occupied, Playwright stopped the backend it had started and preserved the existing frontend-port listener. [Managed UI command](../tests-e2e/README.md#ui-tests-with-managed-services)
- **CI trial** — The separate trial selects the existing `@smoke` cases, enables service output, and uploads reports under its own artifact names. Actionlint passed. Local headed runs with `CI=true` discovered the same cases as the standard launcher and passed one API and one UI case. Both produced JSON, JUnit, HTML, and startup output, and released their ports. Compare the workflows on the same pull request before switching the existing acceptance jobs. [Trial workflow](../.github/workflows/managed-playwright-trial.yml)
- **Hosted comparison (December 16, 2026)** — Both workflows ran at `332606d`. The JSON and JUnit reports match for one passing API case and one passing UI case in each workflow, with no skipped, failed, or flaky cases. Both managed jobs started the seeded API. Only the managed UI job started the frontend. Both workflows uploaded HTML reports. [Managed trial](https://github.com/ravs788/todo-solution/actions/runs/48803579567) · [PR Smoke Suite](https://github.com/ravs788/todo-solution/actions/runs/48803579406)
- **Documentation-only commit review (December 11, 2026)** — `documentation-review` checked the staged comparison checklist, plan status, and R114 record against the PR workflow triggers, smoke filters, artifact names, logs, and documentation-only skip condition. Local links resolve. No actionable findings. The Markdown-only exception applies. No tests were rerun and hosted comparison remains pending. [Hosted smoke comparison](../tests-e2e/README.md#compare-the-hosted-smoke-runs)
- **Pre-push correction (December 11, 2026)** — P2, fixed locally within R114. Playwright inherits the launcher environment. A developer's `Database__FilePath` could point the managed seeded process at their persistent SQLite file. The managed command now explicitly clears that setting with a command-line override. External API overrides continue to use the explicitly selected host. [Managed Playwright config](../tests-e2e/playwright.managed.config.ts)

<a id="r115"></a>
#### R115. GitHub description, topics, and license

- **Priority/status** — P3, implemented locally. GitHub license detection is pending.
- **Evidence and impact** — The initial review found an empty description, no topics, and no detected license. GitHub now shows the description and all four topics (`dotnet`, `react`, `playwright`, and `qa-automation`). [GitHub repository](https://github.com/ravs788/todo-solution)
- **Action and acceptance** — Add a short description and relevant topics. Place the approved license at the repository root and confirm GitHub detects it after publication.
- **Verification** — The local root license uses ISC, matching the private frontend package's existing declaration. The root README links to it, and the notice uses Ravi Shankar, the repository's configured Git author name. GitHub description and topics were previously verified. License detection awaits publication. [Root license](../LICENSE)

<a id="r116"></a>
#### R116. Reminder delivery can repeat after an interrupted send

- **Tracking** — Follow-up moved to [GitHub issue #70](https://github.com/ravs788/todo-solution/issues/70).
- **Status at review** — P2, open for deployments that need stronger delivery guarantees or multiple active workers. Single-host Production guidance documents best-effort delivery and possible duplicates after restart.
- **Evidence and impact** — The worker uses a 30-second `PeriodicTimer` and creates an async scope per tick. The processor records the outcome after the external push call. With file-backed SQLite, a crash after provider acceptance and before the outcome is written can leave a delivery eligible for replay. In-memory databases lose pending work when the host restarts. [Worker](../todo-backend/src/TodoBackend.Api/BackgroundServices/ReminderWorker.cs) · [Processor](../todo-backend/src/TodoBackend.Api/BackgroundServices/ReminderProcessor.cs)
- **Action and acceptance** — If multiple active workers or stronger recovery guarantees become a requirement, evaluate transactional outbox records with a stable delivery ID, atomic claims, and expiring leases. Verify simultaneous claims, reclaim after a worker crash, stale completion after a reminder edit, and best-effort duplicate suppression where supported. Exactly-once delivery also requires the provider to honor the idempotency key. [Persistence details](#r111)
- **Documentation-only commit review (December 11, 2026)** — `documentation-review` checked the staged R116 changes in `GETTING_STARTED.md`, `REVIEW.md`, and `plans/repository-improvement-plan.md`. Traced the scan of pending reminders, provider call, and subsequent SQLite update, and verified the local cross-references. Updated the finding to reflect the existing file-backed mode and the plan's revisit criteria. No remaining actionable documentation findings. The Markdown-only exception applies. No runtime or live provider tests were run. [Production storage setup](GETTING_STARTED.md#configure-single-host-production-storage)

<a id="r117"></a>
#### R117. Reordering sends the full list and can overwrite another session’s order

- **Tracking** — Follow-up moved to [GitHub issue #71](https://github.com/ravs788/todo-solution/issues/71).
- **Status at review** — P3, open.
- **Evidence and impact** — The drag handler submits all visible-order IDs. The service loads the owner's list, validates ownership, and recomputes sort positions within a transaction. Two sessions can submit conflicting snapshots, and a later order can replace an earlier one. [Drag handler](../todo-frontend/src/components/TodoList.js) · [Reorder service](../todo-backend/src/TodoBackend.Api/Features/Todos/TodoService.cs)
- **Action and acceptance** — Evaluate a move-by-neighbor contract with fractional position keys or LexoRank and an application-managed order version if stale reorder detection is required. Verify same-account concurrent moves, preserved pagination and untouched items, key collisions and rebalancing. Measure rows written on ordinary moves. Preserve the chosen last-save-wins policy for submitted Todo edit fields and the existing version guard for reminder completion. [EF Core concurrency guidance](https://learn.microsoft.com/en-us/ef/core/saving/concurrency)

<a id="r118"></a>
#### R118. Define a safe feature boundary for password recovery

- **Tracking** — Follow-up moved to [GitHub issue #72](https://github.com/ravs788/todo-solution/issues/72).
- **Status at review** — P3, open as a design follow-up. C11 remains deferred.
- **Evidence and impact** — The UI exposes an unavailable screen and the backend has no recovery workflow. If recovery is approved later, independently enabled UI and API paths could give users inconsistent behavior. [Unavailable UI](../todo-frontend/src/components/RecoveryUnavailable.js) · [Security boundaries](SECURITY.md) · [Historical recovery finding](#r1)
- **Action and acceptance** — When C11 is authorized, evaluate a default-off configuration flag shared by UI and API behavior, an isolated recovery feature, and a pluggable server-side email sender. Verify the disabled state, enumeration-resistant responses, token expiry and single use, and local delivery through a test email sink before enabling the feature.

<a id="r119"></a>
#### R119. Review Web Push retry policy and transient failure handling

- **Tracking** — Follow-up moved to [GitHub issue #73](https://github.com/ravs788/todo-solution/issues/73).
- **Status at review** — P3, open.
- **Evidence and impact** — The processor persists a three-attempt retry budget and backoff. The sender distinguishes expired subscriptions from retryable failures, and expired subscriptions are removed. The design feedback proposes jitter and resilience policies to handle transient provider failures at scale. [Retry processor](../todo-backend/src/TodoBackend.Api/BackgroundServices/ReminderProcessor.cs) · [Sender](../todo-backend/src/TodoBackend.Api/Features/Push/WebPushSender.cs)
- **Action and acceptance** — Compare the existing scheduled retry policy with bounded jitter or a Polly pipeline for transient provider failures. Keep expired endpoints terminal and prevent nested retry policies from multiplying attempts. Verify transient recovery, terminal expiry, cancellation, and the total retry budget with controlled time and a fake sender.

<a id="r120"></a>
#### R120. Review reusable authorization policies across feature routes

- **Tracking** — Follow-up moved to [GitHub issue #74](https://github.com/ravs788/todo-solution/issues/74).
- **Status at review** — P3, open as a maintainability assessment.
- **Evidence and impact** — The bearer handler reloads active account status, Admin requires the ADMIN role declaratively, and Todo and push operations scope data access to the authenticated owner. New routes must compose these checks consistently. [Bearer handler](../todo-backend/src/TodoBackend.Api/Features/Auth/DatabaseBearerHandler.cs) · [Admin controller](../todo-backend/src/TodoBackend.Api/Features/Admin/AdminController.cs) · [Ownership boundaries](ARCHITECTURE.md)
- **Action and acceptance** — Evaluate named policies and resource-based handlers where they remove repeated decisions. Retain owner-scoped database queries and verify unchanged denial behavior for anonymous, pending, regular, and cross-owner callers, including account status changes after sign-in.

<a id="r121"></a>
#### R121. Dynamic test scenarios repeat fixture setup

- **Tracking** — Follow-up moved to [GitHub issue #75](https://github.com/ravs788/todo-solution/issues/75).
- **Status at review** — P3, open.
- **Evidence and impact** — The repository shares seeded account definitions, while dynamic C# HTTP and Playwright ordering scenarios construct their own request data. Similar setup can drift as required fields change. [Playwright account fixture](../tests-e2e/fixtures/accounts.ts) · [Ordering scenario](../tests-e2e/ui-tests/todo-drag-drop.spec.ts) · [Native HTTP scenarios](../todo-backend/tests/TodoBackend.Tests/TodoHttpTests.cs)
- **Action and acceptance** — Pilot fluent builders or named fixture factories where setup actually repeats. Verify that purpose-specific data, unique ownership, invalid-input overrides, cleanup, and meaningful assertions stay explicit in representative C# and TypeScript cases.

<a id="r122"></a>
#### R122. Todo list snapshots and optimistic mutations need a shared reconciliation rule

- **Priority/status** — P3, closed locally.
- **Evidence and impact** — Undo and Redo already use command objects and serialize history actions. Drag reordering applies an optimistic list snapshot and restores the previous snapshot on failure. Reads and other mutations can complete on different timelines, making the list's response and rollback rules important when actions overlap. [History manager](../todo-frontend/src/hooks/useHistory.js) · [Todo list](../todo-frontend/src/components/TodoList.js)
- **Action and acceptance** — Evaluate a shared mutation reconciliation path with the existing state model or a server-state cache such as TanStack Query or SWR. Keep history and other UI state session-scoped. Verify that delayed reads and failed reorders cannot overwrite a newer successful mutation, that rapid Undo/Redo remains ordered, and that a sign-out discards pending updates. [Related ordering issue](#r117)
- **Verification** — Three regression cases failed before the fix and passed afterward. The list now queues refreshes during inline writes, rejects list results superseded by a mutation, and avoids rolling back a newer history update. A session-switch check verifies an old reorder failure cannot update the new workspace. All 84 focused Jest tests passed. Headed Chrome held a reorder request, restored a task using Undo against the local API, and verified that the visible list matched server order after the forced failure. Same-account ordering across independent sessions remains tracked under R117.

<a id="r123"></a>
#### R123. Recover browser push registration after identity or subscription changes

- **Priority/status** — P3, closed locally for user-initiated recovery.
- **Evidence and impact** — The browser subscription can survive a backend restart that changes the VAPID key and drops the server registration. Settings checks the account registration when it loads. Delivery-side expiry and authentication failures also require different recovery actions. [Push settings hook](../todo-frontend/src/hooks/usePushNotifications.js) · [Service worker](../todo-frontend/public/sw.js) · [Account ownership finding](#r104)
- **Action and acceptance** — Keep recovery tied to an explicit action in the signed-in workspace. Settings checks expiry, ownership, and the current VAPID key when the browser exposes its key. Reconnect replaces the browser subscription even if its server key still matches, while Enable can reuse a valid subscription. A 401 prompts the user to sign in again before changing the browser subscription. This path works without relying on the service worker's `pushsubscriptionchange` event. [Browser event support](https://developer.mozilla.org/en-US/docs/Web/API/ServiceWorkerGlobalScope/pushsubscriptionchange_event)
- **Verification** — All 36 focused Jest tests passed. They cover expired and mismatched subscriptions, same-key replacement, an expired session, and a session switch during the browser lookup. In headed Chrome, Settings showed Disabled when a simulated browser subscription used an old VAPID key, replaced it once on Reconnect, and the actual local API saved the new endpoint. Live push-provider delivery remains unverified. The test browser and app processes were closed.

<a id="r124"></a>
#### R124. Playwright parallelism depends on account isolation

- **Tracking** — Follow-up moved to [GitHub issue #76](https://github.com/ravs788/todo-solution/issues/76).
- **Status at review** — P3, open.
- **Evidence and impact** — The API project is pinned to one worker and CI passes `--workers=1`; the general local configuration permits three workers. Unique Todo names help cleanup, while shared accounts can still expose account-wide state such as list order. [Playwright config](../tests-e2e/playwright.config.ts) · [CI workflow](../.github/workflows/reusable-test-template.yml)
- **Action and acceptance** — Pilot parallel workers for state-mutating tests with worker-scoped accounts and per-test record ownership. Verify retries, cleanup, and independent execution across worker slots, and compare duration and failures with the serial baseline. [Playwright worker-scoped authentication](https://playwright.dev/docs/auth#moderate-one-account-per-parallel-worker)

<a id="r125"></a>
#### R125. OpenAPI does not cover all response contracts

- **Priority/status** — P3, pilot complete locally for Todo lookup and creation.
- **Evidence and impact** — Startup already configures Problem Details and generates OpenAPI. Controller actions can return several status codes and body formats without corresponding response metadata, so generated contracts can omit responses the application returns. [OpenAPI configuration](../todo-backend/src/TodoBackend.Api/Program.cs) · [Representative Todo controller](../todo-backend/src/TodoBackend.Api/Features/Todos/TodoController.cs)
- **Action and acceptance** — Pilot explicit response schemas and RFC 9457 error payloads on representative endpoints. Use controller response metadata or typed results if a Minimal API is justified. Add Playwright checks comparing observed status, media type, and body shape with the generated document, while retaining behavioral assertions and accounting for existing clients. [RFC 9457](https://www.rfc-editor.org/rfc/rfc9457.html)
- **Verification** — Added response metadata for Todo lookup and creation. The first generated document showed that MVC retained the legacy string schema for HTTP 400 but omitted the Problem Details media type. A Todo-create operation transformer adds that media type and leaves runtime responses intact. Two headed Playwright contract cases and five existing Todo API tests passed. The contract checks cover success, 403, hidden cross-owner records (404), HTTP 400 validation and legacy strings, and consumed restore keys (410). The rest of the API and hosted CI are outside this pilot’s verification. [Focused check command](../tests-e2e/README.md#todo-api-contract-pilot)

<a id="r126"></a>
#### R126. Authentication dependencies resolve an affected cryptography package

- **Priority/status** — P2, fixed locally December 11, 2026.
- **Evidence and impact** — NuGet reported NU1903 for `Microsoft.Bcl.Cryptography` 10.0.2 during migration tooling setup. The existing JWT dependency chain already resolved this version, which falls in the advisory's denial-of-service range. [GitHub advisory](https://github.com/advisories/GHSA-jhxf-6qff-p2jg)
- **Action and acceptance** — Pin the package to the first patched 10.0.x version, retain the existing JWT API, and verify that the direct and transitive references resolve to the patched version. `dotnet nuget why` confirmed 10.0.16, the build completed without warnings, and the focused lifecycle tests passed, including login after restart. The CI report policy retains earlier fingerprints and adds the exact new package and tool manifest fingerprints. [Package versions](../todo-backend/Directory.Packages.props) · [Report policy](../quality-dashboard/ci-policy.json)

<a id="r127"></a>
#### R127. The .NET SDK pin still selects an affected runtime

- **Tracking** — Follow-up moved to [GitHub issue #77](https://github.com/ravs788/todo-solution/issues/77).
- **Status at review** — P2, open. The standalone package update is tracked separately in [R126](#r126).
- **Evidence and impact** — `global.json` pins SDK 10.0.404, and the inspected local SDK supplies runtime 10.0.15. Microsoft's advisory identifies runtime 10.0.16 as patched for CVE-2026-128145 and ships it with SDK 10.0.405. Actual deployment runtimes were not inspected. [SDK pin](../todo-backend/global.json) · [Microsoft advisory](https://github.com/advisories/GHSA-jhxf-6qff-p2jg) · [.NET 10 downloads](https://dotnet.microsoft.com/en-us/download/dotnet/10.0)
- **Action and acceptance** — Advance the SDK pin to a patched .NET 10 SDK. Verify hosted startup on runtime 10.0.16 or newer, update affected report provenance, and verify the actual runtime on deployed hosts. Rebuild any affected self-contained distributions. [GitHub issue #77](https://github.com/ravs788/todo-solution/issues/77)

## Six-skill review · December 9, 2026

The review covered the clean working tree at `ff14caa`, with extra attention to the drag-and-drop merge. Evidence came from static inspection of source, configuration, tests, CI, documentation and the checked-in Jest result, plus published vendor guidance. Headed Playwright CLI and Maven were unavailable, and neither local app port was listening. Runtime behavior, live deployment settings and dependency advisory scans remain unverified.

| Skill | Outcome |
|---|---|
| Code review | Traced JWT handling, todo ordering and the workflow exit status. See [R4](#r4), [R5](#r5) and [R6](#r6). |
| Security review | Found authorization, recovery and credential defects. See [R1](#r1), [R2](#r2) and [R3](#r3). |
| Documentation review | Checked the SQL Server instructions and the drag-and-drop test command against the repository. See [R4](#r4) and [R7](#r7). |
| Test review | Found an approval assertion that can pass without exercising approval, and password cases coupled by shared state. See [R8](#r8). |
| Coverage review | Found browser, ordering edge case and authentication scenario gaps. Measured line and branch coverage was unavailable. See [R5](#r5), [R7](#r7), [R8](#r8) and [R9](#r9). |
| Test modernization | Retain JUnit, React Testing Library and Playwright. Fix the smoke gate and test isolation first, then improve install and coverage reproducibility and pilot runtime upgrades. See [R9](#r9) through [R13](#r13). |

## Fix verification · December 9, 2026

Verified the uncommitted fixes on `main` based on `ff14caa`. Maven 3.9.9 packaged the backend and compiled the test sources on Java 21 with `-DskipTests`. Runtime checks used headed Chrome through Playwright CLI against disposable loopback instances. The test browser and both backend processes were closed after verification.

| Item | Evidence | Status |
|---|---|---|
| [R2](#r2) | Both user-list routes and approval returned `403` for anonymous and regular users and `200` for admins. Both lists omitted password fields. Denied approvals left the fixture pending, and successful admin approval persisted the active status. | Closed with local runtime evidence. |
| [R4](#r4) | Login, authenticated todo creation and listing, and user isolation passed under the H2 profile and under the base configuration with only the datasource and dialect replaced by H2 settings. Anonymous lists returned `403`. | SQL Server verification pending. |
| [R6](#r6) | Workflow YAML and Bash syntax passed. A shell dry run with a stand-in for the Playwright command showed that a failing tagged run selected only the smoke suite and propagated exit `23`. Passing tagged and unfiltered runs each selected one suite and propagated exit `0`. | GitHub Actions execution pending. |

## Commit review · December 9, 2026

Reviewed the staged changes on `review-fixes-r2-r4-r6` against `ff14caa`. The scope includes the admin authorization and response changes, the JWT configuration and README, the admin integration case, the Playwright workflow, this ledger, the addition of `AGENTS.md`, and the removal of `.clinerules` and the old migration plan.

| Skill | Outcome |
|---|---|
| Code review | The route matchers protect the admin and auth approval groups. The Admin UI sends a bearer token and uses fields retained by the summary response. The base profile enables the same JWT filter as H2. |
| Test review | The added integration case creates its own pending, regular and admin users in a reset H2 context. It checks denied and allowed calls, password omission and persisted approval. The existing R8 findings remain separate. |
| Coverage review | The case covers the admin list and approval paths and checks the denied requests leave approval unchanged. SQL Server and hosted workflow execution remain pending. No measured coverage was collected for this snapshot. |
| Documentation review | The README default matches both property files. No tracked references to the removed migration-plan path were found. The repository instructions link to this ledger. |
| Test modernization | Keep the existing Playwright runner for R6. The explicit conditional invokes one suite and propagates its exit code. The pinned Playwright range supports the grep option. [Playwright CLI](https://playwright.dev/docs/test-cli) · [GitHub Actions workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax) |
| Security review | The admin URL rules enforce the role with JWT enabled and deny access when it is disabled. The response DTO omits the credential field. The workflow reads the filter through a quoted environment variable. No dependency advisory scan or deployment audit was performed. |

The staged whitespace check passed with the existing CRLF convention. This review reused the recorded local build, headed Playwright and shell dry-run evidence above. No suites were rerun for the commit review.

## Frontend startup commit review · December 9, 2026

Reviewed the frontend package manifest and lockfile against `85d3ae6`. The change removes the unused self-dependency and restores the optional macOS `fsevents` entry required by npm. The generated Jest report remains local.

| Skill | Outcome |
|---|---|
| Code review | No frontend source imports the self-dependency. The manifest agrees with the lockfile and the startup script still invokes the installed `react-app-rewired` binary. |
| Test review | The existing Jest suites ran with the repaired dependency tree. The headed startup check verified that the login form rendered. |
| Coverage review | A clean npm install and browser startup directly exercised the repaired path. No coverage report was produced. Playwright E2E was outside this run. |
| Documentation review | The README’s dependency installation and startup flow still applies. The repository’s shell script covers Maven and Jest. |
| Test modernization | `npm ci` verified the lockfile without rewriting it. The existing CI migration remains tracked in [R10](#r10). [npm clean-install documentation](https://docs.npmjs.com/cli/commands/npm-ci/) |
| Security review | The restored optional entry has a pinned version and integrity hash and adds no private registry URL. Existing third-party lockfile entries are unchanged. No dependency advisory scan was run. |

Reused verification against the same package files on macOS with Node 26 and npm 11. A clean install succeeded, webpack compiled, and headed Chrome rendered the login form. The isolated `run_all_tests.sh` run passed with 114 backend and 184 frontend tests, with one skip in each. The startup check did not exercise backend login.

## Generated Jest report commit review · December 9, 2026

Reviewed the removal of `todo-frontend/test-results/junit.xml` from Git tracking against `6807be4`. The existing `.gitignore` rule covers the path and the local report remains on disk.

| Skill | Outcome |
|---|---|
| Code review | The staged deletion removes generated output. The Jest reporter and CI artifact upload still use the same output directory. |
| Test review | Test definitions, assertions, and runner settings were inspected for impact and remain unchanged. |
| Coverage review | The removed JUnit report contained test results. The open line and branch coverage gap remains tracked in [R9](#r9). |
| Documentation review | The R9 evidence now links to the report in the prior commit. |
| Test modernization | Retain the CI artifact upload for reports produced during each run. [GitHub Actions workflow artifacts](https://docs.github.com/en/actions/concepts/workflows-and-actions/workflow-artifacts) |
| Security review | The staged changes add no test data, dependencies, credentials or artifact access changes. No advisory scan was needed for this scope. |

Git confirmed that the local file is ignored and no longer staged as content. No suites were rerun because report generation and test execution are unaffected.

## Ubuntu runner commit review · December 9, 2026

Reviewed the shared workflow runner change against `bd2f5a3`. Both the pull-request smoke workflow and the merge regression workflow call the shared job.

| Skill | Outcome |
|---|---|
| Code review | The runner pin applies before the browser dependency install and keeps both callers on the same OS. See [R14](#r14). |
| Test review | Suite selection, test definitions and assertions are unchanged. Parsed the workflow YAML and verified both caller paths. |
| Coverage review | The suites are unchanged. A GitHub Actions run is needed to verify browser installation and that Playwright reaches execution. |
| Documentation review | The workflow comment matches the locked Playwright version and its Ubuntu 24.04 support. |
| Test modernization | Use the supported Ubuntu 24.04 image for the current lockfile. [GitHub runner labels](https://github.com/actions/runner-images#available-images) · [Playwright 1.55 dependencies](https://github.com/microsoft/playwright/blob/v1.55.0/packages/playwright-core/src/server/registry/nativeDeps.ts) |
| Security review | The job continues to use a GitHub-hosted runner. No dependencies, permissions or secret handling changed. No dependency scan was run. |

Verification was static. Browser installation and suite execution on GitHub Actions remain pending.

## Java to C# migration plan · December 9, 2026

**Status** — C01–C04 complete. C05 is next.

The [detailed C# migration plan](architecture/csharp-migration-plan.md) records the proposed solution structure, libraries and rationale, API and data compatibility checks, implementation checkpoints, an ordered C01–C18 work queue, existing-solution preservation checks, validation gates, and rollback approach. Include the review fixes through `22bb371` in the migration baseline.

## C01 migration baseline · December 9, 2026

**Status** — Complete at source revision `22bb371`. C02 is next.

The [contract inventory](architecture/csharp-migration-contracts.md) records all controller routes, source-level database mappings, frontend and automation consumers, and deliberate behavior changes. The [migration plan](architecture/csharp-migration-plan.md) tracks the remaining chunks.

The existing shell runner passed in an isolated copy with 114 backend and 184 frontend tests, one skip per suite, and 27 passing Jest suites. Runtime application code and configuration were unchanged. Browser E2E, measured coverage, SQL Server schema validation, token compatibility fixtures, and live push delivery remain outside this baseline run.

## C02 C# foundation · December 9, 2026

**Status** — Complete on `feat/csharp-migration`, based on `22bb371`. C03 is next.

Added `todo-backend/TodoBackend.slnx`, the .NET 10 API project, SDK pin, loopback port 8082 configuration, and built-in liveness health check at `/health/live`. Added local build-output exclusions and README startup commands.

Restore and build passed with SDK 10.0.404, zero warnings and errors. A dedicated headed Playwright CLI session verified C# returned HTTP 200 with `Healthy`. The existing Java shell launcher ran concurrently from the isolated C01 copy, with its database health returning HTTP 200 and the expected success text on 8081. The test browser and both verification hosts were stopped afterwards. The browser also requested an absent favicon, which returned 404.

No Java or React application code, default launcher, database schema, dependency manifest, or CI behavior changed in C02. Native .NET suites and C# database persistence are pending later chunks. The existing native baseline remains recorded under C01.

## Migration checkpoint commit review · December 9, 2026

Reviewed the staged C01/C02 documents, README commands, and C# scaffold against `22bb371` on `feat/csharp-migration`. The branch includes the earlier review, frontend startup, generated-report, and Ubuntu runner fixes through that revision.

| Skill | Outcome |
|---|---|
| Code review | The API registers a built-in liveness check and binds by default to loopback port 8082. Existing application code, launchers, and CI are unaffected. |
| Test review | The headed CLI health assertions verified status and body for both hosts. The C01 shell run checked the existing native suites. A C# test project belongs to C03. |
| Coverage review | Build, startup, C# liveness, and Java coexistence have direct evidence. Native baseline counts are recorded under C01. No measured coverage is claimed. |
| Documentation review | Checked local link targets and startup commands. Updated chunk status to match C02 delivery. Runtime contract details remain identified as source-level evidence. |
| Test modernization | The scaffold targets .NET 10 LTS and pins the installed 10.0.404 SDK feature band with patch roll-forward. No third-party package selection is introduced in C02. [Microsoft support policy](https://dotnet.microsoft.com/en-us/platform/support/policy) |
| Security review | The only endpoint is liveness on loopback by default. No credentials or external package references are added. SDK and installed runtime servicing require review before deployment; no advisory scan or production-readiness claim is made. |

Reused C01 native baseline and C02 build and headed coexistence results because the relevant implementation is unchanged. Application behavior beyond the scaffold remains assigned to later chunks. Local editor configuration and generated artifacts are ignored by existing rules.

## C03 C# foundation services · December 9, 2026

**Status** — Complete on `feat/csharp-migration`. C04 is next.

Added typed `ApiOptions` with startup validation for the document title, JSON console logging, centralized Problem Details handling, Development-only OpenAPI, and an xUnit v3 test project using `WebApplicationFactory`. Added User Secrets support and central version pins for the introduced packages.

The authorized native .NET run passed all eight integration cases with no failures or skips and a clean compile. Cases cover liveness in Development and Production, the configured OpenAPI title, production documentation exclusion, sanitized exception responses, and missing, empty, or whitespace-only required settings. TRX evidence is local at `/private/tmp/todo-c03-results/c03.trx`.

The initial latest `xunit.v3` package selected Microsoft Testing Platform and rejected the VSTest invocation. The delivered dependency pins xUnit 3.2.2 with the Visual Studio adapter and Microsoft.NET.Test.Sdk; restore, discovery, and execution passed together. The NuGet transitive advisory check reported no vulnerable packages from the configured nuget.org source on this run.

C# default empty errors and unexpected exceptions now use Problem Details. Legacy feature endpoints have not been ported; their approved wire contracts will be reconciled in the relevant chunks. C03 validates settings used today. Database, JWT, and VAPID settings belong to their feature chunks. Java, React, existing launchers, and CI are unchanged. The C01 native baseline was reused for those unchanged paths. Coverage collection and hosted CI execution were outside this check.

## C03 commit review · December 9, 2026

Reviewed the staged foundation changes, package pins, eight integration cases, README, and migration status updates against `c778711`.

| Skill | Outcome |
|---|---|
| Code review | No blocking defects identified in options binding, startup validation, middleware order, document generation, or test-host registration. The failure controller is added only by the test host. |
| Test review | Each case owns its factory and HTTP client. Responses are disposed and asynchronous requests accept cancellation. Assertions check status, body, configuration, and exception redaction. |
| Coverage review | The eight passing cases cover both liveness environments, document exposure and title override, production error sanitization, and three invalid required-setting inputs. Measured coverage, the maximum-title boundary, and automated JSON log assertions are unavailable. |
| Documentation review | Startup and test commands, environment switch, configuration names, and C01–C18 status were checked against the implementation. |
| Test modernization | Retain the proven xUnit 3.2.2 and VSTest combination for this checkpoint. The latest xUnit package requires a different runner configuration, so adopting it is a separate compatibility change. [xUnit runner guidance](https://xunit.net/docs/getting-started/v3/cmdline) |
| Security review | Production OpenAPI exclusion and exception redaction have integration evidence. No secrets were added. Reused the C03 nuget.org transitive advisory result, which reported no vulnerable packages. No deployment security assessment was performed. |

Reused the successful C03 native test run against the same implementation and package files. The TRX records eight executed and passed, with zero failures and skips. No suites were rerun for this commit review. Hosted CI and provider-specific database behavior remain outside C03.

## C04 local relational persistence · December 9, 2026

**Status** — Complete on `feat/csharp-migration`. C05 is next.

Added EF Core SQLite 10.0.16, scoped `TodoDbContext`, explicit local table and column mappings, and entities for users, todos, tags, and push subscriptions. The model preserves long user/subscription IDs, integer Todo/tag IDs, optional Java fields, string enum storage, local DateTime values, tag uniqueness, and join relationships. Todo ownership remains a username value.

Added validated SQLite connection settings. Schema initialization requires both Development and `Database:InitializeSchema=true`; the default is false. Foreign keys are enabled in application-created connections. Local schema creation uses `EnsureCreated` on fresh development databases. Schema upgrades and actual SQL Server naming, types, collation, and constraints remain C14 work.

The authorized native run passed 21 tests, comprising the eight C03 cases and thirteen C04 cases, with zero failures or skips. Evidence is local at `/private/tmp/todo-c04-results/c04.trx`. A clean build also passed with zero warnings and errors.

| Review area | Evidence and limits |
|---|---|
| Correctness | Round trips verified values after clearing tracking, identities including a user ID above Int32, nullable fields, enum SQL storage, dates, join cleanup, and retained shared tags. |
| Test quality | Each relational case owns its SQLite connection. Host cases use unique temporary file databases with pooling disabled and dispose the host before deleting the directory. |
| Constraints | Duplicate tags, missing required title, orphan subscriptions, and deletion of a referenced user fail at the database boundary. |
| Startup integration | Host cases verified schema creation only for explicit Development opt-in, no file creation otherwise, and persistence across scoped contexts. Invalid connection settings fail startup without echoing the tested secret marker. |
| Compatibility | Java, React, scripts, and CI were unchanged. Physical SQL Server schema and provider behavior remain unverified. The existing C01 baseline applies to unchanged code. |

The NuGet transitive advisory check reported no vulnerable packages for either project from nuget.org on this run. No actionable C04 review finding was identified in the inspected scope. No measured coverage or SQL Server execution is claimed.

## C04 commit review · December 9, 2026

Reviewed the staged SQLite provider, configuration, EF entities and mappings, startup initialization, thirteen new tests, ignore patterns, migration status, README, and review-logging instruction against `b390def`.

| Skill | Outcome |
|---|---|
| Code review | No blocking defect identified in scoped context registration, connection validation, foreign-key enforcement, enum conversion, relationship mapping, or initialization gating. SQL Server compatibility remains assigned to C14. |
| Test review | Each test owns its database and disposes resources. Assertions read persisted state after clearing tracking or creating a new scope. Constraint cases require database exceptions. Test discovery and execution succeeded with the pinned runner. |
| Coverage review | The existing TRX records all 21 cases passing. Normal persistence, nulls, identities, constraints, and initialization boundaries have scenario evidence. Measured line and branch coverage, file reopening after process restart, and SQL Server checks remain unavailable. |
| Documentation review | Checked setting names, explicit initialization command, working-directory behavior, and ignores. Clarified that EnsureCreated databases are disposable and need a deliberate transition before EF migrations. |
| Test modernization | Retain real SQLite relational tests for local behavior and separate SQL Server acceptance. The owned open connection follows Microsoft's in-memory testing guidance. [SQLite testing](https://learn.microsoft.com/en-us/ef/core/testing/testing-without-the-database#sqlite-in-memory) · [Schema initialization limits](https://learn.microsoft.com/en-us/ef/core/managing-schemas/ensure-created) |
| Security review | The configured application connection enforces foreign keys. Validation messages omit tested connection values. Initialization is explicitly gated and local database files are ignored. Reused the C04 transitive NuGet scan, which reported no vulnerable packages from nuget.org. |

No actionable finding was identified in this staged scope. Reused the C04 build, 21-test run, and advisory evidence because the implementation, package pins, and tests match. The commit also includes the requested AGENTS.md instruction to log actionable findings. No application source changed during commit review.

## C04 runtime scope adjustment · December 9, 2026

The user selected SQLite in-memory only and removed SQL Server migration from scope. The host now creates its schema at startup. Each host has a unique memory database held by an anchor connection; request scopes own separate connections. All data disappears when the host stops. Database connection configuration and file initialization were removed.

| Required review | Outcome |
|---|---|
| Code review | Connection lifetime and scoped context ownership were checked. Added a regression case for separate scoped connections. |
| Test review | Lifecycle cases verify cross-scope persistence, independent hosts, new-host reset, and connection ownership. Existing relational and foundation cases remain active. |
| Coverage review | Lifecycle and relational assertions execute on SQLite. No measured coverage is claimed. |
| Documentation review | Updated README and the plan for memory-only storage and removed the SQL Server release gate. C14 now verifies final-feature memory lifecycle. |
| Test modernization | Use real relational SQLite memory tests and an anchor connection as documented by Microsoft. [SQLite test lifecycle](https://learn.microsoft.com/en-us/ef/core/testing/testing-without-the-database#sqlite-in-memory) |
| Security review | Databases are isolated per host and foreign keys remain enabled. No stored credentials or third-party packages were added in this adjustment. |

The previous C04 file-database results describe the earlier implementation. The replacement suite has 19 passing cases, zero failures or skips, recorded in `/private/tmp/todo-inmemory-results/inmemory.trx`.

## C05 authentication compatibility · December 9, 2026

**Status** — Complete. C06 is next. Java and C# remain available; default switching and Java retirement are deferred by user.

Added BCrypt.Net-Next 4.2.0 password verification and bounded hashing, and System.IdentityModel.Tokens.Jwt 8.25.0 HS512 issuance and validation. Synthetic fixtures generated with existing Java dependencies verify BCrypt prefixes, Unicode, 72-byte passwords, and the Base64 signing-key convention. Java JJWT independently accepted a token issued by the C# service. No Java application changes were made.

The complete native suite passed 24 cases, zero failures or skips. TRX evidence is at `/private/tmp/todo-c05-results/c05.trx`. See the [test migration matrix](architecture/csharp-test-migration.md) for Java-layer provenance and remaining suites.

| Required review | Outcome |
|---|---|
| Code review | Verified key decoding, HS512 allowlist, raw claim names, expiry enforcement, wrong-key rejection, and malformed-token handling. Account reload and authorization remain C06/C07. |
| Test review | Synthetic fixtures are public and isolated from runtime configuration. Both token directions were exercised. Java token tests have scenario equivalents. |
| Coverage review | The five new cases exercise compatibility, invalid passwords, malformed hashes, key sizes, wrong signatures, and expiry. No measured coverage is claimed. |
| Documentation review | Updated memory-only scope, coexistence decisions, per-layer test migration, and C05 status. |
| Test modernization | Retain xUnit integration checks and synthetic cross-language fixtures alongside Java tests. Current package documentation supports the selected .NET-compatible libraries. [BCrypt package](https://www.nuget.org/packages/BCrypt.Net-Next) · [JWT package](https://www.nuget.org/packages/System.IdentityModel.Tokens.Jwt) |
| Security review | New password hashing rejects values over BCrypt's 72-byte input boundary; signing requires at least 64 decoded bytes and tokens require HS512 and expiry. Public fixture keys are test-only. Runtime secrets and account checks are deferred to C06. |

## C06 registration and login · December 9, 2026

**Status** — Complete. C07 is next.

Added registration, BCrypt login, ephemeral per-host signing keys, database-backed bearer principals, local React CORS, and explicit Development-only admin provisioning. Registration uses a database uniqueness constraint to handle duplicate usernames consistently under retries. Java remains unchanged.

The final native run passed 35 cases. Headed Playwright verified the existing React form logged into the C# host as the synthetic Development admin and displayed authenticated navigation. Requests for future Todo endpoints returned errors, as those APIs are assigned to C08. Both test hosts and the browser were stopped. TRX is local at /private/tmp/todo-c06-results/c06.trx.

| Required review | Outcome |
|---|---|
| Code review | Traced the new feature through HTTP binding, feature logic, persistence, and failure handling as applicable. No unrecorded blocking finding remains in this milestone scope. |
| Test review | Reviewed isolated hosts, disposal, assertions, and fixture setup in the delivered tests. Migrated AuthControllerTest registration and login scenarios. The mocked user-disappears-after-authentication branch has no separate C# equivalent because authentication reads the account once; unknown-account and wrong-password HTTP cases cover rejection. Approval and recovery cases remain C07/C11. |
| Coverage review | Recorded scenario evidence from the native suite. Measured line and branch coverage remains unavailable. |
| Documentation review | Updated milestone status, test migration matrix, and relevant startup or API guidance. Existing Java paths remain available. |
| Test modernization | Retained the proven xUnit/VSTest stack and real SQLite integration tests. [Microsoft integration-test guidance](https://learn.microsoft.com/en-us/aspnet/core/test/integration-tests?view=aspnetcore-10.0) |
| Security review | Reviewed authentication, authorization, credential exposure, and user scoping relevant to this change. No new unrecorded finding remains. Package scan results are recorded separately when executed. |

## C07 administration and approvals · December 9, 2026

**Status** — Complete. C08 is next.

Added ADMIN-only user summaries, pending-user lists, ID-based approval, and username-based approval. Preserved the existing difference between repeat ID approval (200) and repeat username approval (409). Every authenticated request reloads current account role/status from the database.

The native suite passed 42 tests, zero failures or skips. Seven new HTTP cases cover list authorization and redaction, both approval routes, missing targets, and demotion/inactivation after token issuance. Evidence is local at /private/tmp/todo-c07-results/c07.trx.

| Required review | Outcome |
|---|---|
| Code review | Traced the new feature through HTTP binding, feature logic, persistence, and failure handling as applicable. No unrecorded blocking finding remains in this milestone scope. |
| Test review | Reviewed isolated hosts, disposal, assertions, and fixture setup in the delivered tests. Migrated AdminControllerTest and the approval scenarios in AuthControllerTest, with additional real middleware and persistence assertions. |
| Coverage review | Recorded scenario evidence from the native suite. Measured line and branch coverage remains unavailable. |
| Documentation review | Updated milestone status, test migration matrix, and relevant startup or API guidance. Existing Java paths remain available. |
| Test modernization | Retained the proven xUnit/VSTest stack and real SQLite integration tests. [Microsoft integration-test guidance](https://learn.microsoft.com/en-us/aspnet/core/test/integration-tests?view=aspnetcore-10.0) |
| Security review | Reviewed authentication, authorization, credential exposure, and user scoping relevant to this change. No new unrecorded finding remains. Package scan results are recorded separately when executed. |

## C08 Todo CRUD and layer test migration · December 9, 2026

**Status** — Complete. C09 is next.

Added owner-scoped Todo create, list, find, update, and delete, explicit response DTOs, nullable request fields, local dates, priority conversion, and transaction-wrapped create/update. Initial tag association support is exercised more deeply in C09. Invalid priorities return 400 and roll back partial changes, an intentional correction to the unhandled Java enum error.

The native suite passed 57 cases, zero failures or skips. Evidence is local at /private/tmp/todo-c08-results/c08.trx. Existing Java and React application source is unchanged. Browser cross-feature checks remain scheduled for C15.

| Required review | Outcome |
|---|---|
| Code review | Traced the new feature through HTTP binding, feature logic, persistence, and failure handling as applicable. No unrecorded blocking finding remains in this milestone scope. |
| Test review | Reviewed isolated hosts, disposal, assertions, and fixture setup in the delivered tests. Migrated DTO serialization/nullable-field semantics, TodoService creation/indexing/tag normalization/deletion, and controller CRUD success, missing IDs, invalid titles, authentication, and ownership. Reorder scenarios remain C10. Java Lombok builder/equality implementation checks are replaced by C# request serialization and persisted-value assertions. |
| Coverage review | Recorded scenario evidence from the native suite. Measured line and branch coverage remains unavailable. |
| Documentation review | Updated milestone status, test migration matrix, and relevant startup or API guidance. Existing Java paths remain available. |
| Test modernization | Retained the proven xUnit/VSTest stack and real SQLite integration tests. [Microsoft integration-test guidance](https://learn.microsoft.com/en-us/aspnet/core/test/integration-tests?view=aspnetcore-10.0) |
| Security review | Reviewed authentication, authorization, credential exposure, and user scoping relevant to this change. No new unrecorded finding remains. Package scan results are recorded separately when executed. |

## C09 tags and association test migration · December 9, 2026

**Status** — Complete. C10 is next.

Added both public tag suggestion routes with trimmed case-insensitive search, sorted results, and a ten-result limit. Todo associations normalize, reuse, replace, preserve on omission, and clear tag links through the transactional service.

The native suite passed 63 cases, zero failures or skips. Evidence is local at /private/tmp/todo-c09-results/c09.trx. Six new controller/integration cases verify route aliases, blank search, matching, limits, tag reuse, repeated updates, and join cleanup. Global public tag suggestions preserve the Java contract.

| Required review | Outcome |
|---|---|
| Code review | Traced the new feature through HTTP binding, feature logic, persistence, and failure handling as applicable. No unrecorded blocking finding remains in this milestone scope. |
| Test review | Reviewed isolated hosts, disposal, assertions, and fixture setup in the delivered tests. Migrated TagControllerTest and TodoUpdateTagsIntegrationTest scenarios through real HTTP and relational persistence. |
| Coverage review | Recorded scenario evidence from the native suite. Measured line and branch coverage remains unavailable. |
| Documentation review | Updated milestone status, test migration matrix, and relevant startup or API guidance. Existing Java paths remain available. |
| Test modernization | Retained the proven xUnit/VSTest stack and real SQLite integration tests. [Microsoft integration-test guidance](https://learn.microsoft.com/en-us/aspnet/core/test/integration-tests?view=aspnetcore-10.0) |
| Security review | Reviewed authentication, authorization, credential exposure, and user scoping relevant to this change. No new unrecorded finding remains. Package scan results are recorded separately when executed. |

## C10 atomic reorder and React history · December 9, 2026

**Status** — Complete. C11 is next.

Implemented atomic reorder with deterministic legacy ordering. A partial request permutes the supplied owned IDs within their existing slots and reindexes the complete owned list. Duplicate, unknown, or foreign IDs return 400 without mutation. Null/empty service requests preserve the current order. React now resets paging only on filter changes and clamps pages after count changes.

The native suite passed 67 cases. All 27 Jest suites passed with 185 passing tests and one skip, including the new page-two drag regression. Headed Playwright verified real page-two drag, ordering after reload, and delete/undo/redo through the existing React app against C#. Both app processes and the test browser were stopped. Evidence is local at /private/tmp/todo-c10-results/c10.trx and /private/tmp/todo-c10-jest.jl6eNd/jest.log.

| Required review | Outcome |
|---|---|
| Code review | Traced the new feature through HTTP binding, feature logic, persistence, and failure handling as applicable. No unrecorded blocking finding remains in this milestone scope. |
| Test review | Reviewed isolated hosts, disposal, assertions, and fixture setup in the delivered tests. Migrated the remaining TodoServiceTest and TodoControllerTest reorder scenarios with additional partial-request, ownership, atomic-rejection, repeat-request, and legacy-sort assertions. Existing frontend suites still pass. |
| Coverage review | Recorded scenario evidence from the native suite. Measured line and branch coverage remains unavailable. |
| Documentation review | Updated milestone status, test migration matrix, and relevant startup or API guidance. Existing Java paths remain available. |
| Test modernization | Retained the proven xUnit/VSTest stack and real SQLite integration tests. [Microsoft integration-test guidance](https://learn.microsoft.com/en-us/aspnet/core/test/integration-tests?view=aspnetcore-10.0) |
| Security review | Reviewed authentication, authorization, credential exposure, and user scoping relevant to this change. No new unrecorded finding remains. Package scan results are recorded separately when executed. |

## C12 push subscriptions and transport compatibility · December 9, 2026

**Status** — Complete. C13 is next.

Added owned subscription lifecycle, safe summaries, a per-host VAPID identity/public-key endpoint, and the WebPush 1.0.13 transport. Subscription keys are validated as P-256/auth data, destinations are restricted to known HTTPS push providers, and redirects are disabled. Anonymous subscription calls preserve HTTP 401. The C# response intentionally excludes nested user credentials and encryption secrets.

The final native suite passed 81 cases, zero failures or skips. Fourteen new cases migrate subscription controller/service paths and exercise real package encryption against a capturing HTTP handler with success, expiration, and retry statuses. NuGet reported no vulnerable direct or transitive packages from nuget.org. Live provider receipt remains the C13 verification gate; no live delivery is claimed. Evidence is local at /private/tmp/todo-c12-results/c12.trx.

| Required review | Outcome |
|---|---|
| Code review | Traced the new feature through HTTP binding, feature logic, persistence, and failure handling as applicable. No unrecorded blocking finding remains in this milestone scope. |
| Test review | Reviewed isolated hosts, disposal, assertions, and fixture setup in the delivered tests. Migrated subscription registration, duplicates, owned removal, remove-all, status/list, invalid payload, and anonymous scenarios. Transport cases replace mocked Java provider sends with the real C# encryption library and a deterministic HTTP boundary. Worker outcomes remain C13. |
| Coverage review | Recorded scenario evidence from the native suite. Measured line and branch coverage remains unavailable. |
| Documentation review | Updated milestone status, test migration matrix, and relevant startup or API guidance. Existing Java paths remain available. |
| Test modernization | Retained the proven xUnit/VSTest stack and real SQLite integration tests. [Microsoft integration-test guidance](https://learn.microsoft.com/en-us/aspnet/core/test/integration-tests?view=aspnetcore-10.0) |
| Security review | Reviewed authentication, authorization, credential exposure, and user scoping relevant to this change. No new unrecorded finding remains. Package scan results are recorded separately when executed. |

## C13 reminder implementation and pending verification · December 9, 2026

**Status** — Verification pending. Implementation is ready; live receipt is blocked.

Added a 30-second cancellable worker, scoped processing, bounded batches, a per-host scan gate, persisted attempt/backoff state, expired-subscription removal, and version-checked completion so an edit cannot be overwritten by an older delivery. Success means at least one current subscription accepted delivery. Three failed attempts lead to FAILED; missing accounts or subscriptions remain pending. Host restart clears memory state. Duplicate delivery remains possible at an external send boundary; payload tags allow browser replacement.

The complete native suite passed 89 cases, zero failures or skips. New ReminderTests migrate the Java worker scenarios and add future reminders, bounded retries, competing scans, cancellation, expired endpoints, and edits during delivery. TRX is local at `/private/tmp/todo-c13-results/c13.trx`.

A live headed Chrome check was attempted against the local C# and React hosts. The browser rejected PushManager.subscribe with `AbortError: Registration failed - permission denied` despite the test context granting notifications. Live receipt was not established. The test browser and both app processes were stopped.

C11 remains blocked on the recovery-channel choice. C14's final-feature lifecycle check and C15/C16 release-level integration depend on the remaining feature gates. C17 default switching and C18 Java retirement are deferred by the user. Existing Java remains available.

## C13 reminder processing and live delivery · December 9, 2026

**Status** — Complete. C14 is next.

Added cancellable polling, per-host scan coordination, bounded retry/backoff, expired-subscription removal, and revision-checked completion. A delivery is successful when at least one current subscription accepts it. Payload tags allow browser notification replacement. Host restart clears all memory state.

All 89 native tests passed. A headed Chrome retry with background networking enabled created a real browser subscription, received a Todo Reminder notification, and showed the corresponding task as SENT. The test notification and subscription were removed and both application processes and browser were stopped. The initial browser profile rejected push registration; the revised test profile resolved that environment blocker.

| Required review | Outcome |
|---|---|
| Code review | Traced the new feature through HTTP binding, feature logic, persistence, and failure handling as applicable. No unrecorded blocking finding remains in this milestone scope. |
| Test review | Reviewed isolated hosts, disposal, assertions, and fixture setup in the delivered tests. Migrated Java reminder due/success/missing-user scenarios and added future reminders, retry limits, expired subscriptions, concurrent scans, cancellation, and edit-during-delivery assertions. |
| Coverage review | Recorded scenario evidence from the native suite. Measured line and branch coverage remains unavailable. |
| Documentation review | Updated milestone status, test migration matrix, and relevant startup or API guidance. Existing Java paths remain available. |
| Test modernization | Retained the proven xUnit/VSTest stack and real SQLite integration tests. [Microsoft integration-test guidance](https://learn.microsoft.com/en-us/aspnet/core/test/integration-tests?view=aspnetcore-10.0) |
| Security review | Reviewed authentication, authorization, credential exposure, and user scoping relevant to this change. No new unrecorded finding remains. Package scan results are recorded separately when executed. |

## Recovery deferral and C# Bash launcher · December 9, 2026

The user deferred C11 because no email delivery option is available. C# recovery remains unimplemented. Final preview checks cover the active feature set. Java and C# continue to coexist, with default switching and retirement deferred.

Added `sh-scripts/run_csharp_backend.sh`. It resolves its own repository root, runs within the pinned SDK directory, defaults ASPNETCORE_ENVIRONMENT to Development, checks dotnet availability, forwards app arguments, and replaces the shell with the dotnet process.

Bash syntax validation passed. The launcher was started from /private/tmp and headed Playwright verified HTTP 200 with Healthy on port 8082. The browser and host were stopped. This is a C15 launcher checkpoint; C15's remaining test/CI work is pending.

## Java-equivalent C# development fixtures · December 9, 2026

Added explicit `DevelopmentData:Enabled` startup seeding for the same two public users as Java DefaultUserConfig, with matching credentials, ACTIVE status, and ADMIN/USER roles. Default startup remains unseeded. Production ignores the flag. Repeated seeding preserves existing user state.

All 93 native tests passed, including four new opt-in/non-overwrite cases, with TRX evidence at `/private/tmp/todo-development-seed-results/development-seed.trx`. The user approved the restart. The running C# host was restarted with seeding enabled, and headed browser checks verified both seeded accounts. Restart cleared the previous in-memory data. No Java database copy or existing Todo import is claimed.

## Headed C# Playwright run · December 9, 2026

Frontend port 3000 targeted C# port 8082 with Java-equivalent development users. The unchanged test definitions ran from a temporary copy with only API targeting and browser-channel/report settings adjusted. The bundled Chromium failed to launch because its framework file was missing; the UI rerun used installed Google Chrome in headed mode, one worker, and no retries. Chrome was brought to the foreground when the user reported no visible browser.

| Suite | Passed | Failed | Skipped |
| --- | --- | --- | --- |
| API | 14 | 6 | 0 |
| UI across four viewport projects | 75 | 7 | 2 |

API failures: three deferred password-recovery lifecycle checks (C11), two dependent authentication-fixture checks (R8), and the legacy database-health route (R17). UI failures: four deferred recovery checks, two missing-row creation checks (R18), and one tablet edit verification (R19). Registration/approval is explicitly skipped in the existing mobile/tablet tests. No test assertions were changed. These results supersede the initial UI browser-launch failures.

Artifacts remain local under `/private/tmp/todo-playwright-csharp.dks9li`: API XML is `tests-e2e/test-results/results.xml`; the final UI XML is `tests-e2e/ui-retry-results/results.xml` and HTML report is `tests-e2e/ui-retry-report/index.html`. The final UI run took about 13 minutes. Its browser processes were confirmed closed after completion. The frontend and C# backend remain running. This execution did not complete C15 or produce measured code coverage.

## Failed-test fixes and focused verification · December 9, 2026

Fixed test fixture isolation in `api-auth-full.spec.ts`, creation save synchronization in `CreateTodoPage.ts`, and form-load/update synchronization in `UpdateTodoPage.ts`. Added C# `Features/Health/DatabaseHealthController.cs` and foundation coverage for anonymous success in Development/Production and sanitized database failure. Recovery tests and their expectations remain unchanged because C11 is deferred. No frontend or Todo API application change was needed for these failures.

| Verification | Result | Evidence |
| --- | --- | --- |
| Full native .NET suite | 96 passed, zero skipped | `/private/tmp/todo-failed-test-fixes-native/failed-test-fixes-final.trx` |
| Focused API checks | 8 passed | `/private/tmp/todo-failed-test-fixes/tests-e2e/api-fix-results/results.xml` |
| Final database-query health implementation | Existing health case passed again after the endpoint changed to `SELECT 1` | `/private/tmp/todo-failed-test-fixes/tests-e2e/health-final-results/results.xml` |
| CRUD across ui/mobile/tablet/desktop | 24 passed, no retries | UI project suites in `/private/tmp/todo-failed-test-fixes/tests-e2e/fix-results/results.xml` |

All Playwright commands used headed Chrome. The first combined verification started its API checks before the temporary backend was ready; its XML/HTML therefore retain eight setup failures. Those API results are superseded by the separate eight-pass API run and final health check above. Its 24 UI results remain valid and passed. This is focused regression evidence, not a fresh complete-suite pass. The seven prior C11 recovery failures remain deferred. R8 remains partially open for other existing fixture problems.

The temporary port-8083 backend and all test-owned browser processes were stopped. The user's frontend and port-8082 backend remain running; that existing backend still needs a restart to load the health endpoint, which will clear its in-memory database. No restart or data loss was performed on that host. Git whitespace validation passed with the repository's CRLF-aware setting. These fixes are uncommitted and do not complete C15's remaining CI/script work.

## Finding details

<a id="r1"></a>
### R1. Password recovery allows account takeover

- **Priority and kind** — P1 security defect.
- **Evidence** — Both recovery handlers change passwords without verifying account ownership. One marks the account `ACTIVE`, bypassing approval. AuthController.java (archived `todo-backend/src/main/java/com/example/todobackend/controller/AuthController.java#L105` at `68646e4`) · SecurityConfig.java (archived `todo-backend/src/main/java/com/example/todobackend/config/SecurityConfig.java#L50` at `68646e4`)
- **Action** — Require a short-lived, single-use token delivered through a verified recovery channel. Preserve account status and update the README’s recovery description. [OWASP recovery guidance](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html) · [README](../README.md#L26)
- **Acceptance** — Invalid, expired and reused recovery tokens leave credentials and status intact. Successful recovery changes the password and preserves pending approval.

<a id="r2"></a>
### R2. Admin routes expose privileged operations and password hashes

- **Priority and kind** — P1 security defect.
- **Evidence** — The filter chain protects the separate auth approval route and permits unmatched routes. The admin controller relies on method authorization without enabling it. User-list responses serialize the password field through the entity getter. SecurityConfig.java (archived `todo-backend/src/main/java/com/example/todobackend/config/SecurityConfig.java#L50` at `68646e4`) · AdminController.java (archived `todo-backend/src/main/java/com/example/todobackend/controller/AdminController.java#L13` at `68646e4`) · User.java (archived `todo-backend/src/main/java/com/example/todobackend/model/User.java#L35` at `68646e4`)
- **Action** — Enforce the admin role on all admin routes and return response DTOs containing only the fields the admin UI needs. [Spring Security method authorization](https://docs.spring.io/spring-security/reference/servlet/authorization/method-security.html)
- **Acceptance** — Anonymous and regular-user requests are denied. Admins can list and approve users, and responses omit password hashes.
- **Implementation** — The HTTP filter chain requires an admin role on both admin route groups and denies those routes if JWT security is explicitly disabled. User-list responses use a password-free DTO. A backend integration case covers the role and response contracts. The acceptance criteria passed locally in headed Chrome. SecurityConfig.java (archived `todo-backend/src/main/java/com/example/todobackend/config/SecurityConfig.java#L50` at `68646e4`) · AdminController.java (archived `todo-backend/src/main/java/com/example/todobackend/controller/AdminController.java` at `68646e4`) · TodoIntegrationTest.java (archived `todo-backend/src/test/java/com/example/todobackend/TodoIntegrationTest.java` at `68646e4`)

<a id="r3"></a>
### R3. Startup reinstates a hard-coded admin password

- **Priority and kind** — P1 security defect.
- **Evidence** — The unscoped startup hook overwrites the seeded admin password on every restart. Base configuration also contains literal database, JWT and VAPID credential material. DefaultUserConfig.java (archived `todo-backend/src/main/java/com/example/todobackend/config/DefaultUserConfig.java#L21` at `68646e4`) · application.properties (archived `todo-backend/src/main/resources/application.properties#L5` at `68646e4`)
- **Action** — Use an explicit local/test profile for demo users. Provision shared-environment admins separately, load secrets from environment-specific configuration, and rotate any deployed copies of committed credentials.
- **Acceptance** — Starting or restarting outside the local/test profile neither creates demo users nor resets existing passwords. Shared environments use independently provisioned credentials.

<a id="r4"></a>
### R4. The SQL Server setup disables JWT processing

- **Priority and kind** — P2 implementation and setup defect.
- **Evidence** — The README’s SQL Server path uses the base configuration, which disables the JWT filter. Login can issue a token, but authenticated todo requests lose the user’s identity. CI uses H2 with security enabled. [README](../README.md#L250) · Base properties (archived `todo-backend/src/main/resources/application.properties#L23` at `68646e4`) · H2 properties (archived `todo-backend/src/main/resources/application-h2.properties#L20` at `68646e4`) · SecurityConfig.java (archived `todo-backend/src/main/java/com/example/todobackend/config/SecurityConfig.java#L50` at `68646e4`)
- **Action** — Default both database paths to authentication enabled and document any explicit local-only override.
- **Acceptance** — Login followed by an authenticated todo create and list works against both database configurations.
- **Implementation** — The base configuration enables JWT authentication, matching H2. The SQL Server setup instructions now state the default. Local JWT checks passed with H2 under both configuration paths. SQL Server verification is pending. Base properties (archived `todo-backend/src/main/resources/application.properties#L23` at `68646e4`) · [README](../README.md#L250)

<a id="r5"></a>
### R5. Reordering resets pagination and can create tied positions

C10 resolves the C# ordering contract and the shared React page reset. The Java backend retains its previous reorder semantics during coexistence, so the original backend item remains open for Java.

- **Priority and kind** — P2 correctness defect.
- **Evidence** — Optimistic reorder changes the dependency that resets pagination. Partial server requests can assign positions already occupied by omitted rows, and reads have no secondary sort for ties. [TodoList.js](../todo-frontend/src/components/TodoList.js#L59) · [Pagination effect](../todo-frontend/src/components/TodoList.js#L173) · TodoService.java (archived `todo-backend/src/main/java/com/example/todobackend/service/TodoService.java#L99` at `68646e4`) · TodoRepository.java (archived `todo-backend/src/main/java/com/example/todobackend/repository/TodoRepository.java#L16` at `68646e4`)
- **Action** — Preserve the active page on reorder, define and validate the request’s ordering contract, and add a stable tie-breaker for existing rows.
- **Acceptance** — Dragging on page two keeps that page selected and the order persists after reload. Backend cases verify deterministic order for legacy null positions and well-defined handling of partial requests.

<a id="r6"></a>
### R6. A second run can mask a failed PR smoke suite

- **Priority and kind** — P2 CI defect.
- **Evidence** — The shell expression falls through to the full suite when the tagged suite fails. A successful full run can replace the smoke suite’s failing exit status. [Reusable CI workflow](../.github/workflows/reusable-test-template.yml#L85)
- **Action** — Use explicit conditional selection that propagates the chosen suite’s exit status.
- **Acceptance** — A deliberately failing smoke case fails the job without triggering the full suite. An unfiltered invocation still runs the full suite.
- **Implementation** — The workflow passes the filter through an environment variable and selects one Playwright invocation with an explicit conditional. A local dry run verified command selection and exit propagation. CI execution is pending. [Reusable CI workflow](../.github/workflows/reusable-test-template.yml#L85)

<a id="r7"></a>
### R7. The documented drag-and-drop browser spec contains no tests

- **Priority and kind** — P3 documentation defect and browser coverage gap.
- **Evidence** — The README advertises a named headed scenario. The spec contains imports and a paging helper only. React tests exercise the request and rollback, and the backend integration test checks persistence for three todos. [README](../README.md#L330) · [Playwright spec](../tests-e2e/ui-tests/todo-drag-drop.spec.ts#L1) · [React tests](../todo-frontend/src/test/TodoList.dnd-filter.test.js#L96) · Backend integration test (archived `todo-backend/src/test/java/com/example/todobackend/TodoIntegrationTest.java#L405` at `68646e4`)
- **Action** — Implement the documented browser scenario and confirm the README command selects it.
- **Acceptance** — The scenario performs a real drag and confirms the resulting order after reload in headed mode.

<a id="r8"></a>
### R8. Authentication tests give false confidence and share state

- **Priority and kind** — P2 test design defect.
- **Evidence** — The approval test passes on an empty pending-user list. Separate password tests mutate a shared account and depend on earlier cases to establish state. [Admin API tests](../tests-e2e/api-tests/api-admin.spec.ts#L45) · [Authentication API tests](../tests-e2e/api-tests/api-auth-full.spec.ts#L40)
- **C# follow-up** — Registration no longer mutates the imported fixture. Each approval/login test now registers its own unique user and performs its own admin setup. Both pass independently of the earlier registration case. The separate `api-admin.spec.ts` empty-list assertion and the legacy password lifecycle remain open.
- **Action** — Give each test disposable data and put any dependent lifecycle steps in one test. Cover role denials, successful approval and verified recovery as part of [R1](#r1) and [R2](#r2).
- **Acceptance** — Each test can run independently and retry with fresh data. The approval test fails if it cannot find or approve its fixture.

<a id="r9"></a>
### R9. CI lacks current line and branch coverage reports

- **Priority and kind** — P3 verification gap.
- **Evidence** — CI runs Maven through `test`, while JaCoCo generates reports at `verify`. The checked-in Jest XML records three cases and two failures from a historical run. It is a test result, and no current line or branch coverage report was available. [CI workflow](../.github/workflows/reusable-test-template.yml#L26) · JaCoCo configuration (archived `todo-backend/pom.xml#L211` at `68646e4`) · [Historical Jest result](https://github.com/ravs788/todo-solution/blob/6807be4/todo-frontend/test-results/junit.xml#L2)
- **Action** — Publish separate JaCoCo and Jest coverage artifacts associated with the reviewed commit.
- **Acceptance** — A fresh run publishes suite-scoped line and branch measures for both components.

Native coverage commands, recorded for a run with explicit authorization under the repository’s test execution rules.

```sh
mvn -f todo-backend/pom.xml clean verify -Dspring.profiles.active=h2
npm --prefix todo-frontend test -- --ci --watchAll=false --coverage
```

<a id="r10"></a>
### R10. CI installs can silently reconcile npm lockfiles

- **Priority and kind** — P3 incremental modernization.
- **Evidence** — Frontend and E2E CI steps use `npm install` despite committed lockfiles. [CI workflow](../.github/workflows/reusable-test-template.yml#L36) · [Frontend lockfile](../todo-frontend/package-lock.json) · [E2E lockfile](../tests-e2e/package-lock.json)
- **Action** — Use `npm ci` in both directories. [npm CI documentation](https://docs.npmjs.com/cli/npm-ci/)
- **Acceptance** — Fresh CI installs preserve both lockfiles and fail when manifests and lockfiles diverge.

<a id="r11"></a>
### R11. CI runs on end-of-life Node 20

- **Priority and kind** — P2 support gap.
- **Evidence** — The frontend and Playwright CI jobs select Node 20. The release line is end-of-life as of the assessment date. [CI workflow](../.github/workflows/reusable-test-template.yml#L30) · [Node.js release schedule](https://github.com/nodejs/release#release-schedule)
- **Action** — Pilot Node 24 LTS with the existing application tooling and locked Playwright 1.55.
- **Acceptance** — Clean installs, frontend startup, Jest and the current Playwright matrix pass on Node 24 before it replaces the CI runtime.

<a id="r12"></a>
### R12. Spring Boot 3.3 is outside open-source support

- **Priority and kind** — P2 support gap.
- **Evidence** — The application pins Spring Boot 3.3.0. Spring announced the end of open-source support for the 3.3 line with 3.3.13. Backend POM (archived `todo-backend/pom.xml#L13` at `68646e4`) · [Spring Boot support announcement](https://spring.io/blog/2025/06/19/spring-boot-3-3-13-available-now/)
- **Action** — Evaluate a supported Boot release in a separate branch. Verify springdoc and Allure compatibility alongside the database integrations. [Spring Boot migration guide](https://github.com/spring-projects/spring-boot/wiki/Spring-Boot-4.0-Migration-Guide)
- **Acceptance** — The backend builds, authenticated endpoints work against H2 and SQL Server, and OpenAPI and Allure reports still generate.

<a id="r13"></a>
### R13. Pilot a flaky-test gate after test data is isolated

- **Priority and kind** — P3 optional modernization.
- **Evidence** — Playwright retries failures twice. Shared authentication state can make retries change the outcome. [Playwright configuration](../tests-e2e/playwright.config.ts#L21) · [R8](#r8)
- **Action** — After fixing [R8](#r8), pilot `failOnFlakyTests` in the installed Playwright 1.55 release. [Playwright configuration reference](https://playwright.dev/docs/api/class-testconfig#test-config-fail-on-flaky-tests)
- **Acceptance** — A test that fails on its first attempt and passes on retry is reported as flaky and fails the pilot job. Track retry incidence before applying the gate more broadly.

<a id="r14"></a>
### R14. The Playwright CI runner moved to an unsupported Ubuntu release

- **Priority and kind** — P2 CI compatibility defect.
- **Evidence** — GitHub moved `ubuntu-latest` to Ubuntu 26.04. The job log shows Playwright 1.55.0 exiting during browser installation because the platform is unsupported. [GitHub runner releases](https://github.com/actions/runner-images/releases) · [Playwright lockfile](../tests-e2e/package-lock.json)
- **Implementation** — Pin the shared GitHub Actions runner to Ubuntu 24.04, which Playwright 1.55.0 supports. [Reusable workflow](../.github/workflows/reusable-test-template.yml#L15) · [Playwright 1.55 browser registry](https://github.com/microsoft/playwright/blob/v1.55.0/packages/playwright-core/src/server/registry/index.ts)
- **Acceptance** — The GitHub Actions job selects Ubuntu 24.04, completes browser installation, and starts the selected Playwright suite.

<a id="r15"></a>
### R15. Shared SQLite connection across requests

- **Priority and evidence** — P2. The initial in-memory adjustment handed one open SqliteConnection to every DbContext. Concurrent request scopes would share a connection whose instance operations are not thread-safe.
- **Action** — Keep a host-specific named memory database alive with an anchor and give each scoped context its own connection.
- **Status** — Closed in the scope adjustment. The regression case verifies separate connection instances and the same host-specific connection string.
- **Acceptance** — Scopes share persisted rows through independent connections, hosts remain isolated, and a new host starts empty.

<a id="r16"></a>
### R16. Push responses serialize user credentials

- **Priority and evidence** — P2. Java PushNotificationController returns PushSubscription entities. Their User relationship serializes a user whose public getters include password.
- **Impact** — Authenticated subscription-list responses expose the account password hash and encryption key fields.
- **Action** — Return an explicit safe summary and verify JSON redaction.
- **Status** — Fixed for C# in C12 and covered by PushTests. Remains open for the unchanged Java backend during coexistence.
- **Acceptance** — Both backends return subscription metadata without user credential material.


<a id="r17"></a>
### R17. C# lacks the legacy database-health route

- **Priority and evidence** — P2. The existing `tests-e2e/api-tests/api-utility.spec.ts` requests `/api/db-health`. The C# run on December 9 returned 404. C# exposes `/health/live`, which does not satisfy this legacy contract.
- **Impact** — The unchanged API suite and clients using the legacy route fail against C#.
- **Action** — Added anonymous C# `/api/db-health` with a real `SELECT 1`, matching Java success text. Unavailable databases return sanitized HTTP 503. During verification, a failure-injection test exposed that the initial SQLite in-memory `CanConnectAsync` implementation could report success without a query; that implementation was replaced before commit. The failure-status difference from Java is recorded in the migration contracts.
- **Status** — Closed locally on `feat/csharp-migration`, uncommitted. The existing Playwright health case and native success/failure tests pass.
- **Acceptance** — The existing database-health scenario passes against C# with a truthful health response; Java remains usable during coexistence.

<a id="r18"></a>
### R18. Todo creation tests navigate before save completion

- **Priority and evidence** — P2. `CreateTodoPage.createTodoFromModel()` finishes after the Create click, while `ui-tests/todo-crud-user.spec.ts` immediately navigates home in `addTodo()`. It does not wait for successful persistence. The headed C# run observed missing-row failures in desktop CRUD and mobile validation, while equivalent creation scenarios passed elsewhere.
- **Impact** — Navigation can race the save request, so a missing row does not reliably identify an application defect. The cause of each observed failure still needs confirmation with request evidence.
- **Action** — Wait for successful create response and completed navigation before leaving the form; retain persisted-row assertions and capture failed responses.
- **Status** — Closed locally, uncommitted. Creation now waits for the POST response, verifies success and returned title, and waits for navigation. All 24 CRUD cases across the four viewport projects passed. The original individual failure causes were not captured.
- **Acceptance** — Creation helpers wait for save completion, surface failed saves, and CRUD scenarios pass across the existing viewport projects without arbitrary delays.


<a id="r19"></a>
### R19. Tablet edit verification misses the updated Todo

- **Priority and evidence** — P2. The headed `ui-tablet` CRUD case timed out in `UpdateTodoPage.ts:235`, waiting for `Call plumber [313007] (edited)` after returning to the list and filtering. Equivalent desktop/mobile CRUD scenarios passed.
- **Impact** — The tablet edit lifecycle is not verified; the failure could involve persistence, synchronization, or list filtering.
- **Action** — Reproduce with request/response evidence and inspect the saved record before changing application behavior or test expectations.
- **Status** — Closed locally after the tablet regression passed with guarded form loading and saving, uncommitted. The helper waits for the original title to load, checks the PUT response and saved title, then verifies after reload. This removes identifiable synchronization gaps; the original transient failure cause remains unconfirmed.
- **Acceptance** — The tablet scenario proves a successful update and displays the persisted edited row after reload.


## Running C# backend updated after verification · December 9, 2026

At the user's request, restarted the port-8082 C# backend with `DevelopmentData:Enabled=true`. This cleared the prior in-memory database and sessions and recreated the two development users. Headed Playwright CLI confirmed `/api/db-health` now returns HTTP 200 with `Database connection is successful!` on the running instance. The verification browser was closed; the frontend and updated backend remain running. The earlier note that the running host still needed a restart is now resolved.


<a id="r20"></a>
### R20. C# preview README describes implemented features as future work

- **Priority and evidence** — P3. The C# section still described feature APIs, signing identities, and push configuration as future work after C06–C13 completed.
- **Impact** — Readers could incorrectly conclude the preview only supports liveness.
- **Action/status** — Corrected feature inventory, opt-in seed behavior, restart loss, and process-local target instructions in the C14 checkpoint. Closed locally.
- **Acceptance** — The preview instructions match current Program, launch settings, controllers, and host lifetime behavior.

## C14 final lifecycle and preview stabilization · December 9, 2026

C14 is complete. This checkpoint includes the accumulated local development seeder and launcher, API/proxy fixes and test stabilization documented above, final database-health endpoint and contracts, and FinalLifecycleTests. Java source, saved frontend default, and dependency versions remain unchanged. Recovery stays deferred until email is available, as reaffirmed by the user.

All 98 native tests pass (`/private/tmp/todo-c14-results/c14.trx`). The new lifecycle cases exercise final-feature reset, tag joins, reminder state, subscriptions, a memory-only SQLite main database, rejected stale/cross-host tokens, new VAPID identity, and independent surviving hosts. Reused unchanged headed evidence: 24 CRUD viewport passes, eight focused API passes, and restarted 8082 health success. No measured coverage percentage is available.

| Required skill | Outcome for the staged C14 checkpoint |
| --- | --- |
| Code review | Reviewed scoped SQLite ownership, startup/seeding, health failure handling, environment proxy override, and test helpers. No additional correctness defect found; R17–R19 resolutions retained with original evidence limits. |
| Test review | Fixtures are independent for the changed approval tests; creation/update wait for observable saves. FinalLifecycleTests verify behavior through HTTP and independent EF scopes. R8 remains open for unchanged legacy cases. |
| Coverage review | Final lifecycle coverage now spans users, Todos/tags/joins, reminder state, subscriptions, JWT/VAPID lifetime, isolation, and health failure. No line/branch coverage claim. |
| Documentation review | Fixed R20 and updated C14 status, recovery deferral, restart consequences, and health difference. Script commands and file paths inspected. |
| Test modernization | Retain xUnit/EF SQLite and Playwright 1.55. Use state-based waits and independent fixtures. Online Microsoft SQLite lifetime and Playwright CI guidance checked; no dependency upgrade in this checkpoint. |
| Security review | Public fixtures require explicit Development opt-in and preserve existing credentials. Health errors omit private SQL details. NuGet direct/transitive advisory query returned no reported vulnerabilities (`/private/tmp/todo-c14-advisories.json`); npm versions unchanged and not rescanned. Existing R1/R3/R16 Java risks remain tracked. |

Primary references checked: [EF SQLite lifetime](https://learn.microsoft.com/en-us/ef/core/testing/testing-without-the-database#sqlite-in-memory), [Playwright CI](https://playwright.dev/docs/ci-intro), [GitHub .NET CI](https://docs.github.com/en/actions/tutorials/build-and-test-code/net), and [OWASP recovery](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html). These support the chosen lifetime/tests and retained recovery gate, not a claim of release readiness. Hosted CI and Windows execution remain unverified.


<a id="r21"></a>
### R21. Test launchers mask earlier failures

- **Priority/evidence** — P2. Bash run_all_tests continued after failed backend tests and ended with a successful echo. The Windows backend launcher changed directory after Maven without capturing its result. Browser launchers defaulted to headless and reinstalled dependencies on every invocation.
- **Impact** — Broken prerequisites or failed suites could appear successful, and browser execution violated the requested mode.
- **Action/status** — Fail-fast shared Bash runner, captured Windows exits, correct H2 test profile, explicit Java/C# selection, headed browser entry points, and separate setup. Closed locally in C15; Windows runtime verification remains unavailable.
- **Acceptance** — Failures propagate, Java remains the default, C# selection is explicit, and browser checks are headed. The first Java attempt stopped at missing Maven with exit 127; the corrected PATH completed successfully.

## C15 selectable scripts and additive CI · December 9, 2026

C15 implementation and local verification are complete. Staged scope: Bash/Windows launch and test scripts, bounded HTTP readiness, tests-e2e backend configuration/imports/report paths/recovery tags/npm scripts, independent admin approval fixture, additive `.github/workflows/csharp-preview.yml`, README, milestone/test migration docs, and this ledger. Java source and saved frontend default are unchanged.

| Check | Evidence/result |
| --- | --- |
| Shared Java runner + Jest | `/private/tmp/todo-c15-java-jest.log`: 114 Java passes, one skip; 185 Jest passes, one skip across 27 suites |
| Dedicated C# runner | 98 passes; `todo-backend/test-results/dotnet.trx` |
| Headed C# preview via selector | 37 passes: 17 API and 20 UI; `tests-e2e/test-results/csharp/results.xml`. C11 cases explicitly excluded using the documented active-only switch |
| Java discovery | All 20 API cases still discovered using the unchanged default backend |
| Installation/configuration | Both npm lockfile `ci --dry-run --ignore-scripts` checks passed in isolated directories; no actual clean install claimed. Bash and readiness JavaScript syntax passed; workflow YAML parsed locally |

| Required skill | Outcome on staged C15 scope |
| --- | --- |
| Code review | Checked argument/default handling, environment precedence, report isolation, failure propagation, and CI process ownership. R21 fixed; no additional issue found. |
| Test review | Changed admin approval creates and approves its own fixture and verifies login. Recovery tags preserve original assertions/full-suite behavior; active-only is explicit. Other legacy R8 recovery coupling remains deferred. |
| Coverage review | Both native suites and Jest exercised; complete API plus primary UI active C# project passed. Reused earlier viewport checks. No coverage percentage, hosted-CI, or Windows execution claim. |
| Documentation review | Commands, prerequisites, output paths, Windows execution limits, recovery exclusion, and unchanged Java default are documented. |
| Test modernization | Retain pinned Playwright/xUnit, use CI `npm ci`, isolated reports and state waits; official Playwright and GitHub setup-dotnet guidance from C14 applies. New job uses Node 24 and supported Ubuntu 24.04; existing Java workflow modernization findings remain open. |
| Security review | Workflow has read-only contents permission, bounded execution, owned-process cleanup and seven-day report retention. Fixtures are public local credentials. Package versions unchanged; reused C14 NuGet advisory result. Hosted policy enforcement and fresh npm advisory scanning not claimed. |

The test-owned Chrome processes closed after execution. The user's frontend and C# host remain running. Hosted CI cannot be verified until this branch is pushed and the workflow executes; this remains a cutover gate. Windows scripts are statically reviewed only. C11 remains deferred until email, and C17/C18 are not released.


<a id="r22"></a>
### R22. Java standby cannot opt out of reminder processing

- **Priority/evidence** — P2. PushNotificationScheduler was always a component with a 30-second scheduled method and no opt-out, preventing a configured inactive standby during coexistence rehearsal.
- **Impact** — Starting a fallback could also start its reminder processing unintentionally.
- **Action/status** — Added startup `app.reminders.enabled` condition, default enabled for compatibility. `APP_REMINDERS_ENABLED=false` disables the scheduled bean. Default and explicit-off context tests pass. Closed locally in C16.
- **Acceptance** — Default behavior remains enabled and the standby host has no reminder scheduler bean. Changing this startup flag on an existing memory host still requires restart/data-loss planning; no runtime pause endpoint was added.

<a id="r23"></a>
### R23. Rehearsal locator misses the accessible title prefix

- **Priority/evidence** — P3. The new C16 Java-start case saved its witness, but exact text matching missed the title cell because the accessible text includes `Todo:`. Error-context confirmed the persisted row.
- **Action/status** — Use the exact accessible table-cell name. Reran Java-start with a fresh fixture, then completed C# and rollback phases. Closed locally.
- **Acceptance** — All three phases verify the intended row through the observed accessible table contract without weakening data-isolation assertions.

## C16 coexistence rehearsal and release-gate review · December 9, 2026

Staged scope: Java scheduler opt-out and ReminderOptOutTest, opt-in Playwright rehearsal config/spec, README, migration plan/test matrix, and this ledger. C16 local preview rehearsal is complete. C11 remains deferred after the user considered Gmail and then explicitly postponed email recovery. No SMTP implementation or secret was added and no recovery mail was sent.

| Phase/check | Result and evidence |
| --- | --- |
| Java native suite after opt-out | 116 passed, one skipped (`/private/tmp/todo-c16-java-tests.log`, 117 total). Default and disabled scheduler-bean cases pass |
| Java-start, frontend/API on 8081 | Passed, fresh witness persisted after reload (`/private/tmp/todo-c16-java-start-final.log`) |
| C# switch, frontend/API on 8082 | Passed, Java witness absent, independent C# witness saved/reloaded (`/private/tmp/todo-c16-csharp.log`) |
| Java rollback, Java host kept alive | Passed, original Java witness present and C# witness absent. Direct C# check confirmed its witness still existed; removed only that owned C# fixture (`/private/tmp/todo-c16-java-rollback.log`) |

Per-phase XML is under `tests-e2e/test-results/rehearsal/`. The initial new-locator failure is retained in its original local log and superseded by the successful fresh-fixture run. A restoration smoke attempt used an over-anchored grep and selected no tests; it was corrected, not counted as a pass. C15's 37-pass execution remains in `/private/tmp/todo-c15-playwright.log`; its mutable backend-scoped XML path was superseded by that later discovery attempt.

The Java standby used reminder opt-out. The existing C# processor stayed selected; no new external push was sent. Reused C13 transport/worker tests and headed receipt apply unchanged, and C14's 98 passing native cases cover C# memory loss and host/key isolation. No shared deployment, data import, production scheduler pause, or hosted-CI execution is claimed.

| Required skill | Outcome on staged C16 scope |
| --- | --- |
| Code review | Conditional scheduler registration preserves missing-setting behavior. No new runtime/admin endpoint. Rehearsal preserves separate stores and never restarts the user's C# host. |
| Test review | Two context cases establish default/on versus off. Three headed phases use fresh login, direct-request target checks, relative proxy checks, reload persistence, isolation and rollback. Fixed R23 and removed only an identified owned C# witness. |
| Coverage review | Runtime Java fallback and separate-store behavior covered; native toggle cases passed. Reused prior C# lifecycle/reminder evidence; production restart, SMTP and hosted CI remain unverified. No measured line/branch claim. |
| Documentation review | Added concrete memory-only rehearsal steps, standby flags, data-loss consequences, evidence paths, and C11/C17/C18 release gates. Removed the obsolete expectation of copying the C# memory database. |
| Test modernization | Retain existing tools. Confirmed Spring Boot 3.3 ConditionalOnProperty semantics and Playwright configuration against official docs; no package/runtime upgrade. |
| Security review | Toggle is operator startup configuration; defaults remain compatible. Rehearsal uses public local fixtures and only local services. No mail credentials, production data or SMTP traffic. Existing Java R1/R3/R12/R16 remain tracked. |

Official references: [Spring Boot 3.3 conditional properties](https://docs.spring.io/spring-boot/3.3/api/java/org/springframework/boot/autoconfigure/condition/ConditionalOnProperty.html) and [Playwright test configuration](https://playwright.dev/docs/test-configuration). Cutover/default switching and Java retirement remain blocked on recovery, hosted acceptance, and closure of the rollback window.

C16 cleanup is complete: the disposable Java host and all owned test browsers are closed. Frontend port 3000 is restored to C# port 8082; a corrected headed login smoke passed (`/private/tmp/todo-c16-restored-smoke.log`). The existing C# host was not restarted and its other data was preserved. C14 is committed as `c0248a4`; C15 as `9da9aa4`. No commits were pushed.


## C17 local default cutover · December 9, 2026

The user explicitly requested C17/C18 after reaffirming C11 deferral. Scope is local development/repository retirement, not a claim of shared release acceptance. C# remains on 8082. Staged scope includes generic and explicit Java launch/test scripts, frontend API/proxy defaults, root E2E dispatch, Playwright target/recovery annotations, disabled Login and unavailable recovery routes, the existing CI reusable template, README, plan and this ledger. Java remains in this C17 snapshot for C18 to remove separately.

The default all-tests shell command passed 98 .NET tests and 185 Jest tests (one Jest skip), logged at `/private/tmp/todo-c17-native-jest.log`. The generic backend launcher started an isolated C# host on 8083 and the existing headed health scenario passed (`/private/tmp/todo-c17-launcher-health.log`). The user's frontend was restarted without an API override, using saved C# settings; the user's C# 8082 host/data was not restarted. Primary headed API/UI acceptance is being collected in `/private/tmp/todo-c17-playwright.log`; its final totals are recorded below before commit.

| Required skill | Outcome on staged C17 scope |
| --- | --- |
| Code review | Traced default command dispatch and preserved explicit Java fallback; frontend direct and proxy URLs agree; new recovery routes cannot submit unsupported resets. Generic launcher argument forwarding was exercised on 8083. |
| Test review | Existing unsafe recovery expectations are explicitly marked deferred for C#. Login acceptance now verifies disabled recovery and direct unavailable route. Existing active API/UI assertions remain unchanged. |
| Coverage review | Native/Jest and primary headed acceptance cover default selection and recovery boundary. Reuse C14/C16 lifetime/rollback and C13 reminder evidence. No measured line/branch or shared-release claim. |
| Documentation review | Updated current-default banner, local-only completion criteria, retained 8082 port, recovery deferral and Git rollback revision. C18 will replace historical primary setup guidance. |
| Test modernization | Reused official GitHub setup-dotnet and Playwright headed/Xvfb guidance checked online on December 9. Retain installed tool versions and explicit skips; PR/merge template now invokes C# jobs with quoted tag filtering. |
| Security review | No new credential/dependency. Recovery entry points are disabled, not replaced with insecure username resets. CI permissions remain read-only. Reused unchanged NuGet advisory evidence; Java risks remain only until C18. |

Official references: [GitHub .NET CI](https://docs.github.com/en/actions/tutorials/build-and-test-code/net) and [Playwright CI](https://playwright.dev/docs/ci). Hosted CI, Windows runtime and shared target deployment remain unverified. The user's repeated C17/C18 request authorizes local retirement; it does not establish those external checks.


<a id="r24"></a>
### R24. Root E2E command drops forwarded arguments

- **Priority/evidence** — P2. The first root npm dispatch used nested `npm run` without a `--` separator. A discovery request was consumed as npm options and unintentionally started all cases, exposing the broken bundled Chromium cache again.
- **Impact** — Requested filters/discovery can become an unintended full run.
- **Action/status** — Added the nested argument separator. Stopped only the unintended runner. Corrected root discovery reports 20 API cases without executing them. Closed locally before C17 commit.
- **Acceptance** — Root CLI arguments reach Playwright, including `--list`, project and reporter selection.

C17 final primary acceptance passed **37 cases with four C11 deferrals** (`/private/tmp/todo-c17-playwright.log`). The separately started default-launcher health check passed, and its temporary 8083 host was stopped. The unintended root-dispatch run is excluded from acceptance evidence. Both root dispatch and default runner syntax were rechecked after R24. Local default cutover is complete; shared/hosted acceptance is not claimed. The frontend remains on saved C# defaults and the existing C# host/data remain running.


## C18 Java retirement and final local acceptance · December 9, 2026

The user explicitly requested C17/C18 completion while keeping email recovery deferred. C18 retires active Java source/tests, Maven, Java/SQL Server launchers, its Java Azure template, coexistence rehearsal code and duplicate preview CI. The current .NET solution, frontend, C# fixture provenance, existing PR/merge entry points, and their C# job remain. Local IDE recommendations/settings (ignored by Git) were updated to C# Dev Kit and the .NET solution. Source rollback is the local `archive/java-backend` tag at `68646e4`; source/tag commits have not been pushed. Existing Java logs/build/test reports were preserved at `/private/tmp/todo-java-retired-artifacts-20261209`. No shared system or database was changed.

Java-specific findings R1/R3/R4/R5/R12/R16 are closed for the active repository because that implementation/configuration was removed; this does not claim credential rotation, fixes to archived code, or changes to an external deployment. R6 is closed by replacing the old workflow with the fail-fast C# runner and a single quoted tag branch. R8 active approval fixtures are independent and its legacy password lifecycle is explicitly deferred. R11's Node 20 job is replaced by Node 24. R10 is implemented with npm ci but awaits a real fresh hosted run; R14 still awaits hosted browser-install verification. R7/R9/R13 remain separate open improvements.

Native final verification passed **100 .NET tests**, including two RecoveryBoundaryTests proving the retired recovery endpoints return 404 and leave hashes/approval/roles unchanged. Jest passed **185 cases with one skip** across 27 suites. Logs: `/private/tmp/todo-c18-final-native.log` and `/private/tmp/todo-c18-native-jest.log`. The complete headed API/four-viewport run is being collected in `/private/tmp/todo-c18-playwright.log`; final totals and cleanup are recorded below before commit.

| Required skill | Outcome for staged C18 scope |
| --- | --- |
| Code review | Checked deletion callers, C#-only argument validation, default script dispatch, API/proxy consistency, retained CI entry points, archived Git restoration and preservation of ignored artifacts. No active Java/Maven/8081 references remain in launch/test/CI configuration. |
| Test review | Retained the mapped C# unit/HTTP/lifetime and UI suites. Removed only Java-dependent coexistence tests with provenance preserved. C11 fixme annotations remain explicit; new negative HTTP checks prove recovery cannot bypass approval. |
| Coverage review | Full native suite and Jest pass; final four-viewport/API execution is recorded separately. C14/C16/C13 evidence is reused only for unchanged lifetime/reminder behavior. R7 browser drag automation and R9 measured coverage remain open. No invented coverage percentage. |
| Documentation review | Replaced active README with .NET startup/test/limits/rollback instructions, labeled Java/Azure proposals historical, and converted retired source links to archived Git paths. Recovery/shared-release limits and loss of memory data are explicit. Local IDE changes are not represented as tracked repository configuration. |
| Test modernization | Retain pinned .NET/xUnit/Playwright and reproducible CI setup. Added a bounded Playwright global timeout below CI job timeout. Retiring Maven/Node20 jobs removes their active support gaps; hosted execution remains unverified. Official .NET/Playwright guidance was checked in C17. |
| Security review | No SMTP code or secret added; unsafe Java recovery and hash-serializing controllers are removed from active source, while C# DTO and boundary tests remain. No new dependencies; reused unchanged NuGet advisory evidence. Historical Git material is not claimed sanitized or remotely rotated. CI retains read-only permission and bounded artifacts. |

This completes local repository cutover/retirement, not hosted CI, Windows execution or a shared/production release. C11 remains the only deferred migration implementation milestone.


<a id="r25"></a>
### R25. Local Playwright worker stalls between viewport projects

- **Priority/evidence** — P2 infrastructure reliability. C18's headed 104-case matrix completed API/ui/mobile/tablet (75 passes) then stalled before desktop. The Node worker remained alive without a corresponding owned Chrome process. Local stack: Node 26.13.1, installed Chrome 158, Playwright 1.55.0. No assertion failure was recorded; root cause is unconfirmed.
- **Impact** — A combined local viewport command may fail to finish and must not be reported green based solely on its completed cases.
- **Action/status** — Open. Interrupted only the owned supervisor, which exited 130 and finalized results. Preserved XML at `/private/tmp/todo-c18-partial-results.xml`; resumed only desktop in a fresh headed runner. Investigate teardown/reproducibility on the pinned CI stack before extending multi-viewport CI gating. No speculative dependency upgrade or retry was used.
- **Acceptance** — The full multi-project command terminates cleanly with accurate results on its supported/pinned environment. A resumed pass does not close this finding.


C18 final browser verification completed as **95 passed, zero assertion failures, nine skipped/deferred** across 104 unique cases. Seven skips are C11 recovery cases; two are the existing mobile/tablet registration exclusions. This is resumed evidence: the original supervisor was interrupted (exit 130) after 75 passes because of R25, then the fresh desktop run passed 20 cases with one C11 skip. Original and resumed logs are `/private/tmp/todo-c18-playwright.log` and `/private/tmp/todo-c18-desktop.log`. The original XML is `/private/tmp/todo-c18-partial-results.xml`; latest desktop XML is `tests-e2e/test-results/csharp/results.xml`. The explicitly labeled non-overlapping aggregation is `/private/tmp/todo-c18-combined-results.xml` (also in ignored `tests-e2e/test-results/csharp/combined-results.xml`), with desktop suites replaced rather than added twice. No clean single-command matrix pass is claimed, and R25 remains open.

All test-owned browser processes and temporary verification hosts are closed. The task-owned frontend (saved C# defaults) and original C# host remain running, with its in-memory data preserved. Archive objects were verified present in Git; C17-only explicit Java wrappers also remain in commit `7fc7193`. Active README/migration-contract/test-map links were checked locally, all active workflow YAML parsed, and Bash/JavaScript syntax plus CRLF-aware diff checks passed. No hosted CI, Windows test run, production deployment, push, or email delivery occurred. The exact staged C18 scope includes the removals and replacements described above plus RecoveryBoundaryTests and the review/status record.


<a id="r26"></a>
### R26. Active code retains retired-backend terminology

- **Priority/evidence** — P3. After C18, runner diagnostics still mentioned Java and its archive tag; authentication test names and fixture filename used Java terminology, and the development seeder comment named DefaultUserConfig.
- **Action/status** — Removed those references from active source and scripts. Renamed the fixture to `auth-compatibility.json` and updated the test project/callers; SHA-256 equality confirmed its contents were unchanged. BCrypt/HS512 test names are language-neutral. Provenance and restoration information remain in documentation only. Closed locally, uncommitted.
- **Acceptance** — No retired-backend references in tracked or untracked active non-documentation files, while authentication checks and fixture copying still work.

## Post-retirement reference cleanup · December 9, 2026

At the user's request, removed remaining retired-solution references from active scripts, backend configuration diagnostics, the development seed comment, test method names, and fixture paths. Kept the compatibility assertions and unchanged fixture values. The migration test document now identifies the neutral fixture path and records its historical provenance. Git history and documentation remain intact.

Verification: all five AuthCompatibilityTests passed (`/private/tmp/todo-reference-cleanup-native.log`); Playwright configuration discovered all 20 API cases through the headed CLI entry point without executing browser tests; Bash syntax and CRLF-aware diff checks passed. A scan of tracked and untracked active non-documentation files found zero Java/Maven/Spring/JJWT/Lombok/retired-backend-path references. JavaScript dependency names are unrelated and unchanged. No dependency, application behavior or running host was changed. These cleanup changes have not been committed.


<a id="r27"></a>
### R27. Use descriptive names for created test data

- **Priority and status** — P3 maintainability improvement. Closed locally on December 9, 2026; implemented when the user requested the final two items.
- **Evidence** — Development seeding and shared E2E fixtures use opaque names such as `testuser262501`, `newuser123`, and `passwordtestuser`. Examples: `todo-backend/src/TodoBackend.Api/Data/DevelopmentDataSeeder.cs`, `tests-e2e/test-data/login-users.json`, and `tests-e2e/api-test-data/api-auth-full.json`.
- **Impact** — Created records and failure reports do not clearly identify an account's role, state, or scenario. This makes test intent and troubleshooting harder to understand.
- **Action** — Define readable, role/scenario-based names for seeded and dynamically created users and Todo data, for example `active-task-owner`, `pending-approval-applicant`, and `weekly-planning-task`. Keep uniqueness suffixes where isolation requires them. Centralize shared names and update seeders, fixtures, page/spec references, and setup documentation together.
- **Acceptance** — Names explain their purpose without requiring fixture lookup; dynamic records remain unique and independently identifiable; no stale generic-name references remain in active test setup; affected native/Jest/headed Playwright scenarios pass.
- **Implementation boundary** — Implemented through a shared public fixture and readable scenario names. Existing running accounts are not renamed or deleted. See the R27 verification below.


<a id="r28"></a>
### R28. Add focused project documentation and component READMEs

- **Priority and status** — P3 documentation improvement. Closed locally on December 9, 2026 after the user requested the final two items.
- **Reference** — Use the organization and navigation of `/Users/ravishankar/Documents/Learning/test-aut-fmw/complete-test-automation-fmw/docs` as inspiration. Its documentation index and guide headings were inspected read-only. Select topics relevant to this application rather than copying its complete document set or framework-specific content.
- **Evidence and impact** — Current `docs/` mainly contains the review ledger, migration records and undo/redo design. There is no documentation index or component-level README in `todo-frontend`, `todo-backend`, or `tests-e2e`. Contributors must piece together setup, configuration, architecture and test instructions from the root README and historical migration notes.
- **Proposed action** — Add a focused documentation index and relevant guides covering getting started/troubleshooting, current application architecture and request/data/reminder flows, configuration/test/report reference, contribution workflow, and applicable security/data-lifetime guidance. Combine short topics where useful; only add separate diagrams or other guides when they help explain this application. Do not add unrelated plugin, mobile, sample-target or vendor-adapter documentation merely because the reference project has it.
- **Component READMEs** — Add `todo-frontend/README.md`, `todo-backend/README.md`, and `tests-e2e/README.md`. Cover each component's purpose and structure, prerequisites, working directory, startup/build/test commands, configuration, ports/dependencies, reports and troubleshooting as applicable. Link back to the root README and shared guides instead of duplicating detailed instructions.
- **Acceptance** — Root README, documentation index and component READMEs provide clear navigation; commands and settings match the current C#/React implementation; ephemeral database/session/push identity behavior and deferred recovery are explicit; historical migration/backward-compatibility information is clearly separated from current setup. Relevant commands and links are verified, and unavailable platform/hosted checks are labeled accurately.
- **Implementation boundary** — Implemented the focused current guides and component READMEs; historical migration/backward-compatibility notes remain separate. See the R28 documentation verification below.


## Commit review: reference cleanup and deferred review items · December 9, 2026

Reviewed the exact staged follow-up to `9c4e8ca` on `feat/csharp-migration`: script diagnostics (including Windows), backend-config diagnostic, development-seed comment, authentication fixture/method rename and project copy path, fixture provenance, R26 resolution and requested future items R27/R28. README/plan restoration examples now use the retained commit SHA, because the user requested pushing only the migration branch; the archive tag remains local. R27/R28 remain tracking-only, with no test-data rename or new guides implemented.

| Required skill | Outcome |
| --- | --- |
| Code review | Checked all changed callers and fixture copy path. Byte-for-byte equality with the committed fixture confirmed. Only naming/comment/error-text changes; no new runtime behavior or correctness issue identified. |
| Test review | Reused five passing AuthCompatibilityTests against this same source/fixture and 20-case API discovery; renamed methods retain all assertions. No browser execution or broader suite rerun claimed for this cleanup. |
| Coverage review | Focused checks cover renamed fixture loading and all existing compatibility assertions. No behavioral change needing new tests; no measured coverage collected. Existing coverage follow-ups remain open. |
| Documentation review | Verified fixture path, archive SHA availability, R27/R28 scope and reference-project existence. Rollback instructions work without publishing the local archive tag. Windows execution is explicitly unverified. |
| Test modernization | Retain installed runners and neutral scenario naming. Checked current official MSBuild item/copy metadata and Playwright CLI discovery guidance online on December 9. No dependency/runtime upgrade proposed. |
| Security review | Test fixture bytes and public fixture provenance unchanged; production does not load it. No credentials or dependency versions added. No additional security issue identified in this narrow diff; no fresh advisory scan or certification claim. |

References: [MSBuild project items](https://learn.microsoft.com/en-us/visualstudio/msbuild/common-msbuild-project-items?view=vs-2022), [Playwright CLI](https://playwright.dev/docs/test-cli). Bash syntax, CRLF-aware diff checks, fixture equality and the active-reference scan passed. R25 (local runner stall), C11 recovery, existing CI verification gaps, and planned R27/R28 remain open/deferred. Push scope is only `refs/heads/feat/csharp-migration`; no main or archive-tag update is included.


## R10/R14 hosted installation verification · December 9, 2026

Closed R10 and R14 using the successful [PR #40 job](https://github.com/ravs788/todo-solution/actions/runs/48278496703/job/148214481978?pr=40), source `8704e1a`, whose workflow/lockfile inputs match this branch. The job API confirms frontend npm ci, E2E npm ci/browser installation, and headed acceptance succeeded. The original job log identifies Ubuntu 24.04 and two passing smoke cases. This verifies fresh CI installation and browser startup, not a full viewport regression run.

An isolated copy with deliberately inconsistent Playwright manifest/lock versions was rejected by npm ci (exit 1, EUSAGE); the workspace files were untouched. Evidence: `/private/tmp/todo-review-lock-mismatch/verification.log` and `/private/tmp/todo-ci-job-148214481978.log`. Retained [npm ci semantics](https://docs.npmjs.com/cli/v11/commands/npm-ci/) and the existing Ubuntu pin. No test suite was rerun for this documentation-only verification commit; Windows execution remains deferred.

Documentation-only exception applied: documentation-review checked the exact staged Markdown scope against the referenced logs/configuration; no executable file changed. No new finding.


## R9 measured .NET and frontend coverage · December 9, 2026

Added a pinned VSTest coverage collector with API-assembly inclusion and a Jest runtime-source denominator that excludes only tests/setup. Test shell/batch wrappers forward coverage arguments. CI generates, checks and publishes both components' line/branch reports as the `code-coverage` artifact; missing reports fail verification instead of silently appearing successful.

Verified with Release native collection (`/private/tmp/todo-r9-native.log`) and Jest (`/private/tmp/todo-r9-jest.log`). Backend XML is under `todo-backend/test-results/9f7ca1cf-a268-4adf-b918-548531d1e25f/coverage.cobertura.xml`; frontend metrics are in `todo-frontend/coverage/coverage-summary.json`. Configuration YAML and report XML/JSON parsed successfully. Native scans: `/private/tmp/todo-review-coverage-advisories.json`. The full-suite baseline belongs to this working source state; no report is presented as generated by a future commit or hosted job.

[Collector guidance](https://www.nuget.org/packages/coverlet.collector), [VSTest integration](https://github.com/coverlet-coverage/coverlet/blob/master/Documentation/VSTestIntegration.md), and [Microsoft coverage guidance](https://learn.microsoft.com/en-us/dotnet/core/testing/unit-testing-code-coverage) were checked on December 9. New CI artifact publication awaits a future authorized push.

| Required skill | Outcome |
| --- | --- |
| Code review | Reviewed collector/VSTest selection, coverage input filters, argument forwarding and fail-on-missing CI checks. No runtime API behavior changed; no additional defect found. |
| Test review | 100 native tests and all 27 Jest suites ran with instrumentation; 185 Jest cases passed and one remains skipped. Assertions unchanged; reports validate real suite execution. |
| Coverage review | Measured API assembly: 675/836 lines (80.74%), 237/404 branches (58.66%). Frontend runtime sources: 938/1123 lines (83.52%), 528/766 branches (68.92%). Duplicate VSTest output copies are not summed. No universal threshold or coverage-completeness claim. |
| Documentation review | Checked working directories, VSTest runsettings, optional local commands, artifact paths, and disclosure that new CI wiring is locally verified but not yet pushed/executed remotely. |
| Test modernization | Pinned coverlet.collector 10.1.1 after checking official NuGet/VSTest support; explicitly disables MTP integration for this VSTest collector. Retains current xUnit/SDK; no production dependency added. |
| Security review | Collector is test-only PrivateAssets=all. Direct/transitive NuGet advisory query reported no vulnerabilities. Coverage artifacts retain the existing seven-day policy; no secret/configuration payload logging added. Windows execution deferred. |


<a id="r29"></a>
### R29. Todo API scenarios depend on earlier test state

- **Priority/evidence** — P2. `api-todos.spec.ts` stored createdTodoId in one case and reused it in later cases; running get/update/delete alone used an undefined ID. List assertions also depended on earlier creation.
- **Action** — Create a unique owned Todo in each scenario and clean up only IDs created by that test. Verify cases in isolation before enabling the flaky-test gate.
- **Status/acceptance** — Open until its dedicated fix commit records execution; all cases must run independently and retain ownership/persistence assertions.

<a id="r30"></a>
### R30. Approval helper misses users beyond the current page

- **Priority/evidence** — P2. The R25 four-viewport run terminated cleanly but its ui/ui-desktop approval cases failed. `AdminPanelPage.approveUser()` inspected only the visible pending page; existing accounts pushed the newly registered applicant to later pages. It also rechecked only the current active page after a paginated search.
- **Action** — Search bounded by the UI's actual pagination, wait for page changes and real approval responses, and exercise the case with more than one pending page.
- **Status/acceptance** — Open. A real UI registration/approval/login must pass when the owned applicant is beyond page one, without approving unrelated accounts.


## R25 reproducible headed runtime and clean project termination · December 9, 2026

Added .nvmrc (24), a shared Node24/headed runner for shell/batch/npm, and the actual five API/UI projects in place of empty browser projects. The wrapper preserves the child exit code and forwards interruption signals. Pinned Chromium was installed in an isolated cache for the four-project check, then its incomplete default-cache copy was repaired without removing other revisions. No system Chrome profiles were changed.

The user's missing RecoveryUnavailable error came from the long-lived frontend process: the module existed and was tracked. Restarting only frontend with Node24 produced a successful compile and passing login checks; the C# host and memory data stayed running. The invalid initial frontend run is excluded from acceptance. `/private/tmp/todo-r25-ui-matrix.log` is the cleanly terminated four-viewport run. Its two R30 failures are retained as failures and tracked separately; they were not hidden with retries or counted as passes.

Runtime verification includes actual continuation from tablet into desktop and natural runner exit. The resolution establishes a controlled environment and a passing teardown path; it does not assert a proven causal diagnosis of the historical intermittent hang.

| Required skill | Outcome |
| --- | --- |
| Code review | Checked Node version enforcement, exact Node executable reuse, signal/exit propagation and consistent Bash/batch/npm entry points. Removed projects whose test directory did not exist. No new app/runtime endpoint. |
| Test review | CI-matched Node 24.23.0 and pinned Chromium 140 build 1187 completed all four viewport projects in 10.5 minutes and exited 1 for two real R30 assertion failures, without a worker hang. 76 passed/six skipped; only those two cases need focused reruns. API setup had 17 passes before an interrupted stale-frontend run; that interruption is not counted as success. |
| Coverage review | R25 termination path exercised across ui/mobile/tablet/desktop in one command. Positive and negative login and CRUD ran. No claim that one pass proves all future hangs impossible; the previous mixed Node26/systemChrome setup remains outside the reproducible baseline. |
| Documentation review | Updated Node selection, bundled browser defaults and stale-dev-server troubleshooting. Windows runtime remains explicitly deferred. |
| Test modernization | Align local runner to the already successful Node24 CI rather than upgrading Playwright without cause. Use the browser revision tied to the lockfile; a fresh isolated install plus repaired default cache replace the incomplete cached browser. Original root cause remains unconfirmed. |
| Security review | No production dependencies/secrets changed. Installs used official Playwright CDN; cache repair skipped browser garbage collection and preserved user Chrome profiles/other revisions. Browser contexts remained owned by each run. |


## R7 executable ordering regression · December 9, 2026

Scope: `tests-e2e/ui-tests/todo-drag-drop.spec.ts`, README and this ledger. A native pointer drag on page two now verifies the exact complete submitted ID order, the unchanged current page, displayed rows and persistence after reload/API read. Setup uses a unique approved owner; afterEach deletes only that owner's created Todo IDs. The account remains until the ephemeral host stops because there is no account-deletion API.

Verification: `/private/tmp/todo-r7-pointer-drag.log` records **1 passed** on the headed Chromium `ui` project, Node 24, retries disabled. Earlier exploratory drag attempts selected the adjacent row or timed out; strict order assertions caught them. The final pointer gesture and fixture-lifetime cleanup passed. This evidence is reused for the unchanged test; no full UI repeat or new line/branch coverage measurement. Touch gestures remain explicitly skipped.

Current upstream check (December 9, 2026): [Playwright drag actions](https://playwright.dev/docs/input#drag-and-drop) supports native mouse gestures when finer control is required. The repository remains on Playwright 1.55.0; no dependency upgrade.

| Required skill | Outcome |
| --- | --- |
| code-review | Reviewed exact drag source/target, saved request, persisted order and cleanup ownership against TodoList and API contracts; no new unresolved finding. |
| test-review | Real native gesture; exact ID order detects moving an adjacent row; reload prevents an optimistic-only pass. Unique owner isolates data. Earlier failure evidence retained above. |
| coverage-review | Adds executed browser behavior for paginated reorder/persistence. One desktop Chromium scenario; no claim of touch coverage or measured percentage change. |
| documentation-review | Root-CWD command matches wrapper and project/spec paths; prerequisites and retained ephemeral account are explicit. |
| test-modernization-skill | Verified current official drag guidance against installed 1.55 capabilities. Retained runner and actual input gesture; no synthetic DOM event workaround. |
| security-review | No new dependency or production trust boundary; local public development identity only, no token output, cleanup restricted to created IDs. No new advisory scan warranted for this test-only scope. |


## R30 paginated approval regression · December 9, 2026

Scope: AdminPanelPage, RegisterUserPage, the registration/approval browser scenario and this ledger. Pending and active lookup now searches every rendered page with exact username cells and waits for pagination to change, without arbitrary page caps, fixed sleeps, swallowed approval failures or refresh retries. Registration waits for its actual POST response and the login form; the previous Back to login button was already visible before submission.

The scenario creates six uniquely named queued applicants before registering the target through the UI. It asserts the target is absent from the first pending page, approves through the page object, checks ACTIVE status and authenticates the approved user. Cleanup approves only this test's still-pending applicants so they do not pollute later pending searches; accounts remain until the in-memory host stops, as there is no delete-account API. No existing account is approved by cleanup.

Verification: `/private/tmp/todo-r30-approval-final.log` records **2 passed** (`ui`, `ui-desktop`), headed bundled Chromium, Node 24, one worker, no retries. The first focused attempt completed approval/login but missed the required navigation from the retained `/admin` route to the Todo list; that navigation is restored. No application change was required. Existing four-viewport run failures remain recorded under R25; the unrelated UI cases were not repeated.

| Required skill | Outcome |
| --- | --- |
| code-review | Traced GET all-users, POST approval and React pagination/reset behavior. Waits are response/state based; exact usernames avoid substring collisions. No new unresolved defect in this staged scope. |
| test-review | Deterministically exercises later-page lookup even on a fresh host; observes registration completion and login. Removes swallowed failures and redundant first-page-only verification. |
| coverage-review | Executed pending pagination, approval, active lookup and login on two desktop projects. Smaller viewports remain explicitly skipped; no new line/branch instrumentation claimed. |
| documentation-review | Ledger matches final focused logs and explicitly records the retained-route correction, cleanup behavior and test boundaries. |
| test-modernization-skill | December 9 official Playwright retry guidance favors isolated setup; retained installed 1.55 and used existing locator/response assertions. No runner or dependency migration. |
| security-review | Public local fixture admin credentials unchanged. Cleanup matches only unique test-owned applicant names; no token logging or new dependency. Generated artifacts remain ignored; no broad security assurance inferred. |


## R13 and R29 isolated API tests and flaky-gate pilot · December 9, 2026

Scope: Todo API scenarios, main Playwright JSON reporter, opt-in flaky-gate configuration and runner-check spec, README and this ledger. Each Todo scenario now creates its own uniquely titled record, asserts the exact owned ID/title and cleans up only created IDs. The delete case tolerates its own already-deleted record during cleanup. There is no dependency on another test's `createdTodoId`.

Verification on December 9, 2026, Node 24 / Playwright 1.55.0, headed runner: `/private/tmp/todo-r29-all-todos-final.log` records **5 passed**, no retries. `/private/tmp/todo-r29-isolated-id.log` records **1 passed** for get-by-ID alone. Normal JSON now records attempts/status for future retry incidence; the five-case sample had zero flaky cases, which does not establish a long-term flake rate.

The isolated runner-check deliberately fails attempt zero and passes retry one. The enforced pilot exited **1** (`/private/tmp/todo-r13-enforced-final.log`), and the otherwise identical disabled control exited **0** (`/private/tmp/todo-r13-control-final.log`). Both JSON reports were parsed: exactly one flaky test, attempts `failed` then `passed`, no unexpected failures. The gate remains opt-in while normal retry incidence is gathered; default CI continues its existing zero-retry acceptance command. These were local pilot runs, not a new hosted CI execution. The intentional fault is excluded by every normal API/UI project's testDir. No full UI matrix was repeated.

Upstream research (December 9, 2026): [failOnFlakyTests](https://playwright.dev/docs/api/class-testconfig#test-config-fail-on-flaky-tests), [retry isolation](https://playwright.dev/docs/test-retries) and [JSON reporting](https://playwright.dev/docs/test-reporters#json-reporter). The installed CLI exposes the gate and the local pilot demonstrates its behavior; no upgrade or new reporter dependency was needed. The built-in reporter is retained instead of adding another reporting service. Wider gate enforcement is intentionally deferred until retry data supports that decision.

| Required skill | Outcome |
| --- | --- |
| code-review | Reviewed exact staged fixtures/configuration and wrapper forwarding. Separate artifact directories prevent pilot/control collisions; production acceptance remains unchanged. No new unresolved finding. |
| test-review | Exact owned IDs/titles replace prefix/list-length assertions. Five independent cases and an isolated lookup passed. Positive/negative gate controls distinguish retry rejection from an ordinary failing test. |
| coverage-review | Executed create/list/get/update/delete and single-case isolation, plus both gate branches. These are scenario results, not new application line/branch measurements; prior R9 measurements are not recalculated. |
| documentation-review | Verified root-CWD commands, expected exit codes, report paths, required running API for application tests and app-free pilot. Explicitly distinguishes local evidence, hosted CI and opt-in enforcement. |
| test-modernization-skill | Current primary guidance above checked against installed 1.55 and CLI help. Minimal isolation/JSON/pilot changes adopted; broad gate enforcement deferred pending measured retry incidence. |
| security-review | No dependency or application auth change. Tokens remain in request headers without explicit output. Owned-ID cleanup preserves unrelated Todos; local generated JSON is ignored and existing CI artifact retention applies. No new vulnerability claim or advisory scan. |


## Backend directory rename · December 9, 2026

Scope: move all 48 tracked C# backend files to `todo-backend/`; update Bash/Windows launcher and test-runner paths, hosted SDK/coverage/artifact paths, README and migration/review documentation. All moved backend files are byte-for-byte unchanged. Relative solution and project references remain valid. The ignored local `.vscode/settings.json` now selects `todo-backend/TodoBackend.slnx`; this machine-specific setting is not included in the commit.

Verification: `bash sh-scripts/run_csharp_tests.sh --configuration Release --collect:"XPlat Code Coverage" --settings coverage.runsettings` built the solution and executed **100 passed, 0 failed, 0 skipped** using the previously authorized native .NET exception. Evidence: `/private/tmp/todo-backend-rename-tests.log`; new coverage XML: `todo-backend/test-results/ba8abf4c-8e79-4c49-bd35-908c5d45b397/coverage.cobertura.xml`, parsed with nonzero line/branch denominators. Bash syntax and CI YAML parsing passed. No remaining active tracked reference to the prior directory name. Existing app processes were not restarted, preserving the running in-memory data. No frontend/UI behavior changed, so the UI matrix was not repeated. Hosted CI and Windows execution were not run.

| Required skill | Outcome |
| --- | --- |
| code-review | Exact staged rename/path scope checked against solution/project references, scripts and CI callers. All 48 backend files retain identical contents; no new unresolved finding. |
| test-review | Native runner resolves the relocated solution, discovers and passes all 100 cases. Existing test semantics and isolation are unchanged; no redundant rename-only test added. |
| coverage-review | New-path Cobertura collection succeeds with nonzero line/branch denominators. This verifies collection/artifact location locally, not a new hosted publication or changed-line coverage claim. |
| documentation-review | Solution/SDK/test/report paths updated in root and migration documentation. Local editor selection updated without committing ignored workspace settings. Historical archived Java references retain their historical context. |
| test-modernization-skill | December 9 primary [dotnet test guidance](https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-test) checked: .NET 10 retains VSTest selection and the existing collector configuration. Folder rename requires no SDK, runner or dependency upgrade; existing stack retained and validated. |
| security-review | No package, credential, application trust-boundary or CI permission change. Backend-local ignore rules move with the source; generated bin/obj/test reports stay untracked. Existing dependency evidence reused only for unchanged package versions; no new advisory scan claimed. |


## R27 descriptive shared development data · December 9, 2026

Scope: shared `test-data/development-accounts.json`, embedded C# seeder resource and seed tests, Playwright account resolver/scenario fixtures/spec references, three Jest test files and setup documentation. `active-task-owner` identifies the shared USER; `admin` remains the administrator. Both seeder and browser fixtures resolve the same public definitions. Scenario files select account roles, dynamic registrations use readable purpose prefixes plus UUIDs, and task titles describe planning/review/maintenance activities. Removed unused duplicated credentials from URL config files. Immutable authentication compatibility vectors remain byte-for-byte unchanged.

The current in-memory backend was preserved. An explicit temporary Playwright provisioning check added and approved the readable task owner alongside existing users (1 passed, `/private/tmp/todo-r27-local-fixture.log`); the temporary spec was removed after use. A fresh seeded host creates only the configured public accounts. Production still ignores DevelopmentData and repeated seeding preserves existing credentials/status/roles.

Verification: **4 native seed tests passed** (`/private/tmp/todo-r27-native.log`); **29 Jest tests across 3 affected suites passed** (`/private/tmp/todo-r27-jest.log`); **17 API passed, 3 recovery cases skipped** (`/private/tmp/todo-r27-api.log`). Headed primary UI selection: six cases passed initially; two admin setup cases caught an implementation-time `administrator` import/local-response name collision. Both locals were renamed `adminLogin`, and those two cases then passed (`/private/tmp/todo-r27-ui-corrected.log`). This fixed-before-commit finding is recorded under R27's account-resolver integration. Across the final relevant evidence, all eight selected login/CRUD/drag/completion/regular activity/tags/history/approval flows pass without retries. Initial failures remain in `/private/tmp/todo-r27-ui.log`; this is not represented as a single clean eight-case run. No full viewport repeat or fresh coverage percentage is claimed.

Static checks found no old generic account names or `Test Todo` titles in active C#/Playwright setup. Shared JSON roles resolve to declared accounts, and removed config credential keys had no consumers. No dependency versions changed.

| Required skill | Outcome |
| --- | --- |
| code-review | Exact staged account-resource wiring, relative embed path, resolver consumers and preserved data lifetimes checked. Fixed the import/local identifier collision before commit; no unresolved new finding. |
| test-review | Fixture roles/credentials resolve centrally without overriding negative login inputs. Unique dynamic prefixes retained. Native seed gate/idempotence, affected Jest, API and eight relevant headed UI flows verified; recovery remains deferred. |
| coverage-review | 4 native, 29 Jest, 17 active API plus eight selected UI scenarios cover seed environment gates and changed fixture consumers. Smaller viewports and new percentages were not measured; compatibility-vector bytes unchanged. |
| documentation-review | Root credentials table and fixture-source links match the single JSON definition. Distinguishes fresh seeding, existing in-memory accounts and the explicit local provision step. |
| test-modernization-skill | December 9 current primary guidance checked: [MSBuild resource logical names](https://learn.microsoft.com/en-us/dotnet/core/resources/manifest-file-names#logicalname-metadata) and [Playwright isolation](https://playwright.dev/docs/best-practices#make-tests-as-isolated-as-possible). Retained existing toolchain; a shared resource removes drift without a configuration service or package upgrade. |
| security-review | Fixture secrets were already public local development data; shared embedding does not enable seeding in Production. No token output or dependency changes. Preserved existing users/credentials, immutable signed fixtures and ignored diagnostics. No new advisory scan claimed. |


## Headless UI default requested by user · December 9, 2026

Scope: shared Playwright runner/configuration, npm debug alias, Bash status text, reusable CI acceptance command and README. The user replaced the earlier headed-only preference with headless runs by default, reserving headed mode for local debugging. Removed the wrapper's forced `--headed`, set headless in the base config and made `npm run test:headed` explicitly forward the debug flag. CI now calls the same headless runner without Xvfb. `--headed` and `--debug` continue to pass through to the installed CLI. No dependency, test assertion, backend or frontend runtime source changed.

Verification: primary UI suite through the normal default entry point, Node 24 / bundled Chromium, one worker / zero retries: **21 passed, 1 recovery case skipped, 0 flaky, 0 failed**, in 2.3 minutes (`/private/tmp/todo-headless-default-ui.log`). Parsed the JSON stats to confirm these totals. This run also verifies the final R27 fixtures across the whole primary UI project. Bash and wrapper syntax checks passed; Ruby Psych parsed workflow YAML. Hosted workflow and additional viewport projects were not executed. Headed override was inspected against the CLI help/passthrough rather than opening another debug window.

| Required skill | Outcome |
| --- | --- |
| code-review | Exact staged defaults, wrapper forwarding, npm alias and both CI tag branches checked; ordinary commands no longer force a visible window. No new unresolved finding. |
| test-review | Same assertions/data and zero retries used for all 22 primary UI cases; deferred recovery remains skipped rather than counted as a pass. |
| coverage-review | Full primary UI behavior passed under the new headless default. No claim of extra viewport coverage or changed line/branch percentages. |
| documentation-review | README/status/debug alias match the new default and explicit debugging flags. Prior headed execution records remain historical evidence. |
| test-modernization-skill | Current [Playwright CLI guidance](https://playwright.dev/docs/test-cli) and installed 1.55 CLI help support explicit headed/debug overrides. Retained Chromium/toolchain and removed only unnecessary display wrapping from CI. |
| security-review | No new dependency, permission, credential, network target or artifact scope. Headless mode does not change application authorization or report sensitivity; existing retention/ignore rules remain. |


## R28 current project guides and component READMEs · December 9, 2026

Scope: root README navigation, `docs/README.md`, GETTING_STARTED, ARCHITECTURE, REFERENCE, CONTRIBUTING, SECURITY, all three component READMEs and this ledger. Added only application-relevant topics inspired by the reference framework's documentation index. Migration/backward-compatibility records remain a clearly labeled historical section; no unrelated plugin/mobile-framework guide was copied.

The guides cover full-checkout/SDK/Node prerequisites, install and working directories, launch/build/test commands, public shared fixtures, configuration/env precedence, ports/CORS, owner/auth/reminder flows, in-memory data/JWT/VAPID lifetime, reports/coverage, CI selection/retention, local diagnostics, contribution reviews and deferred recovery. They reflect the user's new headless default and explicit headed/debug overrides. No application/configuration/test source changes in this commit.

Documentation-review verified all **88 local links/anchors**, **30 Bash script references** and balanced fences across the ten root/new documents (`/private/tmp/check_todo_docs.py`). Cross-checked commands/settings against the launcher/test scripts, manifests, solution/SDK pin, shared fixture, Program/controllers/services/worker and current reusable workflow; Ruby Psych parsed CI YAML. Build/run command targets were inspected rather than executed for prose verification. Reused current R27 native/Jest/API evidence and the subsequent 21-pass/1-deferred headless primary UI run only where behavior remains unchanged. No extra UI run was needed. Windows execution, fresh hosted CI and real external push delivery remain explicitly unverified. No new actionable documentation defect remained after checking.

R27 and R28 are now closed locally. This does not implement deferred C11 recovery or claim a pushed/hosted result.

Documentation-only exception applied: documentation-review checked the exact staged Markdown scope against the referenced logs/configuration; no executable file changed. No new finding.


<a id="r31"></a>
### R31. Modernize visual design and interaction robustness

- **Priority and status** — P3 product/maintainability improvement. Closed locally after U10 on December 9, 2026.
- **Evidence** — User requested a more modern, polished and robust look and feel across the application. The current React views include `todo-frontend/src/components/TodoList.js`, `TodoForm.js` and `AdminPanel.js`, with component CSS and inline styling. This entry records a design initiative; it does not claim that a visual, usability or accessibility audit has already established specific defects.
- **Impact** — A consistent visual language and predictable interaction states would improve navigation, readability and confidence when managing tasks, accounts and settings.
- **Action** — Assess the current UI and define an incremental modernization plan covering shared layout/navigation, typography, spacing, color/contrast, reusable controls, forms, Todo lists, approval and settings screens. Include responsive behavior, keyboard/focus handling, accessible labels, readable validation, and consistent loading/empty/error/success states. Review interaction robustness such as preventing duplicate submissions, preserving input on failure and clearly communicating failed or reverted updates. Implement in small related slices while preserving existing behavior and API contracts.
- **External inputs** — During design discovery, compare relevant existing task/productivity applications and public design systems. Record source links and the specific patterns that fit this app, gather user-provided examples/preferences where available, and develop concrete screen/component mockups. Evaluate external design tools or component libraries only when they offer a clear benefit; record compatibility, accessibility and maintenance tradeoffs before adding a dependency. No external application research or integration is performed by this tracking change.
- **Acceptance** — Document a coherent design direction and reusable styling/component conventions; apply them consistently to the agreed screens; verify desktop/tablet/mobile layouts and keyboard/focus/contrast behavior; exercise relevant loading/error/retry/validation states; preserve working auth, admin approval, Todo CRUD/order/history and push flows. Add focused Jest/Playwright regression coverage where behavior changes, run UI tests headless by default with headed mode for local debugging, and record validation evidence and remaining limits. Deferred email/password recovery must remain clearly unavailable.
- **Plan** — [UI modernization plan](plans/archive/ui-modernization/ui-modernization-plan.md) prepared on December 9, 2026, with U01–U10 delivery milestones, external references, technical choices and validation criteria. U01–U10 are complete, including final regression and cleanup; R31 is closed locally.
- **Implementation boundary** — U01–U10 implementation is complete on `feat/ui-modernization-implementation`; R39/R44 are resolved. No recovery, external integration or backend persistence scope added.

- **Verified resolution** — U01–U10 are complete with pastel light/dark screens, preserved C# contracts, robust form/read feedback, responsive navigation/list/admin/settings, shared working history and targeted accessibility checks. Final native, primary API/UI, affected viewport and build evidence is recorded in the U10 milestone. R33–R44 are resolved locally. Recovery remains disabled/deferred; no hosted deployment, real notification-delivery or full accessibility certification claimed.

## R31 tracking review · December 9, 2026

Scope: `docs/REVIEW.md` only. Documentation-review checked the new stable ID, open-item count, detail anchor, referenced component paths and consistency with current contribution/test guidance. R31 is explicitly a requested future design improvement, not a completed audit or implementation. External references/tooling are discovery inputs to evaluate later, with no selected dependency or research result implied. Markdown-only exception applied; the other five review skills are not required. No tests were run for this ledger-only update. Pre-existing untracked files were left untouched.


<a id="r32"></a>
### R32. Generated .NET output outside the current backend appears as untracked

- **Priority/status** — P3; closed locally on December 9, 2026.
- **Evidence/impact** — 31 generated files reappeared under the prior backend path's API/test `obj/` directories. The moved backend-local ignore file no longer covered that location, cluttering Git status and risking accidental staging. The recreating process was not identified.
- **Action** — Added repository-wide directory-only `**/bin/` and `**/obj/` rules. No files deleted and no source directory broadly ignored.
- **Acceptance/verification** — `git check-ignore` confirms all 31 existing artifacts are ignored, current backend bin/obj paths are covered, and representative API/test source files remain visible. No tracked bin/obj files existed. Runtime tests are unnecessary for this ignore-only behavior change.

## R32 commit review · December 9, 2026

Exact staged scope: `.gitignore` and this ledger.

| Required skill | Outcome |
| --- | --- |
| code-review | Directory-only rules cover generated output at any depth; no source edits/deletions or tracked-output migration. |
| test-review | Used positive artifact and negative source-path checks with Git; no application assertion changed. |
| coverage-review | All 31 observed artifacts plus current backend output paths checked. No runtime or measured coverage claim. |
| documentation-review | Rule comments and ledger match checks and preserve the unknown origin of recreated output. |
| test-modernization-skill | December 9 current [Git ignore reference](https://git-scm.com/docs/gitignore) confirms recursive/directory-only matching. Existing tooling retained; no dependency change or new test framework needed. |
| security-review | Reduces accidental staging of build caches; does not redact artifacts or affect already tracked files. Representative source stays visible; no new secret, permission or dependency. |


## R31 modernization plan documentation review · December 9, 2026

Scope: `docs/plans/ui-modernization-plan.md`, documentation-index navigation and R31's plan link/status in this ledger. Documentation-review checked source/manifest/theme/layout references, U01–U10 dependency order, headless test defaults, existing backend/recovery boundaries and local links/anchors. Primary public references from Todoist, Linear, Primer, Carbon, W3C, Radix and React were opened on December 9. They support candidate patterns/guidance, not an authenticated app audit or a dependency selection. The plan distinguishes inspected source, historical test evidence and proposed future verification. All implementation milestones remain not started; R31 stays open. Validated 27 local links/anchors across the plan/index and 10 unique ordered milestones; staged whitespace checks passed. Markdown-only exception applies; no application tests were run for this planning change.


<a id="r33"></a>
### R33. Navigation overflows narrow screens and duplicates logout

- **Priority/status** — P2; closed locally December 9, 2026 after U04; originally observed during U01.
- **Evidence/impact** — At 375px, document width 539px and Logout extends to 539.33px; authenticated views have no main landmark; admin shows two Logout buttons. See the [U01 baseline](plans/archive/ui-modernization/ui-modernization-baseline.md) and its local evidence paths.
- **Action** — Use one responsive shell with reachable navigation, one logout action, active route semantics and a main/skip target.
- **Acceptance** — Verify signed-in USER and ADMIN navigation and keyboard focus at 375/768/1280px without page overflow.
- **Resolution** — [U04 shell](plans/archive/ui-modernization/ui-modernization-shell.md) uses a wrapping header, named main/skip target, active navigation and one logout flow. Eight headed owner/admin viewport checks and the full primary UI suite pass. The toolbar JSX edit regression was caught by parsing and fixed before commit; final handlers and undo/redo behavior are verified. Feature-specific content findings remain separate.


<a id="r34"></a>
### R34. Task layout and breakpoint rules prevent readable responsive views

- **Priority/status** — P2; closed locally, observed December 9, 2026 during U01.
- **Evidence/impact** — Task container is 540px at both 1280px and 768px. Narrow task headings/content break into letter columns and paging/actions crowd; layout.css uses unsupported var() in media query conditions. See the [U01 baseline](plans/archive/ui-modernization/ui-modernization-baseline.md) and its local evidence paths.
- **Action** — Use supported breakpoint conditions, a useful desktop content width and a task layout/pager that remains readable and operable on narrow screens.
- **Acceptance** — Verify long-title rows, all actions and paging at all three widths in both themes; a desktop-only width change is insufficient.
- **Progress** — U03 corrects the invalid media query conditions; headed checks verify 720/960px task containers at 768/1280px. At U03, narrow task/paging layout remained pending; U06 completes that work.
- **Planned milestone** — U03/U06; now verified locally.


- **Verified resolution** — U06 uses readable stacked rows below 1000px, wrapping long content, pastel status/tag tokens and flow-based pagination. Twelve headed state/viewport cases pass. A legacy table-header position override was caught by visual review and fixed using scoped specificity; new mobile accessible-name test selectors were corrected before commit. U03 had already corrected invalid media conditions.

<a id="r35"></a>

### R35. Failed or pending task loads appear as an empty list

- **Priority/status** — P2; closed locally, observed December 9, 2026 during U01.
- **Evidence/impact** — A mocked GET /api/todos 503 produces No todos found. with zero alerts/error feedback; a held response also shows an empty-state message. See the [U01 baseline](plans/archive/ui-modernization/ui-modernization-baseline.md) and its local evidence paths.
- **Action** — Represent loading, empty/filter-empty and failure separately and offer an explicit retry after a failed read.
- **Acceptance** — Controlled delayed, failed, successful and empty reads show the correct state; retry restores data without losing the intended view.
- **Planned milestone** — U06; now verified locally.


- **Verified resolution** — U06 distinguishes loading, read failure with explicit Retry, empty workspace and empty filter results. Version checks ignore older overlapping reads and unmounted responses. Controlled headed tests verify delay/failure/retry/stale responses across all four projects.

<a id="r36"></a>

### R36. Task creation can submit twice and hides request failures

- **Priority/status** — P2; closed locally, observed December 9, 2026 during U01.
- **Evidence/impact** — With POST /api/todos mocked to 503, double-clicking Create Todo sends two POSTs, leaves the button enabled and shows no error. Input remains present. See the [U01 baseline](plans/archive/ui-modernization/ui-modernization-baseline.md) and its local evidence paths.
- **Action** — Guard pending submission, expose progress/error state, preserve input and provide safe explicit retry without blindly replaying writes.
- **Acceptance** — A delayed double-click sends one request; failure preserves fields and announces the problem; a successful explicit retry follows the existing navigation flow.
- **Planned milestone** — U07; findings remain open until the corresponding behavior is verified.


- **Verified resolution** — U07 synchronous locks and busy controls prevent repeated create/edit/delete requests. Failed writes retain form input and announce the failure with explicit guidance to check the list before retrying ambiguous network outcomes. Ten final headed desktop/mobile cases and real task workflows verify the behavior.

## U01 baseline milestone review · December 9, 2026

Exact scope: baseline/inventory Markdown, milestone status and this ledger. Documentation-review traced measurements to `/private/tmp/todo-u01-checks.log`, captures and build output. Recorded the exploratory Chrome version, source baseline, ignored/local artifact locations, capture-helper failures, remaining accessibility/performance limits, temporary headed execution preference and the single implementation branch. R33–R36 are reproducible product findings; no source fix or final acceptance is claimed. Milestone U01 is complete as a baseline/inventory, with later checks explicitly deferred. Markdown-only review exception applies; no new unit/native suite was run, and the production build is not described as test execution.


## U02 design proposal milestone review · December 9, 2026

Exact scope: standalone design-preview HTML, U02 design direction, plan status and this ledger. U02 is complete as a design composition and component/state proposal; application implementation begins in U03. No external package, asset, service or backend connection added. The whole modernization stays on `feat/ui-modernization-implementation`.

Headed Playwright CLI/Chrome 158 rendered **30 combinations** across 1280/768/375px, both themes, task/form views and relevant ready/empty/error states. Every combination stayed within viewport width, and the form's preview-only feedback appeared on submit (`/private/tmp/todo-u02-preview.log`). Representative desktop-light and narrow-dark screenshots were visually inspected. Images remain ignored under `tests-e2e/test-results/ui-modernization/u02/`. The final state control explicitly restricts empty state to the task list; that transition received a focused check. These are prototype checks, not passing application acceptance, measured application coverage or full accessibility certification.

| Required skill | Outcome |
| --- | --- |
| code-review | Reviewed local preview state transitions, semantic markup and responsive rules; preview-only actions cannot mutate the backend. Empty-list control cannot select an irrelevant form state. No unresolved new finding. |
| test-review | Asserted visible screen/error/empty states, bounded overflow and preview form feedback through the CLI; disabled non-preview actions are explicit. |
| coverage-review | 30 prototype combinations checked; application features/history/reorder and assistive technologies remain outside this prototype evidence. |
| documentation-review | Design decisions, candidate references, mockup limitations and milestone dependency/status match source and validation. |
| test-modernization-skill | Reused December 9 primary product/Primer/Carbon/WCAG/MDN references from planning and U01; retained existing React/testing stack. No framework adoption inferred from a pattern reference. |
| security-review | No external requests, persistence, tokens, third-party scripts/assets or dependencies. Fixed preview state changes use no HTML injection; fixtures are synthetic display content. |


## U03 pastel foundations milestone review · December 9, 2026

Exact scope: scoped UI CSS, Button/Feedback primitives and busy-button test, original public SVG task mark, Login presentation/error assertion, literal shared breakpoints, focused UI-foundation spec, updated pastel design preview/direction, frontend guide, plan/status/foundations evidence, generated CLI ignore rule and this ledger. U03 is complete; user requests for soft pastel colors, one branch, milestone commits and temporarily headed checks are reflected. No dependency, backend contract, login callback or default test-mode change.

Verification: **186 Jest passed / 1 skip (28 suites)**; existing primary headed UI **21 passed / 1 recovery skip**, zero retries; final pastel foundation check **4 projects passed**, both themes, with rendered contrast/focus/width assertions. Production build passes: gzip 95.28 kB JS and 37.30 kB CSS. [U03 evidence](plans/archive/ui-modernization/ui-modernization-foundations.md) distinguishes pre-refinement functional evidence from final pastel checks and records the source/log/report paths. Native backend, hosted CI and full accessibility/physical-device checks were not run. R34 is partially addressed by supported breakpoints, not closed; R31 and R33–R36 remain open.

| Required skill | Outcome |
| --- | --- |
| code-review | Reviewed staged control props, native button type/disabled/busy composition, feedback semantics, preserved login side effects and stylesheet scope. Literal queries align with existing breakpoint values; no untracked diagnostics staged. No new unresolved finding. |
| test-review | Existing login failure now asserts an announced alert. Busy-control test checks form submission/blocked activation rather than CSS classes. UI checks use rendered opaque colors, reduced motion, explicit theme waits and real login; no fixed sleeps or retries added. |
| coverage-review | Busy/ready native button semantics, login success/failure and existing workflows exercised; final color/focus/width checks cover four projects. No new line/branch percentage or full contrast/a11y certification claimed. |
| documentation-review | Updated plan and component guide match the actual pastel scope, temporary headed preference and U04 next step. Build deltas/evidence provenance and unresolved consumer behavior remain explicit. |
| test-modernization-skill | Reused December 9 primary design/WCAG/Playwright references and the directly checked [MDN media-query limitation](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascading_variables/Using_custom_properties). Retained React/Bootstrap/Jest/Playwright and adopted native controls/scoped tokens; no package/tool migration. |
| security-review | No new dependency/network destination, HTML injection, token handling or permission changes. SVG is static original markup. Generated CLI snapshots are ignored, not redacted or published; auth/owner/recovery boundaries remain unchanged. |


<a id="r37"></a>
### R37. Legacy admin table loses text contrast in dark mode

- **Priority/status** — P2; closed locally, observed during U04 screenshot review on December 9, 2026; planned U08.
- **Evidence/impact** — In the dark admin view, the Username cell inherits pale text while the table keeps a hardcoded light background. Headed CLI inspection measured `rgb(243, 238, 248)` on `rgb(249, 251, 252)`, computed ratio **1.10:1** (`/private/tmp/todo-u04-admin-contrast.log`). The U01 dark admin image already showed the legacy light-table/pale-text mismatch. Usernames become difficult to read; passing header bounds does not establish nested-content readability. Source: `todo-frontend/src/components/AdminPanel.js`, its inline table styles and inherited theme text.
- **Action** — During U08, migrate admin table/surface/text tokens together for both themes; preserve responsive visibility and approval semantics.
- **Acceptance** — Verify readable usernames/status/action states in ACTIVE and PENDING views at the planned widths and both themes, with normal text contrast at least 4.5:1 and the existing approval/role scenarios passing. No full accessibility certification is implied by that specific check.

- **Verified resolution** — U08 replaces hardcoded admin colors with surface/text/status tokens. Nine headless desktop/mobile/tablet cases verify ACTIVE/PENDING username contrast ≥4.5:1 in both themes, no document overflow and later-page approval failure/recovery; screenshots retained locally.

## U04 responsive shell milestone review · December 9, 2026

Exact scope: AppShell/App routing/logout integration, shared toolbar/button/feedback styling imports, removal of duplicate TopBar mounts, shell CSS, shell unit/browser checks, moved history locator and related test assertions, milestone evidence/plan/component guidance and this ledger. Six reviews applied to the staged change. U04 completes R33 on the same implementation branch; no push or external dependency added.

Evidence: **190 Jest passed / 1 skip / 29 suites**; focused headed workflow **3 passed**; headed owner/admin viewport matrix **8 passed**; final primary headed UI **24 passed / 1 deferred recovery skip**, zero retries; production build passes at 95.66 kB JS / 37.72 kB CSS gzip. [Milestone details](plans/archive/ui-modernization/ui-modernization-shell.md) retain logs, screenshot locations and initial parser-failure provenance. R37 is newly logged for the unmigrated admin content; R31 and R34–R37 remain open. No native/backend, hosted CI, Windows or comprehensive accessibility result claimed.

| Required skill | Outcome |
| --- | --- |
| code-review | Reviewed shared role condition, existing route paths, login/logout transition, clear-history/toast/auth order, focus target and preserved history handlers. An overly broad toolbar edit caused a parser failure; corrected before commit and covered by final tests under R33. No unresolved new shell defect identified. |
| test-review | Shell unit checks use real routing/theme/history providers; browser checks assert role-appropriate links, active state, one logout/main, header bounds, keyboard focus and storage cleanup/relogin. History helper now targets the named action group. Inline-opacity checks were replaced by retained native disabled/action assertions plus headed visual evidence; no forced click or retry added. |
| coverage-review | Primary routes/CRUD/history/approval and both account roles verified; eight shell cases cover four projects/two themes. Source/backend unchanged beyond frontend integration. No new line/branch percentage or proof of all nested content/readability claimed; R37 records the observed gap. |
| documentation-review | Plan/status, U04 guide and component notes match implementation, executed results and user branch/headed preferences. R33 closure is separate from outstanding content work and R37. |
| test-modernization-skill | December 9 primary [React Router v6 NavLink guidance](https://reactrouter.com/6.30.3/components/nav-link) and [W3C skip-link technique G1](https://www.w3.org/WAI/WCAG22/Techniques/general/G1) checked against retained v6/native controls. No router, component or test-stack upgrade required. |
| security-review | Logout removes browser token/history through existing contexts, clears in-memory history/toasts and replaces the route; role visibility is not presented as backend authorization. No JWT/server permission, endpoint, dependency, token logging or artifact-publication change. R37 is a legibility defect, not an authorization bypass. |


<a id="r38"></a>
### R38. Authentication forms allow repeated submissions and lose approval feedback

- **Priority/status** — P2; closed locally, December 9, 2026.
- **Evidence/impact** — Login/Register had no in-flight guard; Register redirected immediately, discarding its local approval message. Plain-text C# error responses could also fail JSON parsing.
- **Action/resolution** — U05 adds synchronous request locks and busy states, preserves failed input, handles non-JSON errors safely, and carries registration approval guidance to the login view. No recovery service is enabled.
- **Acceptance** — Deferred-request tests prove one request before completion, visible failure and safe explicit retry; real registration/approval/login passes.


## U05 Authentication forms and feedback review · December 9, 2026

Scope: this milestone’s staged frontend, focused tests and documentation. 192 Jest passed / 1 existing skip (30 suites), `/private/tmp/todo-u05-jest.log`. Primary headed authentication/registration suite: 13 passed, `/private/tmp/todo-u05-ui.log`. Final headed desktop/mobile check: 7 passed / 1 existing narrow-registration skip, `/private/tmp/todo-u05-final-ui.log`; controlled failure/validation cases pass on mobile and desktop.

| Required skill | Outcome |
| --- | --- |
| code-review | Traced C# login/register response shapes, synchronous locks, finally release, failed-input retention and registration redirect. R38 fixed before commit. |
| test-review | Deferred promises verify duplicate suppression and explicit retry; browser interception covers controlled 503 responses separately from real registration/approval/login. Existing labels/placeholders retained. |
| coverage-review | Normal, invalid/empty, mismatched, pending submission and failed paths covered. No measured line/branch coverage claimed. Recovery capability remains untested because unavailable. |
| documentation-review | Milestone/status and R38 match implemented scope; native/backend code unchanged. Final evidence appended before commit. |
| test-modernization-skill | December 9 official [MDN autocomplete](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/autocomplete) and [Playwright network](https://playwright.dev/docs/network) guidance checked. Retained native inputs and installed Playwright 1.55 APIs; no package upgrades. |
| security-review | No dependency, destination, backend authorization or recovery change. React renders messages as text; generic login rejection retained. Passwords/tokens are not added to diagnostics or persistent stores. No new advisory scan; scope is changed frontend behavior. |


<a id="r39"></a>
### R39. Legacy UI CRUD scenarios can pass against unrelated records

- **Priority/status** — P2; closed locally, December 9, 2026.
- **Evidence/impact** — todo-crud-user.spec.ts bulk scenario catches edit errors, counts arbitrary rows and reuses fixed titles; cleanup can silently leave records. New loading behavior exposed immediate count races. These checks do not prove each advertised operation on owned records.
- **Action/resolution** — U06 replaces obsolete style selectors and awaits rendered data. U10 will finish replacing weak legacy CRUD cases with independently owned records and asserted cleanup.
- **Acceptance** — Each advertised create/edit/filter/completion/bulk behavior must fail on unsuccessful actions, use unique owned records and clean those exact IDs.


- **Verified resolution** — U10 rewrites all six legacy CRUD scenarios with unique purpose-based names, independently authenticated browser contexts, exact owned IDs and asserted cleanup. Create/edit/delete wait for and assert the corresponding HTTP result plus UI state. Type, completion restrictions, filtering, validation/details and bulk edits/deletes have explicit assertions; no swallowed operation/cleanup failures or forced clicks. Six cases pass in primary and all three viewport projects.

## U06 Task list and read feedback review · December 9, 2026

Scope: this milestone’s staged frontend, focused tests and documentation. 192 Jest passed / 1 existing skip (30 suites), `/private/tmp/todo-u06-jest.log`. Final headed state/viewport matrix: 12 passed, `/private/tmp/todo-u06-matrix-pass.log`, both themes in the long-content/layout case. Preserved screenshots: `tests-e2e/test-results/ui-modernization/u06/matrix/`. Real persisted drag/page-two and history checks passed in `/private/tmp/todo-u06-regression.log`; its initial CRUD failures were obsolete Bootstrap locators/immediate row counts, corrected before commit. Final CRUD: 6 passed, `/private/tmp/todo-u06-crud-final.log`.

| Required skill | Outcome |
| --- | --- |
| code-review | Traced list fetch/cleanup/versioning, filtered pagination clamps, complete-ID reorder payload and rollback. Closed R34/R35. Scoped mobile table-header rule fixes the legacy position override caught visually. Delete mutation hardening remains U07. |
| test-review | New tests separate controlled read/reorder failures from real C# persistence. Corrected initial cell-name selectors after inspecting mobile labels and scoped them to the named row. Migrated old style-based helpers and awaited data; weak existing bulk/cleanup behavior logged R39 for U10. Initial failed logs retained. |
| coverage-review | Four viewport projects cover loading/failure/retry/stale results, long content, filters, pagination and keyboard ordering; both themes checked. Real drag persistence/page retention and history also exercised. No measured coverage percentage or complete assistive-technology claim. |
| documentation-review | Plan and U06 guide match source and evidence. R34/R35 closure excludes upcoming form/admin work and R39. API and startup docs require no change. |
| test-modernization-skill | December 9 [React effect cleanup](https://react.dev/reference/react/useEffect#fetching-data-with-effects) and [W3C reflow](https://www.w3.org/WAI/WCAG22/Understanding/reflow.html) checked. Retained React 19-compatible hooks, native table controls and pinned Playwright; no package change. |
| security-review | No new endpoint, dependency, token storage or HTML injection. Role/ownership enforcement stays on C#; controlled fixtures intercept list responses only. Screenshots use synthetic task text and remain ignored; no new advisory scan. |


<a id="r40"></a>
### R40. Task editors hide failure and offer unsupported edits

- **Priority/status** — P2; closed locally, December 9, 2026.
- **Evidence/impact** — TodoUpdate swallowed load/save failures and could show a blank editor after failed reads; delete paths could reject without feedback; Details used an unscoped global fallback for delete data. Tag removal used a focusable span without keyboard activation. C# compatibility tests intentionally ignore start-date updates despite the old editable field.
- **Action/resolution** — U07 adds guarded create/update/delete states, blocks failed-load edits, safe retry guidance, full navigation-state handoff and native tag buttons. Update Start Date is now read-only with an explanation; the backend contract is retained.
- **Acceptance** — Controlled desktop/mobile tests cover failures, retained input, duplicate suppression, read-only start date, tag Space activation and no redirect after leaving a pending save.


<a id="r41"></a>
### R41. Delete undo loses metadata and redo repeats history registration

- **Priority/status** — P2; closed locally, December 9, 2026.
- **Evidence/impact** — Delete command recreation omitted priority/reminderAt; redo filtered by the original ID even after recreation assigned a new ID, and each do() registered again in shared history.
- **Action/resolution** — U07 carries the full list/details payload, restores priority/reminderAt, removes the current command ID and registers the deletion once. Global stale delete fallback removed.
- **Acceptance** — Unit regression exercises delete/undo/redo, preserved metadata and removed restored-ID state without another history push; real headed undo/redo remains successful.


## U07 Task forms and mutation robustness review · December 9, 2026

Scope: this milestone’s staged frontend, focused tests and documentation. 192 Jest passed / 1 existing skip (30 suites), `/private/tmp/todo-u07-jest-pass.log`. Ten real headed CRUD/completion/tags/history workflows passed, `/private/tmp/todo-u07-real-ui.log`. Final headed desktop/mobile mutation checks: 10 passed, `/private/tmp/todo-u07-final.log`. Initial Jest failures were obsolete global-fallback/async-navigation expectations; corrected tests now assert actual router state and visible failures. The initial browser mutation run used an incorrect URL glob and was stopped; corrected item-route interception is explicit. A candidate start-date backend change failed its compatibility test and was reverted; no backend change is staged. The temporary backend invocation first used the wrong solution extension before the verified `.slnx` path.

| Required skill | Outcome |
| --- | --- |
| code-review | Reviewed controllers, shared fields, load/write lifecycles, mounted-save guard, list deletion lock and command recreation. R36/R40/R41 resolved. C# compatibility preserved after checking its existing start-date test. |
| test-review | Deferred requests assert one write, retained fields/error and explicit retry; real API workflows remain separate from intercepted failures. Router handoff uses actual location state; history regression checks restored ID/metadata and one registration. Existing test quality finding R39 remains for U10. |
| coverage-review | Create/edit/direct-delete delayed/failure/retry, failed edit load, keyboard tag removal and save-after-navigation covered on desktop/mobile. No measured branch/line percentage. Physical keyboard/screen-reader and ambiguous server commit reconciliation remain outside these browser assertions. |
| documentation-review | Plan and U07 notes reflect immutable start date, no API changes, actual successful runs and initial failed verification provenance. Recovery remains unavailable. |
| test-modernization-skill | December 9 official [native button](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button) and [readonly](https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Attributes/readonly) guidance checked against the current controls; retained React/Jest/Playwright stack and native semantics. |
| security-review | No dependency, server endpoint/authorization, token persistence or HTML-injection change. Removing global delete fallback avoids cross-record stale payloads. Error UI does not expose response internals; no new advisory scan. Ignore-only generated diagnostics retained locally. |


<a id="r42"></a>
### R42. Push settings use a stale identity and misreport failed removal

- **Priority/status** — P2; closed locally, December 9, 2026.
- **Evidence/impact** — pushService used a hardcoded VAPID public key, relative endpoints without bearer authorization and swallowed unregister errors. Browser unsubscribe false still cleared local state. Settings advertised custom sounds and reliable closed-app delivery without establishing those capabilities; denied permission was not refreshed after failure.
- **Action/resolution** — U08 fetches the current backend public key, uses the configured API target and bearer authorization for mutations, recreates subscriptions when keys change and propagates removal failures. Settings keeps failed state, prevents repeated actions, refreshes permission and explains unsupported/denied/restart/delivery boundaries.
- **Acceptance** — Service tests verify target/key/auth headers, key rotation and failed browser removal; settings tests verify denial/unsupported/error/success states. No live provider delivery claim.


## U08 Admin and settings review · December 9, 2026

Scope: this milestone’s staged frontend, focused tests and documentation. 195 Jest passed / 1 existing skip (30 suites), `/private/tmp/todo-u08-jest-final.log`. Final headless matrix: 9 passed, `/private/tmp/todo-u08-ui-final.log`; both themes and ACTIVE/PENDING contrast ≥4.5:1, later-page approval and denied/unsupported settings. Screenshots under `tests-e2e/test-results/ui-modernization/u08/matrix/`. Live headless registration/approval/workspace: 3 passed, `/private/tmp/todo-u08-real-ui.log`. Initial Jest checks required a real ThemeProvider and a role-scoped Approve locator; corrected before commit. Initial headed admin test used an over-specific label query, was stopped, then corrected to its observed combobox role/name. The user switched remaining execution to headless during this milestone.

| Required skill | Outcome |
| --- | --- |
| code-review | Traced fetch cleanup, approval lock/page clamp, initialization, permission refresh and all push service calls against C# PushController. R37/R42 resolved. No server contract change. |
| test-review | Controlled browser cases assert failure/recovery and exact later-page account; contrast reads actual computed styles. Service tests check authorization, configured target, live key and removal errors; no real subscription is sent to a provider. Live approval remains separate. |
| coverage-review | Admin ACTIVE/PENDING, both themes, desktop/mobile/tablet, later-page failure/retry and unsupported/denied settings covered; existing unit cases cover enabled/disabled/loading/error. No measured line/branch coverage or real provider delivery proof. |
| documentation-review | Plan now follows the latest headless preference. U08 notes distinguish real API approval from controlled permission/transport tests and explain process-local push state. |
| test-modernization-skill | December 9 [MDN Notifications guidance](https://developer.mozilla.org/en-US/docs/Web/API/Notifications_API/Using_the_Notifications_API) and [W3C status messages](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html) checked. Retained user-gesture permission requests and native controls; no framework upgrade. |
| security-review | Bearer tokens now accompany owner-scoped push mutations to the same trusted configured backend target. Public key comes from its anonymous public-key endpoint. No new external host, secret, HTML injection or server permission change; provider delivery and dependency advisory scan remain unverified. |


<a id="r43"></a>
### R43. Cross-screen focus and notification feedback remain inconsistent

- **Priority/status** — P2; closed locally, December 9, 2026.
- **Evidence/impact** — Auth routes lacked an h1 and useful document titles; authenticated unknown routes showed blank content and route changes did not focus new content. Toasts used hardcoded colors, assertive announcements for ordinary status, undersized dismissal and an unguarded asynchronous action that dismissed before failure. Visual inspection also found dark date icons and muted tag placeholder, and creation defaulted a local date field from UTC.
- **Action/resolution** — U09 adds route focus/title, semantic auth headings, unavailable-page feedback, accessible pastel toast controls with guarded actions and retained errors, reduced-motion rules, 24px checkbox/44px label targets, native color schemes and readable tag placeholder. Creation now defaults to local wall time; no API contract change.
- **Acceptance** — Cross-screen labeled-control/main/heading/focus/target/contrast/reflow checks at 375/768/1280 and 320 CSS px, both themes, reduced motion and Asia/Kolkata time; native toast failure regression passes.


<a id="r44"></a>
### R44. Toolbar, keyboard and toast actions must share history

- **Priority/status** — P2; initial fix verified locally December 9, 2026 on `feat/ui-modernization-implementation`. The confirmation toast follow-up was fixed and verified locally December 11, 2026.
- **Evidence/impact** — useKeyboardShortcuts calls useHistory() directly, creating an empty manager separate from UndoRedoProvider. TodoList also maintains local history for toast Undo. HistoryManager has no pending-operation guard, so repeated commands can overlap; completion after clear can repopulate cleared stacks.
- **Action/resolution** — U10 will connect shortcut/list actions to shared history, serialize undo/redo and prevent an older operation from repopulating cleared history.
- **Acceptance** — Real UI shortcut undo/redo persists the expected task; deferred unit cases prove one in-flight operation and clear invalidates its completion. Keep existing toolbar behavior and verify failures.


- **Verified resolution** — U10 connects shortcut/list actions to UndoRedoProvider, serializes pending Undo/Redo, invalidates completions after clear/new writes and blocks list mutation controls during history work. Session-token guards prevent an older deletion from registering history in another login. Stored metadata no longer enables no-op commands after reload. Native deferred-operation/session tests pass; real shortcut Undo after route changes, toolbar Redo, restored fields and reload-disabled history pass across primary/mobile/tablet/desktop.

- **SOLID follow-up** — The details view passes task data into the delete confirmation route. That route registers the command with shared history, then its toast invokes `command.undo()` directly. The manager still has the original delete on its Undo stack. Using toolbar Undo while the toast is active, or immediately after using toast Undo, can issue a second restore request and add a duplicate task. Make `HistoryManager` own command transitions and identity checks. Verify that using the toast, toolbar or keyboard in either order sends at most one restore for the deletion and leaves a single valid Redo. [Confirmation callback](../todo-frontend/src/components/TodoDelete.js#L29) · [Command registration](../todo-frontend/src/hooks/useCommands.js#L169) · [Stack transitions](../todo-frontend/src/hooks/useHistory.js#L71)
- **Review comment** — Exercise two consecutive deletions with both notifications still visible. An action on the first notification must target its own deletion or be unavailable. It must never restore the second task. Cover the confirmation route and the task list because they currently invoke Undo differently. [Confirmation toast](../todo-frontend/src/components/TodoDelete.js#L33) · [Task list toast](../todo-frontend/src/components/TodoList.js#L99)
- **December 11 verification** — Both toasts pass their command ID to shared history. A headed check rejected an older notification while a newer deletion was on top, restored each task once, and verified its matching Redo. The focused history regression also checks that a spent notification cannot restore a task again.

## U09 Responsive and accessibility hardening review · December 9, 2026

Scope: this milestone’s staged frontend, focused tests and documentation. 196 Jest passed / 1 existing skip (31 suites), `/private/tmp/todo-u09-jest-final.log`. Final headless matrix: 12 passed, `/private/tmp/todo-u09-verified.log`; the earlier 12-case run passed in `/private/tmp/todo-u09-final-matrix.log`. Visual review of narrow dark create forms drove palette/placeholder/local-date refinements; new matrix uses Asia/Kolkata explicitly. Initial native failures were outdated alert/inline-color assertions, replaced with polite-status/content assertions. Generated screenshots remain ignored. R44 is queued for U10; R39 is still open.

| Required skill | Outcome |
| --- | --- |
| code-review | Reviewed route-title/focus dependencies including delayed admin role, fallbacks, native heading structure, toast async guard and failed Undo handling. R43 resolved. Inspection identified separate/overlapping history managers, logged as R44 for U10 before final closure. |
| test-review | Cross-screen checks assert labels, one main/h1, real computed heading contrast, button target bounds, reduced motion, route focus, owner admin exclusion and no horizontal overflow. Toast rejection test verifies one invocation and retained actionable failure. Changed foundations locator follows the migrated workspace. |
| coverage-review | Public login/register/recovery and workspace list/create/edit/details/delete/settings/admin/unavailable screens covered in both themes and configured widths, plus compact 320px. Heading contrast is sampled; control/token contrast has separate U03/U08 evidence. No full WCAG/screen-reader or measured coverage certification claimed. |
| documentation-review | Plan/evidence describe actual headless checks, source palette/time refinements and outstanding U10 history/test work. Recovery remains disabled and backend source/contracts unchanged. |
| test-modernization-skill | December 9 primary [W3C focus](https://www.w3.org/WAI/WCAG22/Understanding/focus-visible.html), [target size](https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html) and [MDN reduced motion](https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion) checked against native controls. Retain installed stack; no new audit dependency added. |
| security-review | No new network endpoint, permission, token persistence, dependency or HTML injection. Role-inaccessible routes reveal no admin data; server authorization remains authoritative. Synthetic screenshot evidence stays local/ignored. History lifecycle follow-up recorded R44; no new advisory scan. |


## U10 Final regression and cleanup review · December 9, 2026

Scope: this milestone’s staged frontend, focused tests and documentation. The available `bash sh-scripts/run_all_tests.sh csharp` script passes: **100 C# tests; 185 Jest passed / 1 existing skip (28 suites)**, `/private/tmp/todo-u10-native-final.log`. Production build passes: **95 kB JS / 37.75 kB CSS gzip**, `/private/tmp/todo-u10-build-final.log`; against the U01 baseline (94.76 / 36.08 kB), JS grows about 0.24 kB and CSS about 1.67 kB. These are comparable Node 24 build sizes, not page-load measurements. Initial source before the last small history guard passed primary API/UI **60 passed / 4 deferred recovery skips**, zero retries, `/private/tmp/todo-u10-acceptance.log`; the final guard is covered by native tests and the final **36-pass** viewport run below. Final headless mobile/tablet/desktop matrix covers the changed CRUD/history/approval flows, all-screen layout/focus/themes, and additional 320px reflow, `/private/tmp/todo-u10-matrix.log`. Final session/unmount callback checks: **3 passed**, `/private/tmp/todo-u10-session-final.log`; list and dialog delete responses cannot redirect or announce success after logout. Initial focused CRUD/shared-history: 7 passed, `/private/tmp/todo-u10-focused.log`. Reports are preserved under `tests-e2e/test-results/ui-modernization/u10/`. The earlier U10 Jest run exposed a missing shared provider in the dedicated list test harness; fixed before the final all-tests run. Build emits inherited Node/Browserslist notices; no dependency freshness, security audit or hosted CI result is inferred.

| Required skill | Outcome |
| --- | --- |
| code-review | Reviewed the exact staged history lifecycle, generation/operation guard, session-token boundary, shared context, list/dialog completion callbacks and deletion metadata flow; verified deleted source has no active imports. R39/R44 resolved. No unresolved actionable modernization defect remains in the reviewed scope. |
| test-review | Replaced false-positive/swallowed-error CRUD cases with actual user actions, awaited response/UI assertions, unique names and exact owned cleanup. Tests exercise shared shortcut/toolbar behavior after route changes, pending/clear/new-write/session races and reload semantics. Removed only 15 tests for removed unmounted components; added four meaningful history/session cases during U10. No retry or forced-click escape added. |
| coverage-review | Final native 100 C#/185 Jest pass; primary API/UI 60 pass plus four explicit recovery skips; final changed-behavior viewport matrix 36 pass. Previous unchanged read/error/permission matrices remain linked per milestone. Counts overlap across viewports and are not unique-scenario or measured line/branch percentages. Real push-provider delivery, physical devices and comprehensive assistive-technology checks remain unverified. |
| documentation-review | Frontend/history/architecture/contract notes match current supported actions and reload/immutable-date/recovery limits. Milestone plan/status, R31 acceptance matrix and ledger closures are updated. Local path/anchor and script-reference checks are recorded before commit; historical guides retain their dated evidence. |
| test-modernization-skill | December 9 official [Playwright best practices](https://playwright.dev/docs/best-practices) and [fixtures](https://playwright.dev/docs/test-fixtures) checked. Adopted isolated data and native semantic controls with installed Playwright 1.55-compatible APIs. Retained the stack and headless default; no unsupported claims about latest packages or new framework. |
| security-review | Reviewed token/session transitions, cleared-history invalidation, React text rendering and scoped API cleanup. No new dependency, credential, external destination, permissions, backend API or artifact-publication change. Generated screenshots/reports remain ignored. Existing shared-environment/recovery boundaries remain documented; no advisory scan or delivery certification claimed. |

Final U10 documentation check: **255 local links/anchors**, **34 Bash script references**, balanced fences across **24 documents**. Seventeen historical source line fragments were checked for file existence only; their dated line contents were not revalidated. Ledger tables reconcile to **0 open / 44 closed** items. No generated reports/build output are staged.

## E2E seeded-backend preflight and tablet drag commit review · December 10, 2026

Scope: the staged change on `e2e-seeded-preflight-and-tablet-drag`. It covers the Playwright seeded-backend preflight (`tests-e2e/seeded-backend-check.ts`, `seeded-backend-setup.ts`, its Node test file and config wiring), the seeded launchers (`sh-scripts/run_backend_seeded.sh`, `bat-scripts/run_backend_seeded.bat`), the CI preflight step, the tablet drag test fix and the related docs. The app's default startup stays unseeded, and Production still ignores `DevelopmentData`.

Verification on macOS with Node 24.8.0, .NET SDK 10.0.404 and Playwright 1.55.0 (Chromium build 1187):

- **Preflight unit tests:** `npm run test:preflight` gives 6 passed on three consecutive runs. Deliberately breaking the 401 branch, the account loop and the timeout branch each made at least one case fail.
- **Against an unseeded backend:** the Playwright run stopped before any spec with one `E2E preflight … (HTTP 401)` error and exit code 1. The previous full run had produced 131 login-related failures.
- **Seeded launcher:** a host started with `run_backend_seeded.sh` accepted both development accounts (HTTP 200). With a seeded host the preflight passed, and the API suite ran 17 passed.
- **Drag test:** `todo-drag-drop.spec.ts` passed 3 times each on `ui`, `ui-tablet` and `ui-desktop`; `ui-mobile` skips it by design.
- **Full suite (all projects):** before the final preflight message refinements, 196 passed and 8 skipped (deferred recovery cases and mobile native drag), with zero retries. After the refinements, `api` and `ui` ran 62 passed and 4 skipped, with zero retries.
- **Flaky-gate config:** it ran without the backend preflight.

Limits:

- `run_backend_seeded.bat` has not been run on Windows.
- The CI change has not run yet.
- No measured line or branch coverage was collected for the new module.
- `test-review`, `coverage-review`, `documentation-review` and `test-modernization-skill` were not installed in this environment. With the user's explicit exception, those areas were checked by hand against their AGENTS.md criteria. Only `code-review` and `security-review` ran as skills.

| Required skill | Outcome |
| --- | --- |
| code-review | Skill ran on the staged diff. It raised eight minor findings. Seven are logged as R47–R49 and resolved: timeout, inactive-account and non-local hints; stub parse-error handling and a deterministic connection failure; and a separate CI step plus the Node 24 note. The eighth was the missing ledger update, resolved by this entry. The implementation also found R45 (tablet drag) and R46 (no preflight). |
| test-review | Manual check. The preflight tests assert the exact request body, method and path; the message content per failure type; that passwords stay out of errors; and that the loop stops at the first failure, against a real local HTTP stub with no mocked fetch. Mutation checks confirmed they detect regressions. The drag test keeps all existing order, page and persistence assertions, and only changes when the target is measured. |
| coverage-review | Manual check. The changed behaviours are covered by unit tests: success, 401, other status, timeout and connection failure. Real-host runs covered the unseeded and seeded paths. The drag fix was verified on every viewport project that runs it. Measured coverage was not collected. The Windows launcher and the CI step are unverified. |
| documentation-review | Manual check. README, GETTING_STARTED (two new troubleshooting rows), REFERENCE and the tests-e2e README describe the actual preflight behaviour, the seeded launchers and `test:preflight`. Linked files and commands exist, `npm --prefix tests-e2e run test:preflight` works, and code fences are balanced in the four edited docs. |
| test-modernization-skill | Manual check against the pinned versions, not against current upstream docs. The array form of `globalSetup` is confirmed in the installed Playwright 1.55 types. `node:test` and TypeScript type stripping need Node 24, which the repo already uses (`.nvmrc`, CI `setup-node` 24). No new dependency was added. `locator.dragTo` was tested and rejected because it scrolls before the native drag starts. |
| security-review | Skill ran: no findings. Development fixture credentials go only to the trusted `E2E_API_BASE_URL`, and errors include the username but never the password. The launchers only add the existing opt-in flag, which the backend still limits to Development. The CI step uses no secrets or event input. |

<a id="r45"></a>
### R45. Tablet drag-and-drop drops outside the viewport

- **Priority/status** — P2; closed locally, December 10, 2026.
- **Evidence/impact** — `todo-drag-drop.spec.ts:17` failed on every `ui-tablet` run with a 10 s `waitForResponse` timeout for `PUT /api/todos/reorder`. At 768 px the stacked rows put the target row about 1,250 px above the source, beyond the 1,100 px viewport. The test measured the target before scrolling (`y = -568`), so no `drop` fired. `locator.dragTo` scrolled before the drag began and started the drag on the target row instead.
- **Action/resolution** — The test starts the native drag on the source, scrolls the target into view, measures it, then moves and releases. All existing order, page and persistence assertions are unchanged.
- **Acceptance** — The test passes repeatedly on `ui`, `ui-tablet` and `ui-desktop`, with the mobile skip unchanged. Verified: 3 consecutive passes per project, and a full-suite pass.

<a id="r46"></a>
### R46. An unseeded backend fails every login-dependent E2E case with no stated cause

- **Priority/status** — P2; closed locally, December 10, 2026.
- **Evidence/impact** — A backend started without `--DevelopmentData:Enabled=true` returned 401 to the fixture accounts. A full run then reported 131 failures across four projects, mostly `expect(login.ok()).toBeTruthy()`, and none of them named the cause.
- **Action/resolution** — The API/UI global setup logs in once as each development account. On failure it stops the run with one `E2E preflight` error that names the cause and gives the seeded start command. The new `run_backend_seeded` launchers make that command easy to run. Default app startup stays unseeded.
- **Acceptance** — An unseeded host stops the run before any spec with exit 1 and one message. A seeded host passes. The flaky-gate config skips the check. Verified as recorded above.

<a id="r47"></a>
### R47. Preflight messages misdiagnose timeouts, inactive accounts and non-local backends

- **Priority/status** — P3; closed locally, December 10, 2026 (code-review).
- **Evidence/impact** — A fetch timeout was reported as "not reachable". Every 401 was blamed on missing seed data, which invites a data-losing restart even when the account had only been made inactive. The restart hint assumed a local backend even when `E2E_API_BASE_URL` pointed elsewhere.
- **Action/resolution** — Timeouts get their own message. The 401 message also names an inactive account as a cause and warns that restarting discards data. The hint is scoped to the local backend and also points to `E2E_API_BASE_URL`. When an error has no code, the underlying cause's message is shown.
- **Acceptance** — Unit tests assert the timeout message (it is not reported as unreachable), the inactive-account wording and the URL hint. Breaking the timeout branch fails a test.

<a id="r48"></a>
### R48. Preflight unit tests can hang on bad input and race for a freed port

- **Priority/status** — P3; closed locally, December 10, 2026 (code-review).
- **Evidence/impact** — The async stub handler did not catch errors when parsing the request body, so a regression that sent a bad body would hang until the timeout. The unreachable case reused a freed ephemeral port that another process could bind first.
- **Action/resolution** — The stub replies 400 to unparseable bodies. The unreachable case uses a listener that drops every connection, so the failure is deterministic.
- **Acceptance** — The 6 cases passed on three consecutive runs.

<a id="r49"></a>
### R49. Preflight unit tests are hidden in an install step and need an undocumented Node version

- **Priority/status** — P3; closed locally, December 10, 2026 (code-review).
- **Evidence/impact** — In CI, `npm run test:preflight` ran inside the "Install E2E dependencies and Chromium" step, so a test failure would look like an install failure. Running the `.ts` file directly needs Node 24, and nothing said so.
- **Action/resolution** — A separate "E2E preflight unit tests" CI step, and a Node 24 note in the tests-e2e README.
- **Acceptance** — The workflow shows a separate step that runs on Node 24, and the README states the requirement. The CI run is pending.


**Merge ledger reconciliation · December 10, 2026:** Remote main published R45–R49 while the local-only branch used R46/R47 for different findings. Preserve main’s published IDs; the local Node finding is now R50 (formerly local R46), and the dependency follow-up is R51 (formerly local R47). Both R45 records concern the same tablet gesture defect; retain the local execution history below without a duplicate anchor. The merged gesture uses upstream’s page-two cross-viewport movement and measures/checks each endpoint when visible. Historical test evidence below applies to the earlier adjacent-row implementation, not to the merged scrolling gesture.


### R45 additional local repair history (before integration)

- **Priority/status** — P2; closed locally on December 10, 2026.
- **Evidence/impact** — After both local services were started, the all-project headless UI run passed 178 cases but the tablet page-two drag test timed out waiting for a reorder response (`/private/tmp/todo-ui-headless-dec10.log`). The gesture scrolled the tenth task into view, then used the sixth task's raw coordinates; stacked tablet rows can place that destination outside the viewport. The test did not check coordinate bounds. A built-in cross-viewport drag trial also failed; it is not the final implementation.
- **Action** — Keep the native pointer gesture and move adjacent tasks on page two so both endpoints are visible. Assert source/target vertical bounds before moving the mouse. Preserve the full twelve-ID request order, page-two retention and persisted order after reload/API read. No skip, forced event, additional retry or application change.
- **Acceptance** — Pass the gesture on primary/tablet/desktop projects; retain the existing native-drag mobile skip; all other UI scenarios remain successful. Use the required Node 24 and running local services.
- **Verification** — Corrected tablet case passes headless with zero retries (`/private/tmp/todo-ui-drag-visible-dec10.log`). Final four-project run: **179 passed / 5 expected skips / 0 failures / 0 flaky**, two workers, zero retries (`/private/tmp/todo-ui-headless-final-dec10.log`). The skips are four deferred recovery cases and the existing touch-project native-drag exclusion. The original IDE run's 134 failures were connection refusals while both frontend/backend were stopped; that setup issue is separate from this test defect.


## Post-merge UI execution repair review · December 10, 2026

Scope: `tests-e2e/ui-tests/todo-drag-drop.spec.ts` and this ledger, on `fix/ui-tablet-drag-regression`, based on merged PR #43. The original IDE report had **134 connection failures / 4 skips** while neither frontend 3000 nor backend 8082 was running. Started both using documented launchers and the development seed flag; Node 24.23.0 was used for the verified run. The IDE report used Node 26, but the connection failures establish the stopped services as the broad setup cause. No running backend was stopped or reset.

The first complete headless run after startup was **178 passed / 1 tablet drag failure / 5 skips** (`/private/tmp/todo-ui-headless-dec10.log`). R45 records the independent gesture defect and the failed built-in cross-viewport trial. Final verification is **179 passed / 5 expected skips** across `ui`, `ui-mobile`, `ui-tablet`, `ui-desktop`, with zero retries and no unexpected/flaky results (`/private/tmp/todo-ui-headless-final-dec10.log`). Final reports are preserved locally under `tests-e2e/test-results/ui-repair-dec10/final/`; generated diagnostics remain ignored.

| Required skill | Outcome |
| --- | --- |
| code-review | Confirmed the only test behavior changes are selecting an adjacent page-two source and checking both endpoints are vertically inside the viewport. Full twelve-ID payload/order, page retention, reload/API persistence, dedicated owner setup and exact-ID cleanup remain intact. No application/API change. |
| test-review | Native mouse movement still performs the gesture; the test cannot pass without the reorder response and matching persisted result. No forced events, extra skip, retry or swallowed failure added. Explicit bounds diagnose an invalid gesture before waiting for a request that cannot occur. R45 resolved. |
| coverage-review | All four UI projects executed: 179 passed and five documented skips. Primary/tablet/desktop perform native drag; touch retains its existing exclusion. Adjacent visible-row movement covers page-two/full-owner persistence; cross-viewport drag auto-scrolling and physical touch gestures are outside this case. No measured line/branch percentage claimed. |
| documentation-review | R45 and this execution record distinguish service setup, test defect, initial failed trial and final verified result. Existing getting-started instructions correctly require both apps and Node 24. No startup/configuration contract changed. |
| test-modernization-skill | December 10 primary [Playwright drag guidance](https://playwright.dev/docs/input#drag-and-drop) checked; retained the installed 1.55-compatible native pointer methods and added valid viewport preconditions. Built-in cross-viewport dragging did not establish a passing gesture in this fixture. No library/runtime upgrade or new tool selected. |
| security-review | Dedicated synthetic owner and exact-ID cleanup retained; no credentials, token handling, authorization, dependencies, destinations or artifact publication changed. Logs/reports stay local and ignored. No advisory scan performed for this test-only fix. |

No native/Jest suite or production rebuild was needed: application/backend source is unchanged. Headless execution follows the latest user instruction; test-owned browser contexts were closed by the runner. Frontend and backend remain running. No push performed.


<a id="r50"></a>
### R50. IDE and shell select different Node majors

- **Priority/status** — P2; closed locally on December 10, 2026. Activating the corrected IDE environment requires a full VS Code quit/reopen by the user; no existing IDE process was terminated.
- **Evidence/impact** — `.nvmrc` and CI require Node 24, but the machine defaults to Node 26.13.1. `run-playwright.mjs` was the only version check; Test Explorer directly invokes Playwright and bypasses it. Installed extension 1.1.19 resolves/caches Node from the extension host PATH before applying test environment settings. Frontend launchers did not select Node, and the root `e2e:test` alias still forced headed execution despite the current headless default. This creates runtime/mode drift; it does not establish Node 26 as the cause of the earlier connection-refused failures.
- **Action/resolution** — Root lockfile adds local development runtime `node@24.23.0` and its installer; no existing dependencies are upgraded. Shared Bash launcher prefers that runtime and checks the required major from `.nvmrc`, falling back only to an already selected matching Node. Frontend startup/Jest and shell Playwright use it. Frontend npm lifecycle checks and the common Playwright config/runner reject another major. CI reads `.nvmrc`; root npm E2E defaults headless. An IDE launcher opens this checkout with the same runtime on PATH. Setup docs explain bootstrap, trusted install scripts and why VS Code must fully exit first. Global Node and editor settings remain untouched.
- **Acceptance/verification** — Root `npm ci` bootstraps Node 24.23.0 while system Node remains 26.13.1. Launcher selects the checkout-local binary. Three direct Node 26 entry checks reject the wrong major, including config loading through the actual Playwright CLI. Isolated no-local-runtime checks accept PATH Node 24 and reject Node 26; empty-command usage returns 2. Stubbed frontend/editor child launches from an external cwd preserve Node 24, arguments and child exit 17. Frontend pretest hook passes. Bash syntax and manifest/lock parity pass. Shell and root npm discovery each find **204 tests in 21 files**. Focused real headless login suite: **9 passed / 0 retries**, `/private/tmp/todo-node24-login-dec10.log`. No automatic VS Code restart or observation of a newly launched extension host is claimed; after the documented reopen, verify the Playwright Output channel resolves this checkout's `node_modules/node/bin/node`.

<a id="r51"></a>
### R51. Existing root tooling dependencies match published advisories

- **Priority/status** — P2; closed locally December 10, 2026 on `feat/configured-admin-bootstrap`; identified during the required dependency review for R50. These packages/versions already exist in the parent commit's root lockfile; the Node-runtime change retains them.
- **Evidence** — Public-registry `npm audit --json` on the root tooling reports **three affected package entries (two high, one low)**, `/private/tmp/todo-node24-audit-dec10.json`. Installed/parent versions are `@babel/core@7.28.3`, `@babel/plugin-transform-modules-systemjs@7.27.1` and `browserslist@4.25.4`. No audit entry names the newly added `node` or `node-bin-setup`; absence is not certification of the runtime binary or installer.
- **Impact/limits** — [Babel source-map read](https://github.com/advisories/GHSA-4x5r-pxfx-6jf8) requires malicious compiler input, observable output and a known source-map path. [SystemJS generated-code injection](https://github.com/advisories/GHSA-fv7c-fp4j-7gwp) requires malicious input and the affected transform (including preset-env SystemJS mode). Browserslist advisories cover [unbounded distinct-query caches](https://github.com/advisories/GHSA-c83g-rgw3-j3cx) and [untrusted custom statistics](https://github.com/advisories/GHSA-73wf-gq98-2v4g). Package presence is verified; a reachable application exploit or use of the affected compiler mode is not established. This audit covers root tooling only, not the separately installed frontend/E2E dependency trees or the .NET packages.
- **Action** — Review whether the root Babel packages are still needed; remove unused tooling or update the retained dependency paths to patched compatible versions in a separate focused change. Inspect component lockfiles for the same paths rather than assuming the root update fixes them. Do not apply an unreviewed blanket `npm audit fix`.
- **Acceptance** — Record applicable dependency paths/callers; retain required build/test behavior; audit affected lockfiles again and resolve or explicitly justify each advisory with observed reachability evidence. Upstream patched lines checked December 10: Babel core 7.29.6, SystemJS plugin 7.29.4 and Browserslist 4.28.7. These are minimum advisory fixes, not an instruction to downgrade newer compatible versions.

- **Resolution and verification (December 10)** — Remove unused root Babel core/env/react development dependencies; frontend resolution already points to its own `node_modules`. Declare its actual compiler (`@babel/core`, `@babel/preset-env`) directly in the frontend at `^7.29.17`, retaining the existing React preset. Lockfile resolves core/env **7.29.17**, SystemJS transform **7.29.18**, Browserslist **4.29.6**, plus their compatible supporting dependencies. No runtime framework major or forced audit fix. Public-registry audits: root **3 affected package entries → 0**; frontend **108 → 105**, with all three R51 package entries removed. E2E has no R51 Babel/Browserslist paths; its separate Playwright issue is R56. Other frontend advisories are tracked separately as R57, not represented as resolved. Fresh frontend `npm ci`, **185 Jest passed / 1 existing skip**, combined production publication and **62 primary API/UI passed / 4 deferred recovery skips** verify the changed dependency trees. Logs and all skill outcomes are recorded in the dependency review below.

## Node runtime consistency review · December 10, 2026

Scope: staged Node manifests/lockfiles, shared runtime/editor launchers, frontend/Playwright entry points, CI Node selection and accompanying setup/ledger documentation. Branch `fix/ui-tablet-drag-regression`. R50 resolves the observed runtime-selection gap; R51 records inherited advisories for separate work. Frontend/backend source and data contracts are unchanged; the running backend was preserved. The existing frontend was already running Node 24 and was not restarted. Local Node is ignored under `node_modules`; no binary, report, machine path or editor-specific setting is staged.

| Required skill | Outcome |
| --- | --- |
| code-review | Reviewed exact staged runtime selection, quoted paths/argument forwarding, exec exit propagation, fallback rejection, guard imports, inherited flaky-gate base config, npm lifecycle hooks and CI fallback to setup-node's Node 24. R50 addressed. Mock child checks validate launcher wiring without opening/killing editor windows. Full extension-host restart remains an explicit activation step. |
| test-review | Existing login assertions exercise real login, invalid/empty credentials, form semantics and navigation on the running services; all nine pass headless without retries. Direct wrong-runtime checks load the actual CLI config path, preventing a wrapper-only false positive. No product test assertions, retries, timeouts or skip filters changed. |
| coverage-review | Behavior evidence covers local runtime selection, matching/mismatched PATH fallback, wrong-runtime rejection, arguments/cwd/exit forwarding, discovery (204 cases) and nine real UI cases. No native suite or full viewport rerun: product source unchanged. No measured line/branch coverage or fresh IDE-host execution claimed. macOS tested; Linux CI configuration inspected, not executed; Windows remains deferred. |
| documentation-review | Root/component/setup docs align with bootstrap and launcher paths, major-version requirement, install-script prerequisite and full-quit requirement. Existing local links/fences and manifest/lock metadata checked. Direct component commands still require a matching runtime; shell entry points select it. Discovery requires no service startup; UI execution still requires both services. |
| test-modernization-skill | December 10 primary [installed extension resolver v1.1.19](https://github.com/microsoft/playwright-vscode/blob/v1.1.19/src/utils.ts), [VS Code environment inheritance](https://code.visualstudio.com/docs/terminal/advanced#_environment-inheritance), [setup-node version-file support](https://github.com/actions/setup-node/tree/v4#usage) and [npm engine metadata](https://docs.npmjs.com/cli/v11/configuring-npm/package-json#engines) verified. Adopt shared selection/guard and explicit IDE launch; retain Playwright 1.55 and existing tests. Engine metadata alone does not select Node, and `playwright.env` is not treated as a Node-executable override. No framework upgrade proposed. |
| security-review | New dev-only runtime/installer lock entries use public npm URLs and integrity metadata; inspected the platform-selecting install script and documented its execution requirement. No credentials, app permissions, network destinations or artifact publication changed. Quoted exec arguments avoid shell interpolation; global runtime/IDE processes are preserved. Root public-registry advisory audit identifies inherited R51; upstream prerequisites/patches verified. Runtime binary provenance and full component/.NET audits were not assessed; no clean-system/security certification claimed. |

Verification logs: `/private/tmp/todo-node24-bootstrap-dec10.log`, `/private/tmp/todo-node24-discovery-dec10.log`, `/private/tmp/todo-node24-npm-discovery-dec10.log`, `/private/tmp/todo-node24-login-dec10.log`. Test runner closed its browser contexts. Both services remain running. No push requested/performed.


## Integrate latest remote main review · December 10, 2026

Scope: merge `origin/main` at `b176e63` (PR #44, seeded-backend preflight and scrolling tablet drag) into `fix/ui-tablet-drag-regression` at `7cb8d81`. Working tree was clean before the merge. Two conflicting files: this ledger and `tests-e2e/ui-tests/todo-drag-drop.spec.ts`. All remote preflight/seeded-launcher/CI changes and local Node 24 wiring are retained. The new preflight npm command also selects Node 24 through the shared helper. R45 consolidates the same defect; remote R46–R49 remain stable; unpublished local R46/R47 become R50/R51 as explained above. R51 remains the sole open dependency follow-up. R47's troubleshooting guidance now mentions inactive accounts and requires an intentional data reset before restarting.

| Required skill | Outcome |
| --- | --- |
| code-review | Reviewed the staged merge diff and both parent implementations. Native drag starts on the visible source before target scrolling/measurement; each endpoint is checked inside the viewport when used. Full twelve-ID ordering, page retention and persisted reload/API assertions remain. Global setup executes seeded-account checks before console suppression; flaky-gate overrides this setup. Node config guard and CI `.nvmrc` selection remain. No unresolved merge defect identified. |
| test-review | Focused final headless Playwright run through the merged global setup: **3 passed**, `ui`, `ui-tablet`, `ui-desktop`, one worker, zero retries (`/private/tmp/todo-main-merge-drag-dec10.log`). Tests keep unique owner data and exact owned cleanup. Incoming six Node-native preflight cases inspected for failure assertions, deterministic listener and cleanup; not rerun in this merge verification. Historical upstream unit/full-suite results remain labeled as parent evidence. |
| coverage-review | Newly executed evidence covers seeded-preflight success and the actual merged cross-viewport native gesture on three Chromium projects, including request payload, UI state and persisted order. Unseeded/unreachable/timeout paths and flaky-gate behavior have inspected code and parent evidence, not new execution here. No complete application/native rerun or measured coverage claim. |
| documentation-review | Reconciled ledger IDs/counts/unique anchors while preserving both parents' execution history. Updated R47 troubleshooting to avoid prescribing a data-losing restart for every 401. Seeded start command, API URL override, Node bootstrap and IDE instructions remain consistent. Manifest/lock dependency and engine metadata reconcile; no lockfile update required for the new script. |
| test-modernization-skill | December 10 live primary [Playwright global setup](https://playwright.dev/docs/api/class-testconfig#test-config-global-setup) and [native drag guidance](https://playwright.dev/docs/input#drag-and-drop) checked. Installed Playwright 1.55 types confirm array-form setup. Retain the installed library/runtime and upstream manual gesture; validate its actual persisted result instead of adding retries or synthetic events. |
| security-review | Reviewed incoming fixture credential destination (trusted test API URL), bounded fetch timeout, response cancellation and password-free diagnostics. Seeded launchers forward quoted arguments and preserve Development-only opt-in; no backend was restarted. No new dependency, secret, privilege or publication change. Reuse same-day R51 root advisory evidence: unchanged versions remain open; no new audit or complete component security assessment claimed. |

Bash syntax, manifest/lock metadata and ledger anchor checks pass. Browser contexts closed by Playwright. Both running services were preserved. No push performed.


<a id="r52"></a>
### R52. Dark mode changes Todo header typography and dimensions

- **Priority/status** — P2; closed locally on December 10, 2026, branch `fix/theme-mode-consistency`.
- **Evidence/impact** — `theme.css` redefines the table header's font/size/casing in a dark-mode selector with the same specificity as the shared modern rule. Because it loads later, switching modes changes computed header text from **12px / 18px line height / sentence case** to **17.6px / 26.4px / uppercase**. The primary viewport header grows from **51px to 85.7812px**. A real browser comparison fails before the CSS fix (`/private/tmp/todo-theme-before.log`). The rule also forces white text over the shared muted foreground token.
- **Action/resolution** — Remove the redundant dark header override so common component styles determine typography/layout and semantic tokens determine mode colors. Search of active theme CSS/JS finds no other theme-specific typography/layout override; theme-toggle icon/label and native color-scheme changes remain intentional. Document the shared-structure/color-token convention. Extend existing public/workspace checks to compare computed typography and geometry for headings, labels, fields, buttons, links, table cells and header/navigation controls, while verifying actual theme selection and a changed shell palette.
- **Acceptance/verification** — Final headless Node 24 run, zero retries: **8 passed**, `/private/tmp/todo-theme-final.log`. Two existing scenarios visit **4 public and 8 workspace screens** in both modes across `ui`, `ui-mobile`, `ui-tablet`, `ui-desktop`. Sampled structure is equal between modes and shell colors differ; existing labels, focus, contrast samples, reduced motion and overflow checks also pass. A preliminary post-fix run passed all eight before adding explicit palette/mode assertions. No full-suite/native/backend rerun or comprehensive accessibility certification claimed.

## Theme mode consistency review · December 10, 2026

Scope: staged `todo-frontend/src/css/theme.css`, `tests-e2e/ui-tests/accessibility-layout.spec.ts`, contribution guidance and this ledger. Based on main `f1d4bde` (merged PR #45); clean tree before this branch. R52 resolves the reproduced header jump. R51 remains the sole open dependency finding. Frontend and seeded backend were already running and were preserved; no account or task mutations were needed (workspace content is route-stubbed).

| Required skill | Outcome |
| --- | --- |
| code-review | Reviewed exact staged CSS removal, cascade specificity/load order, remaining theme selectors, shared header tokens and inspector callers. Removing the legacy rule restores shared styles in both modes; no component/API behavior change. No additional actionable defect identified in scope. |
| test-review | New cross-mode comparisons fail against the pre-fix CSS with actual font/casing/header-height differences, then pass after removal. Each route establishes the selected mode, asserts a real palette change and compares the same sampled elements' non-color properties; existing screen checks remain. No snapshots frozen to one screen size, new retries, sleeps or forced clicks. Synthetic routes isolate workspace records; real seeded authentication still runs. |
| coverage-review | Eight passing Chromium cases cover 12 routes per viewport in light/dark modes across four configured projects. Selected control/table typography and dimensions are compared; colors are allowed to differ. No all-element/pseudo-element/state proof, physical device result or measured line/branch percentage claimed. Product JavaScript/backend unchanged; no native suite or full browser regression justified for this CSS removal. |
| documentation-review | Contribution guidance now states shared typography, spacing and responsive layout, with palette changes through semantic tokens. Mode icon/label/native-scheme exceptions are explicit. R52 and review evidence distinguish the reproduced failure, preliminary pass and final eight-pass run. |
| test-modernization-skill | December 10 live primary [MDN custom properties](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascading_variables/Using_custom_properties) and [Playwright assertions](https://playwright.dev/docs/test-assertions) checked. Retain installed Playwright 1.55 and existing theme tokens; use awaited mode assertions plus actual computed-style comparisons. No tool/library upgrade or framework change. |
| security-review | No dependency, credential, authorization, network destination, HTML injection or artifact-publication change. Browser fixtures remain synthetic/local and screenshots/reports ignored. Existing R51 advisory evidence is unchanged and remains open; no new advisory scan or whole-system security claim. |

Whitespace checks pass. Playwright closed test-owned browser contexts. Both application services remain running. Commit locally; do not push.


<a id="r53"></a>
### R53. Production frontend routes have no configured SPA fallback

- **Priority/status** — P2; closed locally on December 10, 2026, branch `fix/spa-production-hosting`.
- **Evidence/impact** — React already uses BrowserRouter, but the C# host only maps API/health/OpenAPI routes and the active tree has no production frontend hosting/fallback configuration. Deploying the backend alone cannot serve the application or direct client URLs such as `/settings`. Historical Azure templates do not establish a configured current deployment.
- **Action/resolution** — Add optional same-origin React hosting when `wwwroot/index.html` is present. Use ASP.NET static-file middleware and its lowest-priority GET/HEAD non-file fallback. A shared route constraint excludes `/api`, `/health`, `/openapi` (case-insensitive segment matching) from fallback and static-file serving. Existing API-only startup stays supported. Add a Bash publisher that builds React with an empty API origin (overriding development `.env`), publishes C# using the backend SDK pin, packages the bundle, rejects existing destinations and cleans its own staging directory. Output is ignored. CI builds the combined artifact; deployment instructions explain root-origin hosting, runtime requirements, reserved paths and ephemeral data.
- **Acceptance/verification** — Full native suite **118 passed**, including **18 new hosting cases**, `/private/tmp/todo-spa-all-native.log`. Cases cover direct/nested/query routes, `/apiary` prefix boundary, reserved namespaces/case, missing assets, shadow static files under server paths, HEAD/no body, GET-only fallback, real static JavaScript, health, protected API behavior and API-only startup. Initial focused run had 17 passes and one test expecting 401 instead of this repository's existing anonymous-Todo 403 contract; corrected the test after checking the auth handler and existing HTTP tests. No authentication change.
- **Published artifact evidence** — `bash sh-scripts/publish_spa.sh` succeeds, `/private/tmp/todo-spa-publish.log`; ignored output `artifacts/spa`. Real Production host on temporary loopback port 18082 passes **4 headless Playwright checks**, `/private/tmp/todo-spa-browser.log`: direct load plus reload on `/`, `/settings`, `/todo/42` renders React without failed asset requests or page errors, and invalid login reaches `/api/auth/login` on the same origin (401). These are local verification checks, not additional default test projects. Compiled JavaScript contains no saved `http://localhost:8082` API target. Existing-output and invalid-argument guards return 2 without rebuilding. Temporary server and test browser contexts were closed; existing development services were preserved.

## Production SPA hosting review · December 10, 2026

Scope: staged API composition/route constraint, native hosting tests, Bash publisher, ignore rules, CI publish step and root/component/setup/architecture/ledger docs. Based on main `2b4150b` (merged theme PR #46). R53 resolves the hosting gap; R51 remains the only open dependency follow-up. No dependency upgrades, cloud deployment or changes to the current two-server development processes.

| Required skill | Outcome |
| --- | --- |
| code-review | Reviewed exact staged middleware ordering, optional web-root gate, routing constraint matching, GET/HEAD fallback semantics, SDK/Node selection, empty API-base override, staging/output checks and cleanup. Controller routes retain precedence; reserved server prefixes cannot be served from public shadow files or rewritten as HTML. API-only behavior and existing response contracts pass the full suite. No unresolved actionable defect found in this scope. |
| test-review | New HTTP tests use isolated disposable temporary web roots and app hosts; exact HTML/asset bodies and MIME/status assertions prevent a generic-200 false positive. Reject cases check status, non-HTML response and absence of fixture file contents. Actual Production browser checks validate compiled assets, refreshes and same-origin calls. Incorrect initial anonymous-Todo status expectation corrected to the established 403 contract. No extra retries or skipped failures. |
| coverage-review | 118 native tests pass, including 18 new cases; four local browser checks pass against the real published bundle. Covers successful serving, reserved/missing paths, method/auth boundaries, API-only mode and publication guards. Browser checks are unauthenticated (protected client routes render login); authenticated feature behavior has existing tests, not a fresh full UI run here. No measured coverage, remote CI/deployment, cloud TLS/proxy, subpath deployment or multi-instance durability claim. |
| documentation-review | Root/component guides link to runnable combined publish/start instructions. Docs distinguish the development frontend, API-only host and optional combined artifact; explicit empty build-time API origin, unused existing destination, root-relative URLs, runtime requirement and Production seeding/data limits are stated. Changed guide link targets and code fences checked. No historical deployment guide treated as current setup. |
| test-modernization-skill | December 10 live official [.NET 10 fallback API](https://learn.microsoft.com/en-us/dotnet/api/microsoft.aspnetcore.builder.staticfilesendpointroutebuilderextensions.mapfallbacktofile?view=aspnetcore-10.0) and [static files](https://learn.microsoft.com/en-us/aspnet/core/fundamentals/static-files?view=aspnetcore-10.0) checked. Reuse built-in non-file fallback and middleware with installed .NET 10 and Playwright 1.55. UseStaticFiles handles the frontend assembled after dotnet publish; no MapStaticAssets build-time asset discovery assumed. No new SPA framework, deployment vendor or library added. |
| security-review | Static content is limited to the public web root; API/health/OpenAPI prefixes bypass both file serving and fallback. Tests retain API auth, reject reserved shadow files and leave missing assets as errors. Frontend API addresses are public build settings; development localhost override is explicitly cleared. Shell commands/paths are quoted, only the owned mktemp staging directory is removed, existing deployment directories are preserved. No secrets/new dependencies/public artifact upload; unchanged R51 advisories remain open. No external penetration test, full dependency audit or cloud security certification claimed. |

Bash syntax and CRLF-aware whitespace checks pass. The reusable CI job includes publication but has not been run remotely for this branch. No native/Jest rerun needed beyond the successful full backend suite: frontend application source is unchanged and its production build/browser flow passed. No push performed.


<a id="r54"></a>
### R54. Production has no configured initial administrator

- **Priority/status** — P2; closed locally on December 10, 2026, branch `feat/configured-admin-bootstrap`.
- **Evidence/impact** — Production ignores public DevelopmentData and DevelopmentAdmin seeding. Registration creates PENDING users, so a fresh Production in-memory host has no administrator able to approve anyone. The combined SPA deployment makes this startup gap visible but does not itself provision an identity.
- **Action/resolution** — Add BootstrapAdmin options and a scoped startup seeder. Production requires configured username/password; outside Production the pair is optional together. Reject surrounding username whitespace, passwords shorter than 12 characters or beyond BCrypt's 72 UTF-8 byte limit, with value-free validation messages. Create an ACTIVE ADMIN with a BCrypt hash before public development fixtures, preserving an existing ACTIVE ADMIN unchanged. Refuse a username collision with a non-admin/inactive account rather than granting privileges or resetting it. Keep the older DevelopmentAdmin path Development-only. Do not seed sample Todos/tags/subscriptions or ship a production password. Document runtime secret delivery, restart behavior and publication requirements.
- **Acceptance/verification** — **18 new native bootstrap cases pass**: Production/Development login and real applicant approval, missing/partial/invalid configuration without error-value disclosure, valid 72-byte versus invalid 74-byte Unicode password, repeated existing-account preservation/conflicts, configured credentials taking precedence over the public fixture and a fresh host recreating only its admin. `/private/tmp/todo-bootstrap-focused.log`. Initial full suite before SPA integration: **118 passed**, `/private/tmp/todo-bootstrap-all.log`.
- **Integrated deployment verification** — Integrate the already authorized SPA work from `cb7fa9b` into this new branch (retaining the main ignore backport), resolve both setup/backend guide insertions and supply synthetic bootstrap credentials to Production hosting tests. Integrated full suite: **136 passed**, `/private/tmp/todo-bootstrap-integrated.log`; final isolated/ambient-config run also **136 passed**, `/private/tmp/todo-bootstrap-ambient.log`. Counts overlap and are not additive. Combined artifact builds at ignored `artifacts/spa-bootstrap`, `/private/tmp/todo-bootstrap-publish.log`. One real headless browser case signs in as the configured Production admin, accesses the admin UI and refreshes `/settings` successfully, `/private/tmp/todo-bootstrap-browser.log`. The case uses a new temporary host and generated throwaway credentials; the host is stopped and the password is absent from its log. Existing development services and data are preserved.

<a id="r55"></a>
### R55. Ambient bootstrap settings contaminate native test hosts

- **Priority/status** — P2; closed locally on December 10, 2026 (test-review / code-review / coverage-review).
- **Evidence/impact** — Static inspection after R54 found that ApiFactory clears only reminder configuration, and DatabaseHostTests directly use Development WebApplicationFactory hosts. Exported BootstrapAdmin settings (now part of documented setup) would flow into these hosts, inserting an unexpected account into tests that require an empty database. This was identified by inspection; no pre-fix failure run is claimed.
- **Action/resolution** — ApiFactory explicitly clears both BootstrapAdmin keys through the final in-memory configuration provider, and database-lifetime tests use that isolated factory. Production foundation/auth/seed/SPA factories provide their own synthetic admin pair; dedicated invalid-config cases explicitly override both keys, including null. No real process environment is modified globally by tests.
- **Acceptance/verification** — Final full native run with a synthetic BootstrapAdmin username/password exported only to the test command: **136 passed / 0 skipped**, `/private/tmp/todo-bootstrap-ambient.log`. Existing empty-database/lifetime, ownership, bootstrap, development-fixture and Production hosting assertions remain active. Same run proves missing-settings cases do not accidentally fall back to the ambient pair.

## Configured admin bootstrap and SPA integration review · December 10, 2026

Scope: exact staged diff on `feat/configured-admin-bootstrap`, based on main `4fa540e` plus the completed SPA implementation `cb7fa9b`. Includes typed options/seeder/startup ordering, bootstrap and affected host tests, combined publisher/CI and configuration/security/setup/architecture/ledger docs. Both SPA and bootstrap are included in the requested new branch; neither main nor the original SPA branch is changed by this integration. R54/R55 are resolved; R51 remains the only open dependency follow-up.

| Required skill | Outcome |
| --- | --- |
| code-review | Reviewed option binding/validation before seed use, startup sequencing, actual stored role/status/hash, existing-account collision/no-write behavior, fresh in-memory lifetime and backward-compatible DevelopmentAdmin gating. Rechecked integrated SPA routing/static server exclusions and CLI publication settings. R54/R55 resolved. No additional actionable defect found in the staged scope. |
| test-review | Native tests use isolated hosts and synthetic identities, exercise HTTP login/approval as the bootstrapped admin, verify rejected configurations redact values and assert exact preserved account fields after repeated seeding. Production fixture tests now check the legacy username specifically rather than incorrectly assuming no bootstrap account exists. Final ambient-variable run proves isolation; real published SPA login/admin/refresh case adds runtime evidence without weakening tests, adding retries or mutating current app data. |
| coverage-review | Final **136 native passes** include 100 prior baseline cases, 18 SPA hosting cases and 18 new bootstrap cases. Earlier 118/136 runs overlap; no measured coverage percentage claimed. Actual combined Production artifact/browser check passes. Concurrent bootstrap across shared durable stores, external secret-provider integration, real user secret values, remote CI and exhaustive UI/device coverage are outside this change. Database remains single-host/in-memory. |
| documentation-review | Current guides consistently require backend BootstrapAdmin credentials for Production, describe optional paired configuration in other environments, password limits, precedence/conflicts, no reset and restart data loss. Bash password prompt avoids literal password arguments/history; User Secrets remain Development-only. Publish instructions require configuring the runtime shell first; publisher prints the requirement without values. Both conflicting guide sections preserved. Changed local link targets/fences and CRLF-aware whitespace checks pass. |
| test-modernization-skill | December 10 live primary [.NET options validation](https://learn.microsoft.com/en-us/dotnet/core/extensions/options#options-validation) and [ASP.NET secret configuration](https://learn.microsoft.com/en-us/aspnet/core/security/app-secrets?view=aspnetcore-10.0) checked. Retain existing .NET 10/xUnit/BCrypt and Playwright 1.55; use typed options, startup validation, existing hashing and host-scoped configuration. Installed SDK is 10.0.404 from root and pinned backend directory. No new dependency/provider framework or runtime upgrade. |
| security-review | Credentials enter only trusted backend configuration, never frontend variables/source defaults. No automatic user promotion/reactivation or password overwrite. New password hashes use existing PasswordService; its byte limit is validated before hashing. Configuration errors omit supplied values; real browser verification uses generated throwaway credentials, not user secrets, and confirms host logs omit the password. Public Development fixtures remain explicitly opt-in and Production-excluded. Static hosting/server-route boundaries remain covered. Dependencies unchanged; R51 remains open; no new advisory audit, deployment security certification or external secret-provider guarantee claimed. |

No existing backend was restarted and no actual administrator credentials were configured for the user. The feature takes effect on the next host startup with supplied settings. Test-owned host/browser processes were closed. Frontend source is unchanged; no additional Jest/full UI rerun was needed beyond the actual production build/browser check. No push performed.


<a id="r56"></a>
### R56. Playwright 1.55.0 matches the browser-installer TLS advisory

- **Priority/status** — P2; closed locally on December 10, 2026.
- **Evidence/impact** — The separate E2E audit reports two high package entries (`@playwright/test` and `playwright`) for one upstream [installer certificate-verification advisory](https://github.com/advisories/GHSA-7mvr-c777-76hp), affecting Playwright below 1.55.1. The advisory concerns installer paths that use insecure TLS download options. Package presence is confirmed; no tampered installation or exploitation is claimed.
- **Action/resolution** — Pin `@playwright/test` to **1.55.1** and lock matching `playwright`/`playwright-core`; stay on the existing 1.55 minor line. Install matching Chromium/headless shell **140.0.7339.186, revision 1193**, with no TLS bypass. Document reinstalling matching browsers after runner updates.
- **Acceptance/verification** — E2E public-registry audit **2 high package entries → 0**. Final headless primary API/UI: **62 passed / 4 deferred recovery skips**, two workers, zero retries, `/private/tmp/todo-r51-playwright-final.log`. Initial attempt could not launch the new cached browser revision (`/private/tmp/todo-r51-playwright.log`); install completed successfully (`/private/tmp/todo-r51-browser-install.log`) before the successful run. No test assertions, skip rules or retry counts changed.

<a id="r57"></a>
### R57. Broader frontend dependency advisories

- **Tracking** — Follow-up moved to [GitHub issue #60](https://github.com/ravs788/todo-solution/issues/60).
- **Status at review** — P2; open, identified December 10, 2026 during R51's required component-tree inspection. Public npm audit findings are repaired; additional configured-registry findings require verification before closure. This groups the additional frontend maintenance work; it does not duplicate the repaired Babel/Browserslist entries or certify each advisory as reachable.
- **Evidence** — `npm audit --json --registry=https://registry.npmjs.org` against `todo-frontend`: initially **108 affected package entries**; after targeted R51 patches, **105 entries: 4 critical / 38 high / 54 moderate / 9 low**, `/private/tmp/todo-r51-frontend-after.json`. Entries include propagated meta-vulnerabilities, not 105 independent exploits. The full reproducible audit is the package/advisory inventory; exact dependency parents for representative critical entries were inspected with `npm explain`, `/private/tmp/todo-r51-frontend-paths.json`.
- **Impact/limits** — The critical entries include `cross-spawn@7.0.6` ([Windows command construction](https://github.com/advisories/GHSA-w3gc-668g-rf8f)), `proxy-addr@2.0.7` ([trusted-subnet IP interpretation](https://github.com/advisories/GHSA-jqcg-44mw-7w3h)), `shell-quote@1.8.3` ([parser resource exhaustion](https://github.com/advisories/GHSA-395f-4hp3-45gv)) and `websocket-driver@0.7.4` ([malformed WebSocket traffic](https://github.com/advisories/GHSA-mxfr-rg9v-vp3c)). Local paths run through CRA/react-scripts build, lint, test and development-server dependencies; the combined C# production host serves compiled static files and does not run that Node development server. Browser runtime `axios@1.12.1`, `react-router(-dom)@6.30.1` and `@remix-run/router@1.23.0` also have audit findings and require their own reachability/upgrade review. Windows execution remains deferred. No exploit against this application or blanket non-applicability is established by this inventory.
- **Action** — Prioritize compatible fixes for the directly used browser runtime packages, then triage the remaining build/test/server dependency paths. Separate browser and development/CI exposure; `--omit=dev` alone is insufficient because react-scripts is currently listed under dependencies. Evaluate compatible updates and a staged build-tool transition where maintenance limits require it; React's [CRA deprecation notice](https://react.dev/blog/2025/02/14/sunsetting-create-react-app) supports reviewing the old stack but is not itself proof of a vulnerability. Do not use forceful audit fixes or arbitrary overrides without compatibility evidence.
- **Acceptance** — Re-audit affected lockfiles, map advisory prerequisites to actual callers and either remove/update affected paths or document defensible non-applicability. Preserve Jest assertions, build/start behavior, SPA same-origin/deep-link hosting and relevant API/UI checks for each related patch. Current passing tests do not close these security findings.

## R51 dependency remediation review · December 10, 2026

Scope: exact staged root/frontend/E2E manifests and lockfiles, two component README notes and this ledger on `feat/configured-admin-bootstrap`, based on `7ff9f53`. Root Babel packages are unused; frontend compiler resolution was confirmed component-local before removal. Remove 141 unused root packages and update the frontend's compiler/Browserslist dependency graph within its existing majors. Include the discovered minimal Playwright security patch as R56. R51/R56 are resolved; R57 records the broader inherited frontend findings. No backend or frontend application/test source changed.

| Required skill | Outcome |
| --- | --- |
| code-review | Reviewed exact manifest/lock changes and callers: root scripts are shared shell launchers; frontend Babel config imports its own env/react presets; CRA/Jest compiler packages resolve locally. Root Node 24 tooling remains. Frontend updates are Babel/Browserslist and necessary support packages; no Axios/router/React/CRA major change or forced audit fix. E2E runner packages stay aligned at 1.55.1. Existing scripts, auth and SPA paths remain unchanged. |
| test-review | Fresh component install, full Jest **185 passed / 1 existing skip** (`/private/tmp/todo-r51-jest.log`) and final primary Playwright **62 passed / 4 explicit recovery skips**, zero retries, run the existing assertions. Browser setup failure is recorded separately from passing verification. No sleeps, assertions, skips, filters or retries were changed to accommodate dependency updates. Matching Chromium installation completed before the final run. |
| coverage-review | Changed compiler paths exercised through Jest, development compilation, actual primary API/UI behavior and combined production build (`/private/tmp/todo-r51-publish.log`, ignored `artifacts/spa-r51`). Primary coverage includes auth/approval, CRUD/tags/order, history, theme/layout, settings and session flows. No new measured line/branch coverage, native .NET rerun, full viewport run or live published-artifact browser run claimed for this dependency-only patch. Backend source is unchanged. |
| documentation-review | Frontend README states component ownership of compiler dependencies; E2E README reflects the 1.55.1 pin and matching-browser setup requirement. R51 closure retains original evidence; R56/R57 distinguish repaired/newly discovered findings and actual exposure limits. Historical review statements remain dated. Manifest/lock metadata, registry URLs and CRLF-aware whitespace checked before commit. |
| test-modernization-skill | December 10 primary Babel/Browserslist advisories linked in R51, [Playwright advisory](https://github.com/advisories/GHSA-7mvr-c777-76hp), [1.55.1 release](https://github.com/microsoft/playwright/releases/tag/v1.55.1), [npm update semantics](https://docs.npmjs.com/cli/v11/commands/npm-update) and [React CRA guidance](https://react.dev/blog/2025/02/14/sunsetting-create-react-app) checked. Adopt focused dependency removal/compatible compiler patches and minimal runner patch; defer broader frontend modernization to R57. Registry metadata confirms installed patches; no claim that 1.55.1 is the latest runner. |
| security-review | Public-registry before/after audits cover all three independent JS lockfiles: root and E2E now zero entries; frontend's specific R51 entries are removed while 105 other package entries remain under R57. New package metadata uses public URLs/integrity values; no secret, TLS bypass, role permission or publication change. R57 severity is advisory metadata, not proven local exploitability. No .NET advisory scan or complete binary/browser/system security certification claimed. |

Logs: `/private/tmp/todo-r51-{root,frontend,e2e}-{before,after}.json`, `/private/tmp/todo-r51-frontend-ci.log`, `/private/tmp/todo-r51-jest.log`, `/private/tmp/todo-r51-publish.log`, `/private/tmp/todo-r51-browser-install.log`, `/private/tmp/todo-r51-playwright-final.log`. Frontend was restarted with patched dependencies on Node 24; the same backend PID 49102 and its in-memory data were preserved. Playwright closed test-owned browser contexts. Both development services remain running. No push performed.


## R57 milestone 1 · runtime request dependency and unused polyfills · December 10, 2026

Scope: staged frontend manifest/lockfile and this record on `feat/configured-admin-bootstrap`, based on `8cfc056`. R57 remains open for Router and the legacy CRA/test/development-server graph. Upgrade Axios **1.12.1 → 1.22.0** within its existing major; remove unused direct `assert`, `browserify-zlib`, `crypto-browserify`, `https-browserify`, `stream-browserify`, `stream-http`, `url`, `util`. Source searches found no consumers; production compilation confirms these shims are not needed by the browser build. No product or test source changes.

| Required skill | Outcome |
| --- | --- |
| code-review | Reviewed exact staged dependency changes and source imports. Axios calls retain existing URLs/headers/payloads; unnecessary Node compatibility packages are removed rather than overridden. Build and real CRUD/admin approval requests pass. |
| test-review | Existing assertions retained: **185 Jest passed / 1 existing skip** and **7 browser CRUD/registration/approval passed**, zero retries. No new mocks, skips or test relaxations. |
| coverage-review | Verification covers native React behavior, production build and real Axios-backed create/read/update/delete/filter and approval flows. No line/branch coverage percentage or complete dependency security claim. Backend source unchanged; no .NET rerun. |
| documentation-review | R57 remains open; this milestone records partial remediation and its limits. No startup/publish commands or user-visible workflows change. |
| test-modernization-skill | Current registry metadata confirms Axios 1.22.0 in the existing major. Official Router/Vite/Jest migration guidance was checked while assessing the remaining dependency graph; those changes are reserved for the next related milestone. No forced audit fix or unchecked override. |
| security-review | Public-registry frontend audit drops **105 → 97 affected package entries** (4 critical / 37 high / 51 moderate / 5 low); Axios no longer appears. Other findings remain tracked under R57. New dependency URLs/integrities use the public registry; no credentials, TLS bypass or permission change. |

Evidence: `/private/tmp/todo-r57-runtime-ci.log`, `/private/tmp/todo-r57-runtime-jest.log`, `/private/tmp/todo-r57-runtime-publish.log`, `/private/tmp/todo-r57-runtime-playwright.log`, `/private/tmp/todo-r57-runtime-audit.json`. Ignored combined output is `artifacts/spa-r57-runtime`. Only the frontend was restarted; the backend and its in-memory data were preserved. Browser contexts closed by Playwright. No push performed.


<a id="r58"></a>
### R58. TagInput relies on an undeclared runtime dependency

- **Priority/status** — P2; identified and closed locally December 10, 2026.
- **Evidence/impact** — `TagInput.js` imports `prop-types`, but the frontend manifest did not declare it. CRA supplied it transitively. Removing CRA exposed missing-module failures in the TodoForm/TodoUpdate suites and production compilation.
- **Action/resolution** — Declare `prop-types@^15.8.1` as a frontend runtime dependency and lock its installed version. Keep the component’s validation contract.
- **Acceptance/verification** — The standalone toolchain resolves the import after installation; all Jest suites, the production build and browser create/edit flows pass. No test mocks or assertions were weakened to hide the dependency failure.

<a id="r59"></a>
### R59. Late form completion overrides concurrent navigation

- **Priority/status** — P2; identified and closed locally December 10, 2026.
- **Evidence/impact** — With Router 7’s concurrent rendering, BrowserRouter changes the address before the old form unmounts. The previous `mounted.current` check in TodoForm/TodoUpdate/TodoDelete could therefore remain true when a user selected Settings during a pending save. The existing held-response browser test failed reproducibly: expected `/settings`, received `/`. Initial full-run failure: `/private/tmp/todo-r57-all-playwright.log`.
- **Action/resolution** — Shared `useCompletionGuard` captures the submitting address and session, then checks both plus component lifetime before a response navigates, announces delete success or writes an error. Preserve submission locks, existing delete session protection and API contracts. Requests are not cancelled: a server-side mutation can finish after leaving a form.
- **Acceptance/verification** — Extend the held-response browser scenario to create, update and delete without waiting for the destination render before releasing the response. All pass in primary/mobile/tablet/desktop projects. Three hook tests independently check pending-render navigation, session replacement and unmount; measured guard line/branch coverage is 100%. Full prior error/retry and history/logout cases remain passing.

## R57 milestone 2 · supported frontend build/test dependency graph · December 10, 2026

Scope: exact staged frontend manifest/lock, Vite entry/configuration, explicit Babel/Jest/jsdom/ESLint configuration, retired CRA override/HTML deletion, SPA publisher adjustment, task completion guard and its unit/browser regressions, current setup/architecture/component documentation and this ledger. Base is `cd7ead1` on `feat/configured-admin-bootstrap`. Both milestones remove the original public npm audit findings; R57 remains open for the additional source discrepancy below. R58/R59 were discovered during implementation and repaired in this scope. No backend application or native test source changes.

### Decision and compatibility evidence

| Previous approach | Selected approach / rationale | Verification and limits |
| --- | --- | --- |
| Deprecated CRA/react-scripts and rewired build/server tree with remaining advisory paths | Vite **8.4.2**, React plugin **6.3.1**, Oxc/Rolldown; retain React 19, JSX source names and client-rendered SPA architecture | Development server, all browser projects and actual published bundle exercised. Commands stay `npm start`, `npm run build`, `npm test`; output remains `build` or publisher `BUILD_PATH`. Node 24 enforced. No SSR/framework rewrite or performance claim. |
| Router 6 advisory paths | Declarative Router **7.18.7**, retaining existing BrowserRouter/Routes APIs | Existing route/auth/theme/history tests plus R59 regressions. Absolute routes were inspected for splat-relative changes. This is the compatible audited 7.x release, not a claim that it is the newest Router major. |
| CRA-owned Jest configuration and transitive browser shims | Explicit **Jest/babel-jest/jsdom environment 30.5.2**, JUnit 17, Babel env/react presets | Same mock-reset semantics, test match set and report paths. Native Node 24 Fetch/Headers/Request/Response/TextEncoder/TextDecoder APIs restored in jsdom; network APIs are not replaced with fake successes. Tests continue to mock requests explicitly. CSS uses a style stub. |
| Implicit CRA linting | Explicit **ESLint 10.16.0** core and Hooks rules, run before every build | ESLint 10 tracks JSX references itself. Zero lint errors; 55 unused-variable warnings remain (mostly existing React imports under automatic JSX), not claimed as a warning-free build. No broad source cleanup or Hooks rule suppression. |
| Current Jest/test-exclude parent ranges still select advisory-affected glob/matcher lines | Override **glob 15.0.3**; scope **minimatch 11.0.12** to test-exclude | Inspected all installed consumers: Jest config/runtime/reporters use `glob.sync`; test-exclude 7.0.2 uses named Promise `glob`, `glob.sync` and named `minimatch`. Both CommonJS exports exist. Discovery, full coverage and clean install validate actual callers. No legacy callback-glob consumer remains. Document removal when parent ranges catch up; these are deliberate major overrides, not forceful audit fixes. |

The process environment wins over `.env` values, and explicit empty API base survives combined publishing. Vite injects only the existing public API-base setting, with other environment exposure disabled. Loopback binding/host checks and strict port selection keep the development server local. Production browser targets now follow Vite 8’s documented baseline (Chrome/Edge 111, Firefox 114, Safari 16.4); Chromium emulation alone does not verify each engine. Historical dated architecture/modernization records remain historical.

### Required staged reviews

| Skill | Outcome |
| --- | --- |
| code-review | Traced startup/build/test/CI/IDE callers, source imports, environment precedence, proxy, JSX handling in transform and cold dependency scanning, static entry/public assets, publisher isolation, and all overridden glob/matcher consumers. R58/R59 repaired. Existing API payloads/headers, auth routes, theme/layout and in-memory host lifetime preserved. No additional actionable correctness defect found in the final scope; R57 security verification remains incomplete as described below. |
| test-review | Final **188 Jest passed / 1 existing skip**, 29 suites, including three new completion-guard cases. Full browser run **204 passed / 8 existing skips**, 212 total, two workers, zero retries and zero flaky outcomes; the increase from 204 total is two added mutation cases in each of four UI projects. Existing assertions and skip rules retained. Held-response cases check newer navigation before form cleanup can hide the race. Separate real production browser case passes. Initial fetch/prop-types setup failures and navigation regression are recorded as failures, not passing evidence. |
| coverage-review | Fresh Jest LCOV/Cobertura/JSON-summary: **895/1062 lines (84.27%)**, **581/821 branches (70.76%)**; same source inclusion/exclusions as before, plus new guard. Guard: 8/8 lines and 3/3 branches. This measures the frontend unit run, not whole-system or changed-line coverage. Full browser scenarios add route/auth/approval/CRUD/order/undo/theme/reflow evidence; no aggregate browser/native coverage percentage claimed. |
| documentation-review | Current frontend/root README, setup, reference and architecture now agree with Vite, standalone Jest, public environment injection, Node 24, local proxy, browser baseline and preserved output/report commands. Component README explains major overrides and removal conditions. Retired CRA entry/override references removed from current operating instructions; historical dated evidence retained. Local links and command targets inspected; commands/build/browser checks actually executed are recorded separately below. |
| test-modernization-skill | Live December 10 [CRA deprecation](https://react.dev/blog/2025/02/14/sunsetting-create-react-app), [Vite migration/Oxc](https://vite.dev/guide/migration), [browser build baseline](https://vite.dev/guide/build), [Router 7 upgrade](https://reactrouter.com/7.18.7/upgrading/v6), [Jest 30 upgrade](https://jestjs.io/docs/upgrading-to-jest30) and [ESLint 10 migration](https://eslint.org/docs/latest/use/migrate-to-10.0.0) checked against installed package metadata. Retaining React/Jest/browser tests avoids an unrelated rewrite; keeping CRA would retain the audited maintenance paths. Two milestones provide a runtime patch then bounded tooling replacement; rollback is the preceding local commit. No runner/platform expansion, arbitrary coverage target or unsupported performance improvement asserted. |
| security-review | Explicit public-registry audits on root/frontend/E2E each report **0 affected package entries**; frontend progression **105 → 97 → 0**. The configured-registry install audit differs: **359 package entries** including policy and security findings, so R57 remains open. Existing local logs were inspected; separate online re-verification was rejected by automatic approval review and user permission was requested. No bypass attempted. Advisories include propagated package entries, not independent proven exploits. Inspected public registry URLs/integrity metadata, environment injection, dependency parents, localhost dev-server boundary and same-origin production requests. [Glob advisory](https://github.com/advisories/GHSA-c6wh-w8c3-cv3g) and [matcher advisory](https://github.com/advisories/GHSA-c859-jr93-m5j4) checked against installed patched lines. No TLS bypass, forceful audit fix, secret publication or permission expansion. Zero audit findings is not full application/browser/OS or .NET security certification. |

### Behavior coverage and security boundaries

| Behavior / control | Evidence | Limit / next check |
| --- | --- | --- |
| Source compilation, discovery, mock reset and coverage/report output | Full standalone Jest coverage, lint/build and clean lockfile install | Existing one Jest skip is preserved; no threshold/exclusion adjustment to improve percentages. |
| Pending responses and newer navigation/session | Three hook tests and create/update/delete held-response scenarios in all four UI projects | Guard suppresses stale UI completion; it cannot undo a server-accepted write. |
| SPA routing, API origin and production deployment | Full local API/UI suite; isolated published Production host with temporary configured admin: login, Settings direct visit/refresh, admin access and task creation; all captured API calls use the host origin | Hosted CI and Windows/physical devices not run; Chromium emulation is not cross-engine proof. |
| Dependency and development-server boundary | All three explicit public npm audits zero; configured-registry findings remain under R57; loopback/host restriction, only explicit public setting injected | Internal advisory verification awaits permission; no new .NET dependency scan. |
| Credentials/artifacts/process ownership | Random temporary production credential supplied only through environment, ignored build/report paths, test-owned production host stopped | Development backend PID 49102 and its memory retained. Reports remain local; no deployment/push performed. |

Evidence: `/private/tmp/todo-r57-jest-coverage-final.log`, frontend `coverage/coverage-summary.json`/LCOV/Cobertura and `test-results/junit.xml`; `/private/tmp/todo-r57-all-playwright-final.log` and its captured E2E JSON summary (204 expected / 8 skipped / 0 unexpected / 0 flaky); `/private/tmp/todo-r57-publish-verified.log`, ignored `artifacts/spa-r57-final`; `/private/tmp/todo-r57-production-browser.log`; `/private/tmp/todo-r57-{root,frontend,e2e}-audit-verified.json`. The first isolated production probe used the wrong `/health` path and timed out; corrected to the existing `/health/live` before the passing browser run. The host was always stopped in cleanup. No product readiness change was needed.


### R57 remaining work · configured-registry discrepancy

The final clean `npm ci` succeeds, but its configured registry reports **359 package entries (152 moderate / 194 high / 13 critical)** in `/private/tmp/todo-r57-clean-ci.log`. Those numbers cannot be compared directly with the public audit as independent exploit counts. Offline inspection of the already-downloaded npm debug report found **195 raw records**: 185 package-age/freeze/unknown-policy records and **10 security records across 8 packages** (`picomatch`, `@asamuzakjp/css-color`, `axios`, `tldts`, `react`, `react-dom`, `parse5`, `uri-js`). Policy labels include components older than 48 months/10 years and releases younger than three days; age alone does not establish a vulnerability. No private registry URLs, credentials or complete internal report are committed.

The security records must not be dismissed as policy noise. Current lockfile versions include picomatch 2.3.2/4.0.7, parse5 7.3.0, uri-js 4.4.1, css-color 3.2.0, tldts 6.1.86, Axios 1.22.0 and React/React DOM 19.1.1. Additional public verification confirms [parse5 CVE-2026-133245](https://access.redhat.com/security/cve/cve-2026-133245) and [uri-js CVE-2026-93690](https://access.redhat.com/security/cve/cve-2026-93690), despite the public npm audit returning zero. Installed paths and prerequisites still matter: parse5/css-color/tldts are jsdom test dependencies; uri-js is reached through ESLint’s Ajv; picomatch is build/test tooling. Production serves compiled assets from C#, not these Node tools. Axios and React are browser runtime dependencies; source-specific details/affected ranges for the proprietary advisory IDs are not available from public searches, so their applicability is **unverified**, not declared safe.

An attempted separate audit against the configured internal registry was rejected by automatic approval review because it would send the dependency tree to a destination not established as trusted for that data. The rejected audit did not execute; no indirect retry or scanner substitution was used. The existing local install report is read-only evidence. Permission was requested to use the configured internal registry/SonatypeIQ for verification. Do not close R57, invent fixed ranges, suppress the install audit, change the user’s registry or add unverified overrides to obtain a zero summary. Next: verify each security record/affected range and actual call sites, apply compatible fixes where available, and document defensible scope-specific non-applicability or an explicit remaining prerequisite.

Clean-install verification: `/private/tmp/todo-r57-clean-ci.log`; fresh Jest **188 passed / 1 skip**, `/private/tmp/todo-r57-jest-clean.log`; cold Vite dependency scan and all seven focused mutation/browser cases pass, `/private/tmp/todo-r57-cold-vite-browser.log`, with no JSX scanner errors. The later focused run replaces the default E2E JSON/HTML outputs; the earlier full-run result is retained in `/private/tmp/todo-r57-all-playwright-final.log`. The production probe and development browser contexts closed normally; the temporary production host was stopped. Development backend PID 49102 remains running and the frontend was restarted after installation. No push performed.


### R57 follow-up · December 11, 2026

Rechecked the locked frontend tree and installed package paths on `fix/address-review-ledger`. The browser ships Axios 1.22.0, React/React DOM 19.1.1 and React Router 7.18.7. The other packages named in the configured-registry security records (picomatch, css-color, tldts, parse5 and uri-js) are development dependencies. Installed paths put parse5, css-color and tldts under Jest/jsdom, uri-js under ESLint/Ajv 6, and picomatch in Jest/Vite tooling. The published C# host does not run these Node tooling paths.

- [parse5 advisory](https://access.redhat.com/security/cve/cve-2026-133245) applies to locked 7.3.0. The [upstream fix](https://github.com/inikulin/parse5/releases/tag/v8.1.1) is on 8.1.1, outside the installed jsdom 26 requirement. A supported Jest DOM-environment migration needs an isolated install and full Jest and mutation compatibility checks.
- [uri-js advisory](https://github.com/advisories/GHSA-ffpj-9hx9-929p) includes locked 4.4.1. Upstream [Ajv guidance](https://github.com/ajv-validator/ajv/issues/2486) separates the ESLint Ajv 6 dependency from newer Ajv releases. The development-tool exposure is configuration processing. Replacing the validator or URI implementation requires ESLint compatibility evidence.
- The other configured-registry security records still need an approved advisory export with identifiers, affected ranges and fixed versions. This is especially relevant to Axios, React and React DOM because they ship in the browser. The earlier audit authorization rejection remains recorded above. No new internal query, dependencies or overrides were used in this pass.

R57 remains open. This follow-up uses public evidence at the user's direction. The configured-registry discrepancy and compatible upgrades remain unresolved.

**Local implementation after `c1ea1e0`.** Node 24 and Jest 30.5.2 use `@jest/environment-jsdom-abstract@30.5.2` and `jsdom@27.4.0`. The executable jsdom path resolves `parse5@8.1.1`. `@types/jsdom` still lists parse5 7.3.0 as a type dependency. The first pilot exposed 11 push-service tests replacing read-only browser globals. Stubbing the relevant APIs on the real window and navigator preserved the scenarios. A clean locked install passed 29 Jest suites (191 tests and one existing skip), preserved the measured coverage counts and built production assets. The bounded Stryker report validated at 18 kills and two survivors in the isolated checkout. New frontend v2 profiles pin the Jest environment and dependency lockfile. All 100 focused Python dashboard tests passed, including v1/v2 profile selection and rejection of a changed environment. A read-only replay retained the historical v1 records without publishing any history. Hosted verification for v2 remains pending. `uri-js` has no verified compatible patch in the current ESLint/Ajv chain, and the configured-registry discrepancy remains open. [Jest adapter source](https://github.com/jestjs/jest/blob/v30.5.2/packages/jest-environment-jsdom-abstract/src/index.ts) · [jsdom release](https://github.com/jsdom/jsdom/releases/tag/27.4.0) · [parse5 fix](https://github.com/inikulin/parse5/releases/tag/v8.1.1) · [uri-js advisory](https://github.com/advisories/GHSA-ffpj-9hx9-929p)

**Public `uri-js` release check, December 11, 2026.** The public registry's latest ESLint release is 10.16.0 and requires Ajv `^6.14.0`. Ajv 6.15.0 is the newest 6.x release and still requires `uri-js` `^4.2.2`. The newest `uri-js` is 4.4.1, which remains affected. Those versions match the frontend lockfile's development-only lint chain. Ajv 8.20.0 uses `fast-uri`, but the installed ESLint code imports a draft-04 schema from Ajv 6, so overriding to Ajv 8 would bypass ESLint's declared compatibility. Revisit when a compatible upstream release removes or fixes the dependency. The public check queried only package metadata. No audit, lockfile change, or upgrade was attempted. [ESLint package metadata](https://registry.npmjs.org/eslint/10.16.0) · [Ajv package metadata](https://registry.npmjs.org/ajv/6.15.0) · [Ajv 8 release notes](https://github.com/ajv-validator/ajv/releases/tag/v8.17.0) · [uri-js advisory](https://github.com/advisories/GHSA-ffpj-9hx9-929p)

## Backend Hot Reload launcher review · December 10, 2026

Scope: exact staged `sh-scripts/run_csharp_backend.sh`, backend README, getting-started instructions and this record on `feat/configured-admin-bootstrap`, based on `8bc4e6f`. Replace the shared launcher's `dotnet run` with `dotnet watch --project src/TodoBackend.Api -- run -- "$@"`. The normal and seeded wrappers inherit watching; preserve the backend working directory/SDK pin, default environment, explicit environment overrides, seed option and quoted application arguments. This is a local development change; the published Production DLL command remains unchanged.

| Required skill | Outcome |
| --- | --- |
| code-review | Reviewed exact staged script and both wrapper callers, pinned .NET 10 SDK, CI startup and process-group cleanup. The first separator ends watch options; the child command remains `run --` followed by the original app arguments. `exec` preserves wrapper process ownership and exit behavior. Existing host is untouched. No new actionable correctness finding. |
| test-review | `bash -n` passes for all three launchers. Installed SDK command `dotnet watch --project src/TodoBackend.Api --list -- run -- --DevelopmentData:Enabled=true` succeeds and discovers API sources plus the embedded account fixture without launching a host. No test assertions, suites, skips or retries changed. |
| coverage-review | Static checks cover shell parsing and wrapper/argument wiring; SDK list-only execution verifies project/watch discovery. No live edit/reload/restart or new measured code coverage claimed. Application suites are unchanged and were not rerun for this launcher-only change. |
| documentation-review | Backend README and setup explain Hot Reload on save, unsupported/startup edits still requiring restart, in-memory data/key loss on actual restart and one initial restart to switch an existing run process. Existing setup commands remain valid; published-host instructions unchanged. |
| test-modernization-skill | Live December 10 [dotnet watch CLI documentation](https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-watch) and [.NET 10 Hot Reload guidance](https://learn.microsoft.com/en-us/aspnet/core/test/hot-reload?view=aspnetcore-10.0) checked against installed help and successful list-only invocation. Use SDK-native watching; no additional watcher dependency or automatic-restart override. |
| security-review | No package, credential, API permission, bind address or production publication change. No server was started and no running process/data was reset. No new dependency audit needed for this script-only diff; the previously documented R57 audit-source discrepancy remains open and unverified. Commit/push does not authorize the rejected internal-registry audit. |

Verification log: `/private/tmp/todo-backend-watch-files.log`. CRLF-aware staged whitespace checks pass. All six reviews completed for this scope; no additional actionable finding. R57 remains the single open review item. The current backend must be restarted once by its owner to adopt watch mode; this commit does not perform that restart. **Follow-up correction:** [R61](#r61) supersedes this review’s argument-forwarding conclusion: the list-only check did not launch the app and missed the extra separator. Runtime seeded-login verification was added for the correction.


<a id="r60"></a>
### R60. Independent CI layers are serialized

- **Priority/status** — P3; implemented locally December 10, 2026; hosted verification pending on `feat/configured-admin-bootstrap` after `bcc28f0`.
- **Evidence/impact** — The prior reusable workflow had one `build-and-test` job running native tests, frontend installation/Jest/build and API/UI acceptance consecutively. CI explicitly set one Playwright worker, no dependency-cache settings or same-PR cancellation. Independent test layers therefore waited unnecessarily. No hosted speedup or resource-billing estimate is established.
- **Action/resolution** — Split native tests, frontend tests/combined publish and an API/UI acceptance matrix into four independent runners. Keep one worker/zero retries per acceptance job, with separate seeded in-memory hosts and no cross-runner app/data dependency. Run preflight unit checks once in API; install frontend/Chromium only for UI. Cache npm downloads by relevant lockfiles and NuGet packages by OS/job/configuration hashes, retaining install/restore. Cancel superseded PR runs only. Keep the original `build-and-test` job ID as an all-success aggregate. Use distinct artifact names and retain seven-day retention, strict coverage checks and startup-failure logs.
- **Acceptance/verification** — All workflows pass official actionlint **1.7.12**; all **14 embedded Bash commands** pass `bash -n`; both inline Python coverage scripts parse. Review confirms no prerequisite edges between test/build jobs, exactly API/UI matrix entries, `fail-fast: false`, preserved PR `@smoke`/main selection and an always-evaluated aggregate requiring every dependency to succeed. Hosted acceptance still required: both PR/main workflows, cache cold/hit behavior, cancellation of an older same-PR run, failure propagation, artifact contents and actual elapsed-time/runner-minute comparison. Remote branch-protection enforcement was not inspected. Keep this finding pending until that evidence exists.

## Parallel CI implementation reviews · December 10, 2026

Scope: exact staged diff based on `bcc28f0`: reusable workflow, PR caller concurrency, root README, setup/reference and this ledger. Main caller, application/test source, test assertions, selectors, runner versions and local launchers are unchanged. All six review skills applied to this scope; this record does not claim a hosted run, new suite passes or measured runtime reduction. R57 remains open independently.

| Required skill | Outcome |
| --- | --- |
| code-review | Traced both callers, reusable input, four runner instances, job DAG and aggregate failure/skip handling. API/UI own separate seeded hosts; API uses request fixtures and needs no browser/frontend. Stable CI host starts from `todo-backend` to honor the SDK pin and uses owned process-group cleanup; local watch mode is unchanged. Tag/project values travel through environment and quoted Bash arrays. Artifact names are unique per matrix/job. Cache hits never skip install/restore. No additional actionable correctness finding beyond R60; hosted behavior remains unverified. |
| test-review | Existing test/coverage commands and smoke/main scope are preserved; Playwright remains one worker and zero retries in each isolated job. Preflight unit cases execute once in API, matrix failures do not stop sibling diagnostics. All workflow files pass actionlint; Bash syntax/Python parsing checks cover embedded commands. No new application/native/browser test execution claimed for YAML/docs changes, no assertion or skip relaxation. |
| coverage-review | Native and Jest coverage collection, denominator checks and strict coverage artifact publication remain in owning jobs. API+UI project union is unchanged; viewport projects and deferred recovery selections are unchanged. No new measured coverage report. Hosted execution, failure/cancellation paths and report availability remain the smallest valuable acceptance checks under R60. |
| documentation-review | Root README now names split coverage artifacts. Reference documents four parallel runner jobs, one-worker isolation, final result check, caches/install behavior, PR-only cancellation, new artifact names, startup logs, retention and hosted/performance limits. Setup correctly assigns browser OS dependencies to the UI acceptance job. Historical dated review records retain the former artifact names. Paths/commands checked against implementation. |
| test-modernization-skill | Live December 10 official [GitHub jobs](https://docs.github.com/en/actions/how-tos/write-workflows/choose-what-workflows-do/use-jobs), [concurrency](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/control-workflow-concurrency), [setup-node v4 caching](https://github.com/actions/setup-node/blob/v4/README.md), [cache v4](https://github.com/actions/cache/blob/v4/README.md), [artifact v4 naming](https://github.com/actions/upload-artifact/blob/v4/README.md) and [Playwright CI worker guidance](https://playwright.dev/docs/ci#workers) checked. Adopt independent jobs plus caching; retain serial workers per isolated runner; defer additional worker increases/sharding pending measurements. No framework/provider migration or claimed speedup. Rollback is the preceding workflow revision; retain diagnostics if a hosted pilot fails. |
| security-review | `contents: read`, caller triggers and trusted checkout behavior are retained; no new secret, registry, deployment or package-manifest change. Cache only npm/NuGet dependency data, not live hosts, application output or environment files; installs/restores remain authoritative. Untrusted tag input is not interpolated into shell source. Startup log upload is limited to these seeded development hosts; no deployment credentials are supplied and retention remains seven days. Official temporary actionlint download matched its published release checksum; no validator dependency added to the repo. No new dependency scan or R57 remediation claimed. |

| Behavior / risk | Local evidence | Remaining verification |
| --- | --- | --- |
| Layer parallelism / isolated mutable data | Workflow DAG and API/UI project callers inspected; independent runner filesystems/hosts | Hosted runner availability, elapsed time and runner minutes |
| Failure / cancellation propagation | `if: always()` aggregate explicitly requires success from native/frontend/matrix; same-PR concurrency scoped only in PR caller | Hosted failing job and replacement-PR behavior |
| Caching / artifacts / coverage | Relevant lock/config paths, distinct immutable artifact names, owning coverage checks and cleanup inspected; actionlint + shell/Python syntax pass | Hosted cold/hit saves/restores and uploaded report/log contents |

Validation: `/private/tmp/todo-ci-actionlint.log` (zero diagnostics); official validator in a task-owned temporary directory, outside repository dependencies; all 14 embedded shell commands parsed and two Python scripts parsed as syntax only. No services started/stopped, browsers opened, package installs performed or internal-registry audit retried. Source branch remains `feat/configured-admin-bootstrap`. All six review outcomes were rechecked against the exact staged scope before commit; hosted CI and remote branch-protection compatibility remain pending. Commit and push are requested; this record does not assert a completed hosted run.


<a id="r61"></a>
### R61. Watch launcher forwards stray command tokens instead of the seed option

- **Priority/status** — P2; identified and closed locally December 10, 2026 after the reported CI login failure.
- **Evidence/impact** — [Failed PR run 48533958360](https://github.com/ravs788/todo-solution/actions/runs/48533958360) used `bcc28f0`, before parallel CI. The launcher’s `dotnet watch --project ... -- run -- "$@"` forwarded literal `run --` into the application. Inspection of the running process confirmed application arguments `run -- --DevelopmentData:Enabled=true`; the development-data option was not applied, so API readiness succeeded but fixture login returned 401. The previous list-only check validated file discovery, not command forwarding; its earlier positive conclusion was insufficient.
- **Action/resolution** — Use `dotnet watch --project src/TodoBackend.Api run -- "$@"`, allowing watch to parse the `run` command before its argument separator. Normal/seeded wrappers retain quoted application arguments and the backend working directory. The parallel CI workflow independently uses stable `dotnet run` from the SDK-pinned directory with explicit Development environment and seeding.
- **Acceptance/verification** — Actual corrected `run_backend_seeded.sh` host on port 18087 passes both seeded-account preflight logins and the existing API login smoke case (**1 passed**, zero retries). The stable CI startup command independently passes the same verification on port 18088 (**1 passed**, zero retries). Existing tests ran through the repository Playwright CLI wrapper with `--headed`; request-only cases create no browser windows. Test-owned process groups stopped and no listeners remain on either port; the user’s backend/frontend were not restarted. Logs: `/private/tmp/todo-seed-{watch,ci}-{host,playwright}.log`. Hosted rerun remains separate evidence under R60.

## Seeded watch launcher correction reviews · December 10, 2026

Scope: exact staged launcher line and this ledger based on `874bf99`. All six skills rechecked this correction and its caller/CI boundary before commit. The user’s commit/push request includes the already-created parallel CI commit and this follow-up; no force push or history rewrite.

| Required skill | Outcome |
| --- | --- |
| code-review | R61 repaired: command recognized before separator, argument quoting and SDK directory preserved. Normal/seeded callers and CI’s separate stable command inspected; actual seeded host startup verifies the previously missed behavior. No other actionable finding. |
| test-review | Existing seeded preflight and login smoke assertions run against two fresh, isolated hosts; **1 API case passed per startup mode**, zero retries, no test edits or skip changes. Preflight verifies administrator and owner separately. The original hosted failure remains recorded. No broad UI/native rerun needed for one shell argument correction. |
| coverage-review | Runtime coverage now includes the real launcher process tree, seed option application, readiness and authenticated fixture use for both watch and CI startup. Syntax alone was insufficient. No line/branch coverage percentage or full CI success claimed. |
| documentation-review | Earlier watch review explicitly corrected with R61 link; correct command and evidence distinguish list discovery from successful seed/login. Existing user-facing setup commands remain valid. R57 stays open; R60 remains pending hosted verification. |
| test-modernization-skill | Reused live December 10 official dotnet watch help/documentation from this change sequence, checked against installed .NET 10.0.404’s actual child arguments and execution. Retain SDK-native Hot Reload locally and stable hosts in CI. No new dependency or runner update. |
| security-review | Public fixture seeding remains gated by Development plus explicit opt-in; no credential/status/auth bypass, network exposure or production seed default added. Temporary validation binds loopback and uses existing public fixtures; JWTs/passwords are not printed. No internal-registry audit retried or new advisory scan claimed. |

Shell syntax and CRLF-aware staged whitespace checks pass. Cleanup verified both temporary ports have no listeners. No application C# source or current user service state changed. Commit/push does not close R57 or substitute local evidence for hosted CI checks.


<a id="r62"></a>
### R62. Add mutation testing for backend and frontend test effectiveness

- **Priority/status** — P3; requested and closed December 10, 2026 on `feat/mutation-testing` / PR #49. MT01–MT06 complete for the bounded TodoService/completion-guard adoption. Scores remain advisory; tool/report integrity checks are enforced.
- **Evidence/impact** — Original main `9ba5b4e` executed native xUnit, Jest coverage and Playwright API/UI acceptance, with no mutation runner/configuration or mutation baseline in its inspected manifests/workflows. Coverage and passing tests alone do not establish whether assertions detect changes to ownership, session/lifetime or business-rule logic.
- **Plan** — [Mutation testing adoption plan](plans/archive/mutation-testing/mutation-testing-plan.md): MT01 compatibility/baseline, MT02 Stryker.NET pilot, MT03 StrykerJS/Jest pilot, MT04 survivor triage, MT05 optional parallel CI/reporting and MT06 a measured selective-gate decision. Preserve current CI speed by starting outside mandatory PR checks. Native xUnit/VSTest and the frontend’s custom jsdom/Web API environment are explicit compatibility gates; released pins are Stryker.NET 5.2.0 and StrykerJS/Jest runner 10.1.1.
- **Acceptance** — Reproducible, isolated pilots for both layers with known detected mutations, useful survivor triage and versioned scope/results; existing tests/build unaffected; optional CI reports fail clearly on runner/baseline/empty-run errors. Record runtime/cost evidence and the final gate decision without an arbitrary repository-wide score threshold or hidden exclusions. [Initial evidence](plans/archive/mutation-testing/mutation-testing-mt01.md), [survivor triage](plans/archive/mutation-testing/mutation-testing-mt04.md) and [hosted verification](plans/mutation-testing-operations.md#hosted-verification) establish acceptance. Native 52/52 killed; frontend 18 killed and two visible equivalent survivors. Optional workflow 48545647781 and normal smoke workflow 48545647032 pass; both downloaded raw report hashes match provenance. MT06 keeps scores advisory with mandatory integrity checks. Manual/weekly default-branch activation awaits merge; no whole-application score, required score gate or R67 unified reporting implementation is claimed.

## Mutation testing plan documentation review · December 10, 2026

Scope: Markdown-only working changes on `main` at `9ba5b4e`: new mutation plan, documentation index and R62 ledger entry. User requested the review item and plan only; no tools, dependencies, tests, ignore rules or workflows are implemented in this change.

- **test-modernization-skill:** Applied with live official Stryker.NET prerequisites/runner/report guidance, StrykerJS Jest/custom-environment/incremental guidance, upstream runner metadata and mutation-result definitions linked beside recommendations in the plan. Inspected the actual .NET 10/xUnit v3/VSTest project, Node 24/Jest 30 config/custom environment, TodoService/completion-guard source and tests, and parallel CI. Recommend bounded pilots before optional CI and any gate; retain existing test frameworks. Released-version selection, adapter compatibility, scores and performance remain unverified.
- **documentation-review:** Applied to paths, current versus proposed files/commands, milestone dependencies, CI/report ownership and all local links in these three documents. R62 stays open; R57/R60 and historical evidence unchanged. No tests run for documentation changes. Before any Markdown-only commit, recheck the exact staged diff under the repository’s documentation-only exception; this working-tree record does not claim such a commit has occurred.


<a id="r63"></a>
### R63. Mutation tool dependencies introduce public advisories

- **Priority/status** — P2; identified and closed locally December 10, 2026 on `7371526`.
- **Evidence/impact** — Adding StrykerJS core/Jest runner 10.1.1 introduced **5 moderate affected package entries** in the explicit public npm audit. Paths were core → minimatch 10.2.6 and core → typed-rest-client 2.3.1 → qs 6.15.1, with propagated parent entries. These are development tools; no exploit against the app was demonstrated. Before/after logs: `/private/tmp/todo-mutation-js-{audit,audit-final}.json`.
- **Action/resolution** — Scope overrides to Stryker core’s minimatch **11.0.12** and typed-rest-client’s qs **6.17.2**. Preserve existing Jest/glob overrides and browser runtime dependency versions. Inspect named `Minimatch`/`minimatch` and qs.stringify consumers; validate real file selection and actual typed-rest-client query serialization without network calls. Public [matcher](https://github.com/advisories/GHSA-c859-jr93-m5j4) and [query serialization](https://github.com/advisories/GHSA-6pq8-jhm2-2vcw) advisories checked. No forced audit fix or framework downgrade.
- **Acceptance/verification** — Refreshing only the stale nested matcher entry was necessary: ordinary npm install/update retained an invalid 10.2.6 node despite the override. The resulting lockfile/tree resolves the patched pins, clean explicit-public `npm ci` succeeds, public audit **5 → 0**, actual Stryker pilot/zero-selection checks work, full Jest and normal build pass. R57’s additional configured-registry findings remain open; zero public findings is not a complete security certification.

<a id="r64"></a>
### R64. Stryker Babel parser loads incompatible Jest presets

- **Priority/status** — P2; identified and closed locally December 10, 2026 in `7371526`.
- **Evidence/impact** — Stryker’s instrumenter uses Babel 8.0.10 and auto-discovered the frontend’s root Babel 7 presets, failing with `BABEL_VERSION_UNSUPPORTED` before mutation execution. Log: `/private/tmp/todo-mutation-frontend-pilot.log`.
- **Action/resolution** — Rename the unchanged Jest presets to `babel.jest.config.cjs` and select that file explicitly in the existing Jest transform. Keep normal Babel/Jest versions and Vite build unchanged. Resolve the mutation-only environment by absolute path inside the sandbox; symbolic `<rootDir>` was not expanded by the plugin’s generic environment loader in the first retry.
- **Acceptance/verification** — Final hook pilot: 20 mutants, 18 killed/2 survived; fresh-install ordinary Jest **188 passed / 1 existing skip**, normal lint/build passes. No assertion/test skip or application source change. Mutation integration retains the existing Web APIs and mock-reset behavior.

<a id="r65"></a>
### R65. Mutation tools can return success for an invalid pilot

- **Priority/status** — P2; identified and closed locally December 10, 2026 in `7371526`.
- **Evidence/impact** — A deliberate missing-file StrykerJS selection returned tool success and a NaN mutation score with zero mutants. The invalid native VSTest experiment returned success with every known-detectable mutant surviving. Accepting tool exit status alone could falsely pass the compatibility milestone.
- **Action/resolution** — Give each launcher a fresh ignored run directory, preserve tool exit failures and validate exactly one JSON report. Reject missing/empty/unknown/incomplete output and runs containing only invalid/ignored mutants. Each fixed pilot also requires at least one killed known-detectable mutation; this is a compatibility canary, not a general score threshold. Survivors remain advisory. Never reuse an older report to pass a failed run.
- **Acceptance/verification** — Initially nine persisted stdlib regression checks pass (ten after MT05 provenance coverage); deliberate zero-selection frontend launch exits nonzero; applying the canary check to the invalid native all-survived report exits nonzero. Final native/frontend default commands pass with actual kills. Both JSON/HTML reports are isolated from ordinary unit-test coverage/JUnit files. Logs: `/private/tmp/todo-mutation-{report-tests,empty-pilot}.log`.

<a id="r66"></a>
### R66. Native VSTest reports known ownership mutations as surviving

- **Priority/status** — P2; resolved for the bounded scope December 10, 2026 in `7371526`, with hosted validation recorded below. The underlying VSTest/xUnit v3 issue is not fixed upstream by this change.
- **Evidence/impact** — Stryker.NET 5.2.0 with existing xUnit v3/VSTest first failed per-test coverage capture. With coverage optimization off it returned **0 killed / 52 survived**, including `todo.Username != username` and Find’s `&&` → `||`, despite explicit assertions protecting those behaviors. Treat this as invalid compatibility evidence, not a 0% quality score. Primary upstream [issue 3117](https://github.com/stryker-mutator/stryker-net/issues/3117) concerns this runner boundary.
- **Action/resolution** — Explicitly experiment with and select Stryker’s [preview MTP runner](https://stryker-mutator.io/blog/stryker-net-mtp-runner/) **only in the mutation config**, with coverage optimization off and one worker. Keep xUnit packages, standard VSTest adapter/project flags and CI unchanged. The launcher announces preview use and the report canary prevents the all-survived result from passing silently. Recheck preview stability/coverage optimization before broadening adoption.
- **Acceptance/verification** — Two MTP pilot executions detect the known ownership mutants: final **16 killed / 36 survived / 0 timeout**, 52 executed; 33 ignored records in the selected-file report. Standard native Release VSTest still passes **136 tests**. This validates only the bounded Basic/TodoServiceTests scope. Logs: `/private/tmp/todo-mutation-backend-{pilot-retry,mtp-probe,final}.log`, `/private/tmp/todo-mutation-native-baseline.log`.

## Mutation compatibility implementation reviews · December 10, 2026

Scope: working changes on `feat/mutation-testing` based on `9ba5b4e`, carrying the requested plan/index/ledger changes from main: local .NET tool manifest, bounded native/frontend mutation configs and launchers, report validator/tests, frontend dev dependency lockfile and scoped overrides, explicit Jest Babel config rename, sandbox/cache ignore rules, component instructions and MT01 evidence/status. No application C#/React source or CI workflow changes. Native mutation/baseline execution was explicitly authorized. These are working-tree reviews; recheck the exact staged diff before any commit.

| Skill | Outcome |
| --- | --- |
| code-review | Traced manifest/tool discovery under the pinned SDK directory, default Stryker project selection and xUnit test filter, mutation-only preview runner, sandbox environment/Babel resolution, fresh output directories, quoted argument forwarding and report error propagation. R64–R66 repaired for the pilot. Reports require completed valid mutants and a known kill; survivors do not fail an arbitrary score gate. No additional actionable defect found in this scope. |
| test-review | Existing native **136 passed**, Jest **188 passed / 1 existing skip**, final native pilot **16 killed / 36 survived**, frontend pilot **18 killed / 2 survived**, validator **9 passed**. Negative missing-file run and replay of the invalid native report prove false-green rejection. No application assertion weakening, framework migration, test skip/retry changes or native/external-service substitutions. Failed initial compatibility attempts are retained separately. |
| coverage-review | Pilot scopes are Basic TodoService with one fact and completion guard with three hook tests; runtime inspection proves specific ownership/session mutants activate. No combined or whole-system mutation score; native coverage optimization remains off, and surviving/no-coverage counts must not be inferred as ordinary line coverage. Existing Jest coverage inclusion remains unchanged. MT04 will distinguish untested behavior from equivalent mutants; the two frontend survivors remain visible. |
| documentation-review | Plan/index, component READMEs and MT01 evidence identify current versus future commands, exact pins/setup, Python prerequisite, preview status, report paths, selected test/mutator scope, real pass/failure evidence and MT04–MT06 work. Existing normal setup commands remain valid. No hosted mutation run or automatic CI speed preservation claimed; dev dependency install overhead can change. R62 stays open. |
| test-modernization-skill | Live December 10 Stryker.NET prerequisites/configuration/runner issue, StrykerJS Jest/custom-environment/configuration guidance and stable public npm/NuGet metadata checked against the installed 5.2.0/10.1.1 tools. Local experiments rejected VSTest’s invalid result; preview MTP is an explicit bounded exception, not a stable runner claim. Retain normal frameworks/CI, with later survivor triage and optional CI before enforcement. |
| security-review | R63 public advisory paths repaired; exact tool pins and public lockfile sources inspected, clean public npm install/audit succeeds. Normal runtime manifests and application authentication are unchanged. No external dashboard/network mutation target or credentials added; reports/sandboxes/Python cache ignored and logs print counts rather than source/JWTs. New native tool dependency advisories/signature certification were not fully assessed; installation’s skipped-signature message is disclosed in MT01 evidence. No bypass flag or internal-registry retry added. R57 remains open. |

Evidence and remaining acceptance: [MT01 report](plans/archive/mutation-testing/mutation-testing-mt01.md) links final logs and local generated reports. Baseline tests/build validate current behavior; no new browser suite or hosted mutation workflow was run. The initial native tool tree was stopped after coverage failure; all subsequent pilot commands completed. A normal Debug VSTest run without rebuilding after the final native pilot also passed the same 136 cases (`/private/tmp/todo-mutation-native-post-pilot.log`); do not add duplicate runs as new coverage. Existing app services were not restarted. MT01 and bounded MT02/MT03 pilots are implemented locally; MT04–MT06 and overall R62 closure are pending. No commit or push performed.


<a id="r67"></a>
### R67. Provide one entry point for all test reports

- **Tracking** — Follow-up moved to [GitHub issue #62](https://github.com/ravs788/todo-solution/issues/62).
- **Status at review** — P3; open, requested December 10, 2026. The report index and hosted C# and Jest pass-rate cards are available. Allure generation and the manual workflow are implemented locally. Hosted Allure publication and verification from actual failed and retried runner reports remain pending.
- **Evidence/impact** — Native tests produce TRX, Jest produces JUnit XML, Playwright produces HTML/JSON/JUnit, coverage uses separate native/frontend outputs, and the mutation pilots produce Stryker HTML/JSON. Preflight and report-validator checks also need explicit result export. GitHub Actions groups artifacts by run, but there is no unified report landing page. The frontend script’s old Allure report cleanup does not establish an active integration.
- **Proposed action** — Evaluate **Allure Report 3** as the execution-results view within one report hub, with separate coverage summaries/native reports and mutation metrics/Stryker reports. Include backend, Jest, API/UI and tooling checks. Pilot the official [Playwright](https://allurereport.org/docs/playwright/) and [Jest](https://allurereport.org/docs/jest/) integrations against our pinned versions and custom Jest environment. The [xUnit adapter documentation](https://allurereport.org/docs/xunit/) currently lists v2 support; verify a compatible xUnit v3 result-export/import route rather than assuming direct adapter support. Preserve existing frameworks and raw reports. Coverage and mutation metrics must remain distinct from execution pass/fail counts.
- **CI/run ownership** — Add a final reporting job that collects uniquely named artifacts after the parallel jobs, including failed/partial runs. Identify commit, run ID, layer, scope, environment and retries; show missing/not-run results explicitly. Separate manual mutation runs from ordinary PR acceptance and prevent stale or duplicate results from inflating totals. Preserve test-job failures and current parallelism; measure report-generation cost. Provide a local generation/open command and a CI report bundle; decide separately whether an access-controlled hosted URL is needed.
- **Quality dashboard requirement** — Added December 10, 2026: show separate backend/frontend mutation, line-coverage and branch-coverage metrics, each with its latest five runs and historical minimum/maximum across all eligible stored history. Include dates, sample counts, denominators, percentage-point changes and source-run links. Persist compact records beyond seven-day artifact expiry; isolate branch/scope/tool profiles, deduplicate reruns and show invalid/missing/skipped runs as gaps. Existing whole-source fingerprints remain provenance rather than series identities. [Phased dashboard plan](plans/archive/quality-dashboard/quality-dashboard-plan.md) covers QD01–QD05; downloadable artifact delivery and the `quality-history` data branch are implemented and verified on `feat/quality-dashboard` / PR #50. See [completion evidence](../quality-dashboard/VERIFICATION.md).
- **Acceptance** — A single documented entry point exposes all relevant execution results, coverage and mutation reports with drill-down diagnostics. Compatibility pilots reconcile exported counts/statuses, including failures, skips and retries, with the original runners. Missing artifacts cannot look like a successful empty suite. Reports retain source-run provenance and suitable access/retention; external dashboard uploads or new hosting are separate implementation decisions. Historical trends require deliberate history storage and stable test identities. R62 mutation implementation and existing report artifacts remain intact.
- **December 11 follow-up** — The [test report index](TEST_REPORTS.md) links the dashboard, Actions artifacts, and local diagnostics. Reconciled the original TRX and JUnit files for [regression run 48727059368](https://github.com/ravs788/todo-solution/actions/runs/48727059368): C# 140 passed, Jest 188 passed and one skipped. This is a reference case for a future importer. The selected xUnit version is v3 and the direct Allure adapter documents v2, so the pilot still needs a compatible TRX or JUnit route and explicit failure, skip, and retry verification.
- **Local report pilot** — Rendered C# and Jest CI pass-rate cards from that run's artifacts. A headed Playwright check verified 140 C# passes, 188 Jest passes and one skip, plus unavailable counts when the Jest file was absent. The historical Jest file contains 10 repeated case labels across suite elements and omits source-file identity. Counts reconcile by suite occurrence for the local preview. A strict producer should include file identities and report setup errors, proven locally with `JEST_JUNIT_ADD_FILE_ATTRIBUTE=true` and `JEST_JUNIT_REPORT_TEST_SUITE_ERRORS=true` on Jest JUnit 17. The new file-keyed result reconciled to 191 passes and one skip. Missing results, a setup error and an unsupported retry representation became unavailable. Keep legacy results provisional and verify real failing and retried reports before enabling trusted collection. No CI write or Allure integration was performed. [Jest JUnit reporter options](https://github.com/jest-community/jest-junit#configuration)
- **Collector follow-up** — The C# and Jest execution profiles read the existing TRX and JUnit artifacts under the same source run, attempt, artifact and policy checks as the other CI metrics. Only counts enter history. Explicit skips are outside the denominator. Missing or incomplete reports have no score. A read-only replay of run 48727059368 imported 140 C# passes and showed an unavailable legacy Jest result. A headed check verified those two cards and a local file-keyed Jest import of 191 passes and one skip. The focused Python fixtures cover a test failure, setup errors, unsupported retries, duplicate file-keyed identities and an aborted TRX. Hosted imports from the new producers, real failed/retried report verification, and Allure remain pending.
- **Allure follow-up** — Allure 3.34.1 renders normalized results from the existing TRX, file-keyed Jest JUnit, and primary Playwright JSON artifacts. The read-only GitHub import confines selection to one completed default-branch regression attempt and verifies report origin and available archive digest. A real [hosted source run](https://github.com/ravs788/todo-solution/actions/runs/48756341176) reconciled to 444 cases, with 439 passed and five skipped across all four layers. A derived fixture showed one native failure, one broken Jest setup import, four Playwright skips, and one Playwright retry grouped with its final result. The new workflow is available for manual dispatch on the default branch after merge. Actual failed and retried source runs, tooling-only execution results, and hosted Allure publication are separate verification work.
- **Local regeneration** — [The local command](TEST_REPORTS.md#retained-local-runs) builds a fresh standalone Allure report from retained TRX, Jest JUnit and Playwright JSON files. The report gives each source run its own identities and lists excluded inputs in `source.json`. No source files or test-runner configuration are changed by regeneration.
- **Retained Playwright report verification (December 11, 2026)** — Replayed two unmodified, retained runner reports through the local Allure collector in an isolated workspace. The UI run had 178 passes, five skips, and one final failure. The deliberate flaky-gate control had a failed first attempt and passed on retry. The generated Allure report showed 185 cases, 179 passes, five skips, one final failure, and one retry whose final result was counted once as a pass. The input hashes matched the originals. The strict CI importer rejected both historical reports because the reporter version differs from the pinned profile. This verifies the local Playwright path. The hosted workflow and failure/retry evidence for its pinned source profiles remain pending.
- **Automatic CI follow-up** — The report workflow listens for completed default-branch regression attempts, imports the triggering attempt and skips documentation-only runs. Manual backfill remains available. Source jobs and required check names are unchanged. Hosted triggering and artifact publication still need verification on `main`.


## MT01–MT03 checkpoint commit review · December 10, 2026

Exact staged scope: all mutation compatibility tooling/configuration, dependency pins/lockfile, Babel config isolation, report-validator regression tests, generated-output ignores, component docs, mutation plan/evidence and ledger changes on `feat/mutation-testing` at `9ba5b4e`. Includes the requested R67 proposal only; unified reporting is not implemented. Reused verification below matches the unchanged code/assertions from the local pilot work.

| Skill | Staged outcome |
| --- | --- |
| code-review | Tool/wrapper discovery, SDK/Node selection, mutation-only MTP, sandbox/compiler isolation and fresh report handling rechecked. R64–R66 resolved for the selected pilot. No additional defect. |
| test-review | Reused matching native 136 passes, Jest 188 passes/1 skip, validator 9 passes and final mutation runs; negative/canary failures retained. No assertions weakened. |
| coverage-review | Reused selected native 16 killed/36 survived and frontend 18 killed/2 survived; scope and preview limits explicit. No whole-application score or extra coverage from repeated runs. |
| documentation-review | Current paths, commands, statuses and R67’s proposal-only boundary rechecked. MT04–MT06 and R62 remain pending at this checkpoint. |
| test-modernization-skill | Live official Stryker/.NET/GitHub guidance from this change sequence rechecked against exact pins and local execution. No framework migration or CI enforcement implied. |
| security-review | Reused clean public npm install/audit and actual dependency-consumer checks. No secret/dashboard upload or internal-registry retry. R57 and native signature/advisory limitations remain explicit. |

CRLF-aware staged whitespace passes. Commit is a recovery checkpoint before survivor triage and optional hosted workflow validation; it does not close R62 or claim mutation CI success.


<a id="r68"></a>
### R68. Reorder test misses the intermediate persisted order

- **Priority/status** — P3; identified and closed locally December 10, 2026.
- **Evidence/impact** — Removing the reindex loop/body survived existing reorder tests: they checked the returned transformed list and later restored the original order without reading the full reversal from storage. Incorrect persisted order could therefore escape this test.
- **Action/resolution** — Read back the complete reversal through a new HTTP GET before another reorder, checking IDs and contiguous positions. Production ordering code is unchanged.
- **Acceptance/verification** — Focused native tests pass; Basic mutants 251/253 are killed in the final native mutation report. Full native suite passes 137 tests. See [MT04 triage](plans/archive/mutation-testing/mutation-testing-mt04.md).

<a id="r69"></a>
### R69. Completed creation and explicit metadata updates lack persistence assertions

- **Priority/status** — P3; identified and closed locally December 10, 2026.
- **Evidence/impact** — Mutants forcing completed creation false, retaining previous activity/end-date values and removing priority updates survived the relevant existing test selection. Response/status assertions did not protect those persisted fields sufficiently.
- **Action/resolution** — Add one service behavior fact that creates a completed release task, changes explicit activity/end-date/priority values, then reads the stored record without tracking and verifies the changed fields and preserved title/completion.
- **Acceptance/verification** — Full native suite 137 passes; all six corresponding Basic mutants are killed. Including existing HTTP/reorder/tag tests resolves selection omissions without duplicate cases. No product code change or assertion weakening. See [MT04 triage](plans/archive/mutation-testing/mutation-testing-mt04.md).

## MT04 survivor triage commit review · December 10, 2026

Exact staged scope based on `7371526`: TodoServiceTests/ReorderTests assertions, expanded mutation test selection, MT04 triage/decision document and this ledger. Reporting/workflow changes are separate unstaged work; raw mutation assertions match this staged C# scope. R62 stays open until optional CI validation completes.

| Skill | Outcome |
| --- | --- |
| code-review | No production C# change. New read-after-reorder protects storage, not an in-memory response; direct service updates are re-read without tracking. Test factories/data remain isolated. R68/R69 resolved. |
| test-review | Six focused native cases and full 137-case suite pass. Existing HTTP/tag/reorder tests reused; one behavioral fact added. All 36 original native survivors matched by ID/replacement and killed; frontend two equivalent candidates reviewed with coverage filtering off as well. |
| coverage-review | Final 21-case native selection kills 52/52 executed Basic mutants; 33 ignored records are separate. Frontend remains 18/20 with visible equivalents. No whole-project score, operator exclusion or combined percentage. |
| documentation-review | MT04 records every original survivor group, new test rationale, raw evidence and advisory enforcement decision; hosted verification is still pending. |
| test-modernization-skill | Current Stryker runner/configuration guidance and pinned 5.2.0/10.1.1 behavior reviewed; prefer existing relevant tests and observable persistence assertions over score-only checks. Retain preview isolation and advisory policy. |
| security-review | Auth/owner production controls and fixtures unchanged; synthetic release identity used. No secret, dependency or external delivery change; no new advisory scan claimed. |

Evidence: `/private/tmp/todo-mutation-mt04-{existing-tests,final,targeted,frontend-triage}.log`, `/private/tmp/todo-mutation-adoption-native-baseline.log`. Changes reviewed against exact staged scope; regular CI remains unchanged. Commit this related milestone before the optional workflow.


## MT05 optional CI and report provenance commit review · December 10, 2026

Exact staged scope based on `03b6821`: separate mutation workflow; checker provenance/summary and its regression test; wrapper invocation hashes; Python import-cache ignore; component READMEs, reference/index, plan status and operational instructions. No production source, dependency version or normal PR workflow change. R62 remains open pending hosted execution.

| Required skill | Outcome |
| --- | --- |
| code-review | Traced dispatch/label/schedule conditions, independent jobs, Bash pipefail through tee, tool restore/SDK/Node selection, always-upload diagnostics and fresh run directories. Provenance hashes current component/shared inputs and raw report; no cached mutation result can pass as current. Staged diff and surrounding wrappers/configs inspected; no additional defect found. |
| test-review | Ten stdlib regression checks pass, including actual CLI negative paths and mocked provenance/CI summary output; real final native/frontend runs exercise metadata output. No weakening of C#/Jest assertions; reuse matching 137 native passes and selected 52/52 native, 18/20 frontend mutation evidence. Import-generated Python cache is ignored alongside existing test cache. |
| coverage-review | Guard scenarios include absent/ambiguous/empty/incomplete/invalid-only/all-survived output and a valid survivor-bearing report. Provenance asserts identity/counts/runtime/hash shape and unavailable test inventory as null. Static trigger/layer mapping and actionlint pass; hosted trigger/artifact verification pending. No measured line/branch or whole-application mutation claim. |
| documentation-review | Verified setup, local commands, artifact names/retention, opt-in label, manual default-branch prerequisite, Sunday UTC/IST schedule, preview limitation and advisory gate decision against staged workflow/config. MT05 hosted status remains pending; R67 and R57 stay separate. |
| test-modernization-skill | December 10 live official [GitHub event documentation](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows), [token guidance](https://docs.github.com/en/actions/tutorials/authenticate-with-github_token) and [Stryker.NET configuration](https://stryker-mutator.io/docs/stryker-net/configuration/) checked. Retain pinned runners, one worker/layer, bounded full scope and dependency-only caches; defer changed-code/score gate per MT06 rationale. |
| security-review | Read-only workflow token, ordinary pull_request rather than privileged target execution, no secret/environment dump or external dashboard upload, source-bearing artifacts retained seven days. PR title/body are not interpolated into shell commands. Raw CLI args are hashed rather than stored in metadata. No dependency/identity/runtime policy change; reuse matching public audit evidence with R57/NuGet signature limitations retained. No new actionable finding in this scope. |

Validation: 10 report checks; Bash syntax; actionlint 1.7.12; CRLF-aware exact-staged whitespace. Native test execution authorization persists. Hosted validation will use an opted-in draft PR without merging or changing required checks.


## Mutation adoption completion review · December 10, 2026

Exact staged scope: Markdown-only plan/status, triage, operations, CI reference and this ledger, based on `86e5f93`. The documentation-only exception applies; documentation-review is required. Source, tests, configs, dependencies and workflows are unchanged from the tested PR head.

- **documentation-review:** Checked status/acceptance against hosted mutation run 48545647781 and smoke run 48545647032, both successful. Independently downloaded both mutation artifacts and verified HTML/JSON existence, counts, selected test inventory, tested clean merge commit and raw report SHA-256. Frontend survivor replacements match the documented pair. Recorded per-layer duration, summed occupancy versus workflow elapsed time, cold native cache and billing/memory/whole-project limits. Local link targets resolve; exact-staged CRLF-aware whitespace passes.
- **Completion:** R62 closes for bounded adoption; MT01–MT06 complete, with advisory scores and required run integrity. R68/R69 test fixes are committed in `03b6821`; local tooling in `7371526`; optional CI/provenance in `86e5f93`. R57 remains open, R60 retains its separate historical verification status, and R67 unified reporting remains open. Six-skill implementation reviews remain in their respective commits; no unrelated finding is closed.
- **Limits:** Stryker.NET mutation-only MTP is preview; ordinary VSTest remains unchanged. Manual/weekly default-branch triggers require merge and are not claimed executed. Existing browser CI result is smoke only. Normal test evidence is native 137, Jest 188/one existing skip, API one and UI one; no repeated local UI run or changes to user development services.


## Quality dashboard requirements documentation review · December 10, 2026

Exact staged scope: Markdown-only changes on `feat/mutation-testing` at `fcee1d0`: extend existing R67 with five-run trends and historical extrema, add the phased quality-dashboard plan, and link it from the documentation index. No test, app, dependency, workflow, history branch or hosting configuration changed. R62 remains closed and R67 remains open.

- **documentation-review:** Applied to current native Cobertura artifact, Jest JSON summary/config, Stryker counts/provenance/checker, workflow artifact names/retention and existing R67 acceptance. Verified linked local paths. Live official GitHub artifact storage, Stryker score definitions and Allure 3 history guidance are linked beside applicable claims. The plan distinguishes proposed persistence/publishing and metric exports from implemented mutation reports; explicitly separates compatible series identity from per-run source fingerprints and min/max history from the five-run display window. No runtime tests needed for documentation; future implementation evidence is not claimed. Hosting choice remains pending.

Commit verification: the Markdown-only exception applies; documentation-review is the only required skill. Rechecked the exact staged plan/index/ledger against current workflow artifact paths and report formats, and clarified that the five-run window uses one authoritative completed attempt per run. Local link targets and CRLF-aware staged whitespace pass. No additional actionable finding; R67 remains a proposal, and no runtime tests are needed for this documentation-only commit.


<a id="r70"></a>
### R70. Coverage XML encoding can bypass declaration prechecks

- **Priority/status** — P3; identified and closed during QD01 implementation, December 10, 2026, `feat/quality-dashboard` (this change).
- **Evidence/impact** — The initial uncommitted collector checked raw bytes for DTD/entity declarations before passing bytes to ElementTree. UTF-16 XML would not match those ASCII byte patterns, so the promised declaration rejection did not cover every accepted encoding. No exploit or external access was demonstrated; report input remains bounded to 20 MiB.
- **Action/resolution** — Decode as UTF-8 (optional BOM) first, reject NUL/DTD/entity declarations, then parse the decoded text. Accept one explicit report file, with no network fetching or directory aggregation.
- **Acceptance/verification** — Focused tests reject DTD/entity input and UTF-16 input, while an ordinary Cobertura report imports correctly. Real CI coverage imports reconcile without changing application reports. Unsupported encodings fail before XML parsing.

## QD01 metric collector commit review · December 10, 2026

Exact staged scope based on main `20b3043`: `quality-dashboard/profiles.json`/README, `sh-scripts/quality_metrics.py`, its focused regression tests, plan status and this ledger. No app code, dependency, workflow or hosting change. User explicitly authorized focused Python tests and headed UI checks. UI implementation is QD02; not claimed exercised in this commit.

| Required skill | Outcome |
| --- | --- |
| code-review | Traced explicit input/context/profile selection, count-driven ratios, mutation summary/digest/run/commit reconciliation, failure propagation, immutable attempt identities and atomic local writes. Identical imports replay safely; conflicts fail. Concurrent publisher/remote identity verification remains QD03; no claim of automatic historical durability. R70 fixed during implementation. |
| test-review | 17 focused cases pass: coverage count versus percentage mismatch, zero/bad/bool counts, XML/JSON rejection, mutation status and provenance failures, gap states, older extrema beyond five runs, rerun supersession, idempotence/conflicts, scope boundaries, timezone ordering and round-trip writes. Fixtures are isolated temporary synthetic reports; no application suites rerun. |
| coverage-review | Behavior matrix is represented by the focused cases above; authentic CLI imports reconcile backend lines 732/892, branches 270/438; frontend lines 895/1062, branches 581/821; native mutation 52/52 and frontend 18/20. These are historical PR #49 source metrics, not new Python code coverage or five real dashboard runs. No measured collector line/branch percentage claimed. |
| documentation-review | Component commands/context shapes, exact single-report inputs, profile ownership, source-versus-series identity, null gaps, supported schemas and local writer limits checked against code. Plan marks QD01 local completion only; R67 remains open. No committed authentic reports/history payloads. |
| test-modernization-skill | Live December 10 official [Stryker metric definitions](https://stryker-mutator.io/docs/mutation-testing-elements/mutant-states-and-metrics/), [Python XML guidance](https://docs.python.org/3/library/xml.html#xml-security) and [atomic replace API](https://docs.python.org/3/library/os.html#os.replace) checked; current Python 3.14.8 used, code uses stable stdlib APIs and documents 3.10+. Retain frameworks/dependencies and reuse existing reports instead of rerunning expensive application suites. Privileged publisher and large-history storage remain staged work. |
| security-review | R70 resolved. Inputs bounded, duplicate JSON/nonfinite scores and malformed hashes rejected; entity/DTD input unsupported. No eval, shell, report-driven URL fetching, secret handling, third-party dependency or workflow permission change. Caller-supplied coverage context is explicitly unauthenticated until trusted CI export. Source-bearing artifacts downloaded only to local temporary storage; compact exports remain ignored. No new dependency advisory scan needed; R57 unchanged. |

Authentic source: mutation workflow 48545647781 and normal workflow 48545647032, clean tested PR merge `faa95244eb42f69bc9ce17b83672672aa5e0e995`. Native Cobertura duplicate copies have the same SHA-256; one verified copy selected. Six exported records and merged history are in ignored `artifacts/quality-dashboard/`. Source commit and context verified against saved workflow checkout logs. Exact staged whitespace and local documentation links checked before commit.


<a id="r71"></a>
### R71. Dashboard formatting damages the UTC timestamp label

- **Priority/status** — P3; identified and fixed during QD02 headed verification, December 10, 2026, `feat/quality-dashboard` (this change).
- **Evidence/impact** — The initial renderer replaced every letter T after appending UTC, displaying “U C” in timestamps. The values were UTC but the displayed timezone label was damaged.
- **Action/resolution** — Normalize the timestamp, then format it with an explicit UTC suffix. Preserve input timezone conversion and avoid global substitutions.
- **Acceptance/verification** — The focused regression checks both Z and +05:30 inputs against the same intact UTC output. Headed table checks confirm UTC remains visible; light/dark screenshots were inspected.

## QD02 local dashboard commit review · December 10, 2026

Exact staged scope based on `53c4145`: offline renderer, HTML/CSS/JavaScript assets, synthetic browser fixtures and reusable headed CLI checks, UTC regression, component instructions, documentation index, plan status and this ledger. Includes the focused R72 comparison-key repair in the collector and its regression test; profiles, app/runtime dependencies, existing workflows and services unchanged. No push or deployment in this milestone.

| Required skill | Outcome |
| --- | --- |
| code-review | Traced validation before render, five-run versus all-history calculations, single-pass escaped template expansion, default-ref/filter behavior, accessible tables/charts, theme persistence fallback and output/history overwrite guard. Charts break across gaps. No report-driven script/URL loading. R71/R72 resolved. Descriptive scope text is excluded from stable series identity; the latest description is displayed without dropping older records. Local snapshot regeneration is explicit; concurrent CI publication is not implemented. |
| test-review | All 19 focused Python checks pass (18 collector/history plus UTC regression), including descriptive scope edits preserving historical extrema. Headed Playwright CLI checks pass for extrema outside the window, latest rerun/gap, combined and no-match filters, ref/profile separation, chart gap segments, theme persistence/table typography, keyboard toggle, mobile overflow, escaped hostile text and empty history. Exact text-label selection in the initial check did not match implicit select labels; corrected to the observed accessible combobox roles and bounded 5-second waits, then reran successfully. No product assertion weakened. |
| coverage-review | Real imported UI verifies all six percentages and one genuine run/series; synthetic history independently exercises seven runs with a superseded attempt and older extrema. Date regression covers UTC and offset inputs. Desktop 1440 and mobile 390 widths checked in headed Chrome; no additional viewport/browser or new measured line-coverage claim. QD03 durable concurrent histories and QD05 hosted behavior remain unverified and open. |
| documentation-review | Collector/render commands, local server scope, snapshot regeneration, no-CDN packaging, synthetic fixture isolation, owned browser cleanup and milestone statuses checked against staged implementation. R67 stays open for broader integration. Raw artifact availability/expiry checks are explicitly future work; current links go to source run attempts. No automatic history/publishing or five genuine runs claimed. |
| test-modernization-skill | Live December 10 official [CSP script hashes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Content-Security-Policy/script-src), [textContent](https://developer.mozilla.org/en-US/docs/Web/API/Node/textContent) and prior Stryker/Python guidance checked. Use stdlib parsing, static offline assets, semantic controls/table fallbacks and existing Playwright CLI rather than a new frontend/test framework. Retain phased CI/storage work; no current required pipeline cost added. |
| security-review | Strict validated input feeds escaped text/attributes, fixed assets and a single-pass template; SHA-256 CSP permits only bundled CSS/JS, with no data fetching/eval/innerHTML. Links are constructed under GitHub from validated repository/run identities and use noopener. Hostile ref/reason payloads create no img/script nodes or executed marker in headed Chrome. No dependencies, CI token changes, raw source reports, new secrets or public deployment. No new actionable issue after R71/R72; no broad security certification or advisory scan claimed. |

Evidence: authentic source runs 48545647032/48545647781, six-series local `artifacts/quality-dashboard/index.html`; inspected `dashboard-light.png` and `dashboard-dark.png`; reusable synthetic fixtures in separate `ui-fixtures/`. Real view had zero browser console errors/warnings. CLI file URLs were blocked; verification used an owned temporary loopback host. Dashboard-owned browser closed and unrelated session preserved; host stopped after checks. Staged whitespace and local documentation links pass. QD01/QD02 are local milestones; QD03–QD05 and R67 remain open.


<a id="r72"></a>
### R72. Descriptive scope edits reset metric history

- **Priority/status** — P3; identified and closed in final QD02 review, December 10, 2026, `feat/quality-dashboard` (this change).
- **Evidence/impact** — QD01 serialized the entire series metadata as its comparison key, including human-readable scope wording. Clarifying that description without changing the policy ID could split a compatible series and make its historical min/max appear to restart.
- **Action/resolution** — Keep repository/ref/environment, layer/metric, explicit profile, suite and tool/version in identity; exclude only the descriptive scope label. Display the latest run’s description while retaining all compatible history. Profile/version changes still create separate series; conflicting exports for an immutable attempt still fail.
- **Acceptance/verification** — A focused regression imports two runs differing only in description and verifies one series per metric, two runs and preserved 80%/90% extrema. Existing policy-boundary and immutable-conflict cases still pass. Full focused set: 19 checks. The rendered real-data values and control/assets remain unchanged; prior headed UI evidence is reused for those matching behaviors.


<a id="r73"></a>
### R73. Bash and batch entry points are incomplete and drifted

- **Priority/status** — P3; implemented December 10, 2026 on `feat/quality-dashboard`; Windows runtime verification pending. Bash/browser/build checks pass. Runtime parity is not inferred from file existence.
- **Evidence/impact** — Five existing shell launchers had no batch equivalents: Node selection, VS Code startup, combined publishing and both mutation pilots. Existing Windows frontend startup installed packages implicitly and bypassed the Node pin; backend used plain run instead of watch; all-tests always launched browser checks; Playwright did not consume the backend selector consistently. The new dashboard also needed paired launchers. Windows PowerShell’s handling of empty environment values could retain a saved development API target in a published bundle.
- **Action/resolution** — Add same-name batch counterparts for all launchers, shared dashboard serving and Windows mutation helpers, PowerShell helpers for publishing/Playwright arguments, and a 16-pair JSON/documented inventory checked in CI. Align existing startup/test choices. Both publishing paths set an explicit same-origin build marker; normal API configuration remains conditional on that marker. Normalize map paths to forward slashes on both platforms. Dashboard binding remains loopback-only, serving its site subdirectory.
- **Acceptance/verification** — Exact 16-pair inventory, all Bash syntax, changed Python ASTs and actionlint pass. Launching from another directory with a spaced history path and port 0 works; headed Chrome verifies six cards, filters and raw-history 404. Frontend lint/build succeeds with a conflicting explicit API URL absent from output (55 existing lint warnings, zero errors). Owned browser/server cleaned up. Windows cmd/PowerShell startup, argument forwarding, mutation execution and publishing require a Windows environment and remain unexecuted; no execution-policy bypass added.

## Paired launcher implementation review · December 10, 2026

Exact staged scope based on `4b0907d`: paired dashboard/mapping launchers and helper Python, missing batch entry points, Windows publishing/Playwright helpers, existing batch behavior alignment, mutation metadata OS selection, same-origin Vite/publish marker, inventory/CI check and documentation/ledger. No new dependency or public hosting. This is a QD02 tooling follow-up, not QD03 durable history implementation.

| Required skill | Outcome |
| --- | --- |
| code-review | Traced root/caller paths, quoted dashboard/history forwarding, loopback/port lifecycle, all 16 wrapper mappings, Node/SDK selection, consumed backend selector and exit status propagation. Publishing checks a fresh destination, builds in owned temporary storage and restores environment/cleans staging. Windows mutation helpers preserve fresh directories, tool failures, canary checks and invocation hashes; metadata avoids requiring Bash on Windows. R73 implementation recorded with runtime limit. |
| test-review | Headed CLI execution verifies the actual Bash launcher from `/private/tmp`, history path with spaces, ephemeral port, six real series, live filters and history 404. Test-owned browser closed and unrelated session preserved; Ctrl+C stops owned server normally. No app/native mutation suites rerun for wrapper changes. Windows command/PowerShell execution unavailable; no Windows pass claim. Initial combined verification used the temporary directory before relative edits and failed without editing files; corrected explicit working directories and reran successfully. |
| coverage-review | Static inventory covers every current .sh/.bat pair in both directions; Bash syntax checked individually, changed Python AST parsed, workflow actionlint passes. Built frontend with explicit conflicting API setting and same-origin marker; sentinel absent from bundle. Windows argument/policy/SDK scenarios are unmeasured and tracked in R73; no application line/branch coverage gain claimed. |
| documentation-review | Script table and machine map match current files, launcher examples/options and Python/PowerShell prerequisites. Component/index links resolve. Distinguishes direct renderer versus regenerative server, platform helpers versus launchers, static inventory versus runtime verification, local-only serving versus production and CI history. QD03–QD05/R67 remain open. |
| test-modernization-skill | Live December 10 official [Windows call semantics](https://learn.microsoft.com/en-us/windows-server/administration/windows-commands/call), [PowerShell environment behavior](https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.core/about/about_environment_variables?view=powershell-7.5) and [Python local HTTP server](https://docs.python.org/3/library/http.server.html) checked. Use existing runtimes/helpers, preserve one-time dependency setup and bounded mutation reporting; add a lightweight static inventory check instead of a new test framework. Python 3.14.8 used locally; Windows PowerShell 5.1+ runtime remains unverified. |
| security-review | Dashboard binds 127.0.0.1, serves generated site instead of the raw artifact root and retains the renderer CSP. No privileged publisher/token permission, secret dump, external report upload or new dependency. PowerShell does not bypass execution policy; cleanup targets only its generated temporary staging path. Windows native command quoting reviewed statically for ordinary quoted paths; edge-case shell metacharacters/signing policies not executed. Same-origin marker exposes no additional environment values. No security certification or new advisory scan claimed; R57 remains open. |

CRLF-aware staged whitespace and local documentation links checked. R73 remains in verification-pending until a Windows runtime exercises the native batch/PowerShell paths. Current requested launcher/mapping implementation is complete; do not close that residual verification item merely because the inventory is green.


## Completed plan archive review · December 10, 2026

Exact staged scope based on `392dec0`: move 11 completed UI modernization plan/evidence documents into `docs/plans/archive/ui-modernization/` and three completed mutation adoption plan/evidence documents into `docs/plans/archive/mutation-testing/`; add active/archive indexes and archive notices; repair incoming/internal relative Markdown links in component READMEs, the documentation index, operations, undo/redo design and this ledger. Markdown-only exception applies; documentation-review is the only required skill.

- **documentation-review:** Completion verified from U01–U10 and MT01–MT06 final plan/status/evidence. Original dates, checkpoint results, verification limits and headings/anchors retained; early evidence’s then-pending language remains historical. Mutation operations stays active. Quality dashboard QD03–QD05 and C11 recovery remain pending/deferred, so those plans stay outside the archive. No review finding is closed by document movement.
- **Verification:** All 313 relative Markdown file targets across tracked/untracked repository documentation resolve after the moves. Reviewed rename detection and exact staged diff, including relocated documents’ source/design/workflow links and current operational-guide notices. Existing plain-text historical paths in old review records are retained as historical scope, not rewritten as current commands. CRLF-aware staged whitespace passes. No source/configuration/runtime/test change; no application suites needed or run.

Completed-plan navigation is now available through `docs/plans/README.md` and `docs/plans/archive/README.md`. The archive policy keeps active/partially completed plans and operational guidance separate from completed initiative records. R57/R60/R67/R73 retain their existing statuses.


<a id="r74"></a>
### R74. Dynamic run titles are mistaken for workflow identity

- **Priority/status** — P3; found and closed during QD03 implementation, December 10, 2026.
- **Evidence/impact** — A real mutation import returned “Unsupported source workflow”: the run API's name was the configured dynamic “Mutation tests (both)” title, rather than the registered “Optional Mutation Tests” workflow name. Strictly comparing those fields rejected a legitimate completed source.
- **Action/resolution** — Resolve workflow_id against the workflow registry and compare its exact reviewed path/name. Keep dynamic run display titles out of the trust decision.
- **Acceptance/verification** — Focused regression accepts a different display title while retaining registry/path/origin gates; genuine coverage/mutation imports reconcile six metrics.

<a id="r75"></a>
### R75. Unrelated large logs reject a valid CI report

- **Priority/status** — P3; found and closed during QD03 implementation, December 10, 2026.
- **Evidence/impact** — The initial all-member decompressed-size guard rejected a real Stryker backend artifact because diagnostic members exceeded the report limit, even though the selected mutation JSON/summary were bounded and valid.
- **Action/resolution** — Keep compressed/API/member-count/path limits, but decompress only selected report members, with a combined 20 MiB selected-report bound. Never extract or execute other members.
- **Acceptance/verification** — Regression proves a large unselected member is ignored and oversized selected data is rejected. The authentic backend artifact imports and its archive/report digests match.

## QD03 CI collection and history commit review · December 10, 2026

Exact staged scope based on `e552e13`: bounded GitHub collector/publisher, reviewed profile fingerprints, optional CI provenance fields and stable-policy merge guard, focused tests, separate read-only preview/trusted publisher workflow, CI guide, plan status and this ledger. No app dependencies, normal required pipeline or test assertions changed. User’s focused Python dashboard-testing exception applies.

| Required skill | Outcome |
| --- | --- |
| code-review | Traced completed-source workflow/attempt/job/artifact validation, selective archive reads, policy checks, explicit gaps and error propagation. History uses orphan data branch, immutable attempt merge, non-force ref updates and bounded re-read/re-merge retries; 404 ref alone initializes empty storage. No pending-event-cancelling global queue. R74/R75 fixed. Real write/replay and hosted execution remain QD05 acceptance. |
| test-review | 38 focused Python checks pass, including source rejection, stale attempt/expired/skipped/partial layer gaps, archive digest/origin/policy errors, malformed XML, unsafe paths, selected decompression limits, CAS conflict preserving both writers, idempotent replay, corrupt history and PR write rejection. Genuine read-only runs 48560755312/48568880988 produce six correct metrics with no issues. No fake history is published. |
| coverage-review | Source/runtime boundaries and concurrency modeled with deterministic test doubles; no native test or whole-application coverage gain claimed. Real source numbers remain separately attributed. Data-branch permissions and hosted job activation are not yet executed; QD05 remains pending. |
| documentation-review | CI guide/plan match default-branch-only durable policy, read-only PR baseline preview, artifact/branch names, size/retry limits, unknown historical runtime details, manual backfill and merge activation prerequisite. No permanent web hosting or pass-rate/Allure claim. |
| test-modernization-skill | December 10 live official GitHub [workflow_run](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#workflow_run), [non-force refs](https://docs.github.com/en/rest/git/refs#update-a-reference) and [artifact API](https://docs.github.com/en/rest/actions/artifacts#download-an-artifact) checked. Preserve existing report-producing jobs and parallelism; read existing artifacts instead of rerunning suites; use explicit CAS rather than a queue with replaceable pending work. |
| security-review | Only trusted default-branch publisher job receives contents write. Python independently rejects PR CI writer contexts and foreign/default-ref source mismatches. gh handles auth/redirects with fixed github.com endpoints; credentials never printed/passed as args. Artifacts are bounded data, not executable source; no extraction/eval. History branch stores compact validated metrics only, and no force update/application branch modification is permitted. No dependency or new hosting change. |

Actionlint, focused tests and exact-staged whitespace checked. R67 stays open for execution reporting and later dashboard verification; R73 Windows verification remains pending. Default-branch workflow activation awaits merge and is not claimed executed by this commit.


<a id="r76"></a>
### R76. Expired source artifacts invalidate retained scores on replay

- **Priority/status** — P3; identified and closed during QD04/QD05 preparation, December 10, 2026.
- **Evidence/impact** — The first collector rebuilt each selected run from raw artifacts before reading durable history. After artifact expiry it would generate unavailable records for a previously valid immutable attempt, then fail merge with the retained score. Viewing/history retention would depend on short-lived raw artifacts.
- **Action/resolution** — Read validated durable history first. Reuse complete retained attempts after checking the completed source identity; only fetch artifacts for new attempts. A genuine rerun still supplies its own new authoritative records. Keep invalid historical records explicit; never silently repair their scores in place.
- **Acceptance/verification** — Focused regression marks raw artifacts expired and prohibits downloader use; replay retains valid numerical history. Actual replay preserves data commit `419f31c33f591b7ab1146bf3dc116bc2c2b2252f` without a new commit. End-to-end expired-artifact presentation is checked in the headed renderer suite.

## QD04 dashboard delivery commit review · December 10, 2026

Exact staged scope based on `c3f92be`: source freshness/expiry/runtime labels and direct artifact links, paired read-only sync wrappers and mapping/docs, synced-history viewer preference, R76 retained-attempt replay fix and tests, plan/ledger. Existing workflow already uploads the self-contained dashboard bundle and summary; hosted verification remains QD05. No new dependency or public web deployment.

| Required skill | Outcome |
| --- | --- |
| code-review | Traced sync origin inference/argument forwarding, explicit persist opt-in, local fallback without deleting earlier imports, recorded versus live expiry and safe source links. R76 prevents raw retention from invalidating durable history; new attempts and policy/version boundaries remain separate. Rendering labels never change stored scores. |
| test-review | 41 focused Python checks pass, including retained replay after expiry, source-retention labels, unknown local retention and UTC conversion. Added headed expiry case to reusable UI checks; complete headed verification is part of QD05 before final closure. Actual GitHub append created six validated records and a subsequent identical replay is a no-op. No application suites rerun for viewing. |
| coverage-review | Real main coverage/mutation source reports reconcile all six metrics; history branch exists independently of raw retention. Expiry computation/staleness and replay tested deterministically. Native Windows wrappers remain statically reviewed/unexecuted under R73. Hosted download and independent-run readback remain QD05. |
| documentation-review | Local sync/view and Actions download instructions match output paths and read-only defaults; eight-day snapshot-age indicator and recorded retention semantics explicit. PR previews are default-branch snapshots, not PR quality claims. Pass-rate/Allure integration stays separate under R67. |
| test-modernization-skill | Reuse verified GitHub artifacts/ref guidance from QD03; bounded offline HTML, durable numerical records and freshness diagnostics fit separate source schedules without new runtimes/frameworks. Existing pinned Playwright CLI remains the headed UI runner; no test-suite duplication or required score gate introduced. |
| security-review | Origin inference accepts only GitHub HTTPS/SSH formats and the API client validates the repository. gh auth remains outside arguments/output, viewing is read-only, and only explicit persist writes the fixed data branch. Artifact/run links are constructed from validated identities and renderer escaping/CSP remain intact. No external hosting/credentials/dependencies changed. |

Script inventory now has 17 paired Bash/batch entry points, including sync. Focused checks and static syntax/whitespace verified; complete hosted/browser acceptance evidence will be recorded in QD05 rather than claimed at this checkpoint.


## QD05 completion and archive documentation review · December 10, 2026

Exact staged scope based on `4f26350`: quality-dashboard completion evidence, current usage/CI guide statuses, archive the completed QD01–QD05 plan, active/archive/documentation indexes, incoming relative links and this ledger. Markdown-only exception applies; documentation-review is required. Collector, tests, profiles, scripts, renderer and workflow code remain identical to the verified source.

- **documentation-review:** Reconciled actual source runs, data-branch commits and replay/concurrency outputs with the verification document. Hosted Quality Dashboard run 48572454848 passes 41 checks and read-only preview; downloaded four-file bundle history exactly matches its pinned durable Git blob. Source run 48571330934 provides a genuine skipped layer; two overlapping later collectors preserve both independent sources. Normal smoke 48572454919 passes 137 native, 188 Jest/one existing skip, API one and UI one. Headed fixture and downloaded-bundle checks pass; inspected the dark screenshot and closed owned browser/servers. No main automatic trigger or CI-token writer execution claimed before merge.
- **Completion:** QD01–QD05 are complete for coverage/mutation metrics, with the operational merge-activation limit explicit. Completed plan archived under `docs/plans/archive/quality-dashboard/`; live usage/CI/verification stay under `quality-dashboard/`. R67 remains open for execution/pass-rate/Allure integration, R73 for Windows runtime validation, and R57/R60 keep their existing independent statuses. No tests/results are relabelled by archiving.
- **Verification limits:** Four genuine mutation runs/layer and one coverage run exist; synthetic seven-run cases independently prove the five-run window and older extrema. Raw expiry is simulated in deterministic replay/UI tests, not by waiting seven days. Local authenticated GitHub API writes and hosted read-only permissions were exercised; the default-branch CI writer activates after merge. No permanently hosted website is added.

All relative Markdown file targets resolve after archiving; headings/anchors remain stable and exact-staged whitespace passes. No application tests rerun for these documentation-only edits; required implementation reviews are retained with c3f92be/4f26350. Final local sync reads twelve durable metric records with zero issues and no remote write.


<a id="r77"></a>
### R77. Playwright retry outcome is mistaken for a final pass

- **Priority/status** — P3; found and fixed during Playwright dashboard implementation, December 10, 2026.
- **Evidence/impact** — The first parser assumed a flaky outcome ends in a pass, and a skipped outcome ends in a skipped attempt. Pinned Playwright 1.55.1 also classifies failed-then-skipped cases as flaky and all-interrupted cases as skipped. That assumption could reject valid reports or incorrectly describe incomplete execution.
- **Action/resolution** — Reconcile the reporter's case outcome against retry history, then classify the final attempt independently. Keep flaky/retry counters visible, expected failures separate, and interrupted/unexecuted suites without a numerical pass rate. Never count skipped tests as passes or attempts as separate tests.
- **Acceptance/verification** — Focused cases cover failed-then-skipped, retries that pass, expected failures, unexpected passes, timeouts, interruptions and not-run cases; synthetic UI confirms two passes/one failure/one skip produce 66.67%, with one flaky case and one retry visible. Authentic API/UI results reconcile with source statistics.

## Playwright dashboard implementation review · December 10, 2026

Exact staged scope based on `f273de2`: strict Playwright parser/schema/result normalization, API/UI profiles and reviewed policy aliases, per-profile retained history reuse, collection specifications and eight-series renderer/counters, focused/UI fixtures, current guides and this ledger. Normal test-producing workflows, app source/dependencies and required aggregate unchanged. User's focused Python and headed UI exception applies.

| Required skill | Outcome |
| --- | --- |
| code-review | Traced existing API/UI artifacts into project-specific full-regression profiles, registered source gates, retained-profile backfill and immutable history. Numerator/denominator and subset totals validated; global errors/zero execution/partial interruption cannot become perfect scores. Display distinguishes source test failures/flaky outcomes from valid metric format. R77 fixed. |
| test-review | 55 focused checks pass; test doubles now include real-shaped API/UI reports. New cases exercise retry deduplication, final skipped/interrupted cases, expected/unexpected passes/failures, stats/project/version/shard mismatches, policy aliases and expired retained coverage during series expansion. Headed fixture and actual report checks pass; mobile/filter and failure/flaky visibility included. No application suite rerun. |
| coverage-review | Real full main regression 48560755312: API 17 passed/3 skipped; UI 47 passed/1 skipped; zero retries/flaky, 100% among executed ordinary cases. Eight series/fourteen local records retain prior twelve unchanged. Only primary API/UI projects; no smoke/full or viewport averaging and no claim these pass rates are code coverage. |
| documentation-review | Current guides explain pass-rate formula, expected-failure/skip/incomplete handling, source duration versus CI time, count-only durable data and artifact drill-down/expiry. Archived six-metric baseline remains historical; extension evidence is separate. R67 stays open for other execution runners/Allure and R73 for Windows verification. |
| test-modernization-skill | Live December 10 official [TestCase outcome/expectedStatus](https://playwright.dev/docs/api/class-testcase#test-case-outcome), pinned [1.55.1 reporter types](https://github.com/microsoft/playwright/blob/v1.55.1/packages/playwright/types/testReporter.d.ts) and [outcome implementation](https://github.com/microsoft/playwright/blob/v1.55.1/packages/playwright/src/isomorphic/teleReceiver.ts) checked against actual JSON. Reuse the existing JSON reporter instead of new framework/dependencies or rerunning browser suites to collect metrics. |
| security-review | Existing same-repository/default-branch/attempt/artifact gates and read-only PR model retained. New JSON fields are bounded data; no test names/stdout/error payloads copied to history. Escaped numeric cards and constructed GitHub source links retain CSP. Policy aliases explicitly cover the known unrelated producer-mapping step; unknown selections/configs fail. No token-permission, dependency or external-hosting change. |

Actionlint, exact-staged whitespace and local links checked before commit. Headed screenshot visually inspected, browser and loopback host closed; unrelated session preserved. Source code is ready for durable data append and hosted PR validation; these subsequent results are not claimed by this checkpoint.


## Playwright dashboard hosted evidence review · December 10, 2026

Markdown-only staged scope based on `fcb7e34`: final extension verification in `quality-dashboard/VERIFICATION.md` and this ledger. The documentation-only exception applies.

- **documentation-review:** No actionable findings. Verified hosted Quality Dashboard run 48578672801 passed 55 focused checks and read-only preview, while its write job skipped. Downloaded four-file bundle matches pinned durable history commit `c29c5024731aa8a86e97e4e5b863d2b036be11ac` exactly, with eight series/fourteen records, zero issues and all twelve earlier records unchanged. Authentic API 17 passed/3 skipped and UI 47 passed/1 skipped match the stored counters. Smoke run 48578672978 passes 137 native, 188 Jest/one skip, one API and one UI; full-regression dashboard data is explicitly distinguished from these smoke results.
- **Limits:** Implementation/headed evidence from `fcb7e34` is reused unchanged; no new application test execution for prose. R77 is fixed in that commit. Default-branch automatic writes require merge; native/Jest execution cards and Allure remain R67, Windows runtime verification R73. No new implementation or dependency changes.


## Archived-plan condensation review · December 10, 2026

**documentation-review:** Reviewed the exact staged archive/index changes against their previous versions, current mutation operations and dashboard verification. No actionable findings. Reduced 15 archived plans/milestone notes from 666 to 185 lines, preserving milestone IDs, outcomes, important decisions, historical result qualifications and outstanding limits. All 71 retained local links/anchors resolve; filenames remain unchanged. Detailed removed history stays in Git. Markdown-only exception applies; no application tests or external-link revalidation were needed or performed. This ledger entry is included in the same commit; existing review statuses are unchanged.


<a id="r78"></a>
### R78. Watch launcher loses development seed arguments

- **Priority/status** — P2; fixed and verified locally December 10, 2026; uncommitted on `feat/quality-dashboard`.
- **Evidence/impact** — The Bash/batch startup command used `dotnet watch --project ... run -- <app options>`. With installed SDK 10.0.404 the actual child received literal `run -- --DevelopmentData:Enabled=true`; development seeding was not enabled, and both public fixture logins returned HTTP 401 on port 8082. Playwright global setup consequently stopped all API/UI tests.
- **Resolution** — Use `dotnet watch --project ... -- <app options>` in both launchers, forwarding application options directly. Seeded wrappers still opt in explicitly; normal startup does not enable public development accounts. No authentication or seeder behavior changed.
- **Verification** — Installed watcher help and observed child arguments establish the forwarding behavior. Through headed Playwright CLI, the corrected seeded launcher on isolated port 8083 returned HTTP 200 for both fixtures while the original host returned 401. With user-approved in-memory reset, restarted port 8082 using the corrected seeded script; both fixture logins now return 200. Extra URL forwarding is demonstrated by the isolated port. Bash syntax passed; Windows parity is statically inspected only (R73). Full API/UI suites and Hot Reload edits were not rerun. The temporary host and owned browser were closed; unrelated browser/frontend preserved. The watcher also emitted a static-web-assets manifest-path warning but started and served these checks; browser-refresh behavior was not assessed.


<a id="r79"></a>
### R79. Jest completion order omits local coverage

- **Priority/status** — P3; fixed locally December 10, 2026, uncommitted.
- **Evidence/impact** — The new local reporter read aggregated coverage before Jest's coverage reporter populated it. A real three-test run passed but emitted no coverage, risking pressure to reuse a stale coverage directory.
- **Resolution/acceptance** — Accumulate coverage from this invocation's test-result callbacks and label it as instrumented files for the selected tests. A second authorized run records fresh line/branch counts; no-coverage fixtures never import old files, and instrumented-file sets have separate identities. Whole-source CI coverage remains distinct.

<a id="r80"></a>
### R80. Concurrent dashboard viewers overwrite snapshots

- **Priority/status** — P3; fixed locally December 10, 2026, uncommitted.
- **Evidence/impact** — Viewers on different ports previously wrote the same `site/index.html`; different `--history` inputs could display each other's snapshot.
- **Resolution/acceptance** — Each live server writes and serves its own process-specific directory. Headed fixture/live checks used a separate port/directory while preserving the existing viewer. Synthetic refresh data stayed outside real history; server failures preserve the preceding snapshot.

<a id="r81"></a>
### R81. Local mutation import omits required source provenance

- **Priority/status** — P3; fixed locally December 10, 2026, uncommitted.
- **Evidence/impact** — Initial local record construction omitted `sourceFingerprint`, so the shared validator would reject successful mutation scores even though failed-run gaps worked.
- **Resolution/acceptance** — Retain the validated completion summary's source fingerprint and reconcile layer, digest and mutant counts. A focused successful-import case proves a 50% fixture with source provenance; changed digests fail, and failed mutation runs stay gaps. No new heavy mutation pilot was run.

## Automatic local quality reporting verification · December 10, 2026

Unstaged scope: local Jest/Playwright reporters and script overlays, native TRX logger/settings, mutation completion capture, immutable count-only local records, live renderer/viewer and read-only CI polling, shared Test Explorer settings/ignore rules and current guides. Existing uncommitted R78 startup fix is preserved separately in the same working tree.

- **Verification:** 75 focused Python checks pass, including pinned Playwright reporter events (retries versus discovery), malformed/incomplete reports, local/CI and selection separation, attached-only native coverage, mutation digest/provenance/failure handling, failed runner exit-code preservation, idempotence, corrupt-history preservation and revision updates. Explicitly authorized native checks passed two selected C# tests and three selected Jest tests; the Jest coverage rerun verified the reporter-order correction. Bash syntax, Node syntax and all 17 Bash/batch mappings pass. 54 local documentation file targets resolve.
- **Headed evidence:** Playwright CLI verified authentic local Native/Jest cards beside eight CI series, no fabricated GitHub links for local run IDs, and synthetic score refresh from 66.67% to 100% with filter/dark theme retained, two history rows and no 390px overflow. The screenshot was visually inspected. Synthetic fixtures remain ignored/separate from real records. Owned browser/server closed; unrelated browser, existing viewer and app services preserved.
- **Trust/limits:** Automatic approval review rejected expanding CI producer-policy aliases before independent review. That approach was abandoned: reviewed CI producer configs, policy allowlists and collector remain unchanged; local reporting uses separate overlays/environment settings. No new credentials, packages, uploads or Git writes. Shared IDE configuration is now tracked; remaining personal IDE files stay ignored. C# adapter reports explicitly retain unknown tested revision. Windows and actual IDE-click execution are statically configured, not runtime-certified; no full application regression or fresh mutation pilot claimed. R67 stays open for remaining CI execution aggregation/Allure and R73 for Windows verification. Pre-commit reviews must cover the final staged snapshot when a commit is requested.


<a id="r82"></a>
### R82. Raise coverage above 80% and mutation scores above 90%

- **Priority/status** — P2; implemented locally, hosted verification pending. Requested December 10, 2026.
- **Evidence/impact** — Existing [dashboard verification](../quality-dashboard/VERIFICATION.md) records branch coverage below 80% and a bounded frontend mutation score of exactly 90%. These do not meet the requested strict thresholds. Coverage and mutation measure different aspects of test quality; an overall average can hide a weak layer or metric.
- **Action** — Add meaningful behavior tests and review surviving mutants to achieve **every reported code-coverage metric >80%** (line, branch, statement and function coverage wherever available) and **each mutation score >90%**, assessed separately for backend/frontend and each declared scope. Retain honest scope boundaries and reviewed equivalent survivors; do not weaken assertions, suppress mutants or exclude code merely to raise scores. Revisit the earlier advisory-only mutation decision explicitly before introducing CI gates, then surface threshold status in the dashboard.
- **Acceptance** — Use the hand-authored C# line and branch profile, all four full-suite Jest coverage metrics, the existing bounded C# TodoService mutation profile, and the frontend history mutation profile. Fresh and complete CI reports must show each applicable coverage metric strictly above 80% and each mutation profile strictly above 90%, using unrounded counts. Retain assembly-wide C# coverage and completion-guard-only mutation as separately labeled reference series. Missing, invalid, zero-denominator and incomplete results carry no passing score. These are advisory targets and bounded mutation profiles.
- **December 11 follow-up** — The retained full CI run [48727059368](https://github.com/ravs788/todo-solution/actions/runs/48727059368) measured backend line 738/898 (82.18%), branch 270/438 (61.64%), frontend line 895/1062 (84.27%) and branch 581/821 (70.77%). At these denominators the branch gaps are at least 81 backend and 76 frontend covered branches. The bounded mutation history retains 52/52 backend and 18/20 frontend. Both surviving frontend mutations are recorded as equivalent in [MT04 triage](plans/archive/mutation-testing/mutation-testing-mt04.md). Keep them visible. A broader, explicitly named mutation scope can establish a new baseline without treating equivalent changes as testable misses.
- **Artifact detail** — The full Jest attachment also reports 1,041/1,281 statements (81.26%) and 242/320 functions (75.63%). Functions need at least 15 more hits at this denominator. Largest uncovered branch counts include TodoList (54), useCommands (39), TodoUpdate (19), and AdminPanel (17). Add cases here for meaningful failure, cancellation and state handling. Backend Cobertura class-level conditions attribute 142 misses to generated OpenAPI types. Those class-level totals do not exactly reconcile to the top-level summary, but even covering all other top-level misses would fall short. Keep the existing scope intact pending a reviewed decision on how to report generated code alongside handwritten coverage.
- **Implemented** — The dashboard shows advisory target status for recorded line/branch coverage and mutation scores using integer counts. Unavailable latest attempts cannot reuse a historical passing target. No suite selection, mutation suppressions, metric denominator, or CI pass criteria were changed. Jest statement/function counts remain available in the original source report.
- **Local verification, December 11** — The full C# run passed 149 tests after adding push subscription endpoint and key validation cases. Line coverage increased from 738 to 739 of 898 (82.29%) and branch coverage from 270 to 281 of 438 (64.16%). Jest passed 191 with one skip after adding undo and session-change cases. Line coverage increased from 895 to 903 of 1,062 (85.03%), statements from 1,041 to 1,050 of 1,281 (81.97%), functions from 242 to 246 of 320 (76.88%), and branches from 581 to 588 of 821 (71.62%). Both bounded Stryker pilots reproduced the prior scores, at 52/52 backend and 18/20 frontend. A headed dashboard check verified the actual unmet results, equality at the threshold, a rounded score above the threshold, missing latest runs, and mobile layout. These are local results. Comparable hosted results still determine acceptance.
- **Generated coverage decision** — Keep the existing assembly total (281/438 branches in the local follow-up) and advisory target. For diagnosis, show the generated OpenAPI file's class-level count separately (64/206 branches) alongside the other class entries (208/222 branches). These class counts sum to 272/428, so they cannot replace or be subtracted from the assembly total. The generated file is identified by the OpenAPI source generator path. Preserve OpenAPI behavior checks and track any future hand-authored-code target as an explicitly separate profile using its own collector output. No exclusion or threshold change was made.
- **TodoList follow-up** — Added regressions for retrying a failed initial load and leaving the current list intact when an earlier response arrives after a newer refresh. All 29 Jest suites passed with 193 tests and one skip. Compared with the previous run under the same jsdom and coverage configuration, TodoList branch coverage rose from 87/141 to 94/141. Overall Jest branch coverage rose from 588/821 (71.62%) to 595/821 (72.47%) and function coverage from 246/320 (76.88%) to 248/320 (77.50%). Both remain below the agreed strict threshold.
- **Further Jest coverage** — Added regression cases for sign-in, registration, logout and admin route access, failed approvals and user pagination, inline deletion and undo, filter restrictions, and denied or retried form saves. All 30 suites passed with 207 tests and one existing skip. Under the same coverage settings and denominators, all four metrics now clear 80% locally. Line coverage is 979/1,062 (92.18%), statements 1,144/1,281 (89.30%), functions 284/320 (88.75%), and branches 662/821 (80.63%). Hosted verification is pending. The bounded mutation selection and reviewed equivalent frontend survivors are unchanged.
- **Further C# coverage** — Added negative HTTP cases for blank login fields and a first-completion case that reads back the explicit end date through the API. All 154 C# tests passed. Line coverage rose from 739 to 740 of 898 (82.41%) and branch coverage from 281 to 283 of 438 (64.61%). The same denominator needs at least 351 covered branches to pass. The 142 uncovered generated OpenAPI branches alone rule out this target while those branches remain unexercised. The tests do not change the declared mutation filter, and the earlier bounded scores remain the latest mutation evidence.
- **Supplemental C# measurement** — Repeated the same 154-test suite with a second Coverlet runsettings file that excludes only ASP.NET Core's generated OpenAPI XML comment source. This measures the hand-authored assembly at 654/680 lines (96.18%) and 219/232 branches (94.40%). The main assembly report still measures 283/438 branches (64.61%). A headed Playwright check verified that the dashboard shows both scopes and evaluates their targets independently. The secondary profile is available for local imports.
- **Frontend history mutation scope** — Added the keyboard shortcut hook alongside the existing completion guard in a separate, bounded local configuration. With the same 100 mutants, the new scope improved from 74 kills, 22 survivors and four uncovered to 95 kills and five survivors. The tests verify modifier combinations, default cancellation, refresh after successful undo, and replacement and removal of event listeners. The five remaining mutants are the two previously triaged completion-guard survivors and three removals of target null guards in the document key event handler. The completion-only score remains 18/20. No mutant was excluded or suppressed. A fresh full Jest run passed 221 tests with one skip and measured 664/821 branches (80.87%). The original hosted profiles and acceptance criteria still apply.
- **Acceptance workflow** — The Optional Mutation Tests workflow now runs hand-authored C# coverage and frontend history mutation alongside the existing mutation profiles. Attempt-specific artifacts are imported under distinct, pinned profile identities. The regression workflow's existing full Jest artifact now contributes statement and function rates as well as line and branch rates. The dashboard keeps the original C# assembly and completion-guard scores as reference cards. Hosted closure requires a default-branch regression and a default-branch Optional Mutation Tests run for the updated revision, followed by verification of each accepted metric and its source profile.
- **Workflow verification** — Actionlint and 103 focused dashboard tests passed. Fixtures verified separate artifact selection, rejection of a completion-only result in the history profile, and no reuse across attempts. Headed Playwright verified the full C# reference alongside the passing hand-authored scope and all four passing Jest coverage targets. The retained regression run still imports read-only without integrity issues. The updated workflow has not run on the default branch.
- **Pre-commit correction** — P2 within R82. The regression workflow uploads coverage even when the Jest command fails, so an artifact alone could satisfy an R82 target after an incomplete run. The v2 importer now pins the regression entry points and requires the exact **Frontend tests** step to succeed. The acceptance fixture demonstrates that a failed Jest step yields unavailable metrics, and a successful Jest step still supplies coverage if the later build job fails.


<a id="r83"></a>
### R83. Plan cost-effective hosting for the solution and supporting parts

- **Priority/status** — P3; assessment complete locally December 11, 2026. Deployment and spending remain unapproved.
- **Need/impact** — Local startup and downloadable reports do not establish an affordable hosted operating model. Assess the React SPA, C# API, current in-memory data lifetime, scheduled/background reminder work, quality dashboard, test-report artifacts and CI/mutation execution costs together; include future email recovery only as an optional deferred cost.
- **Action** — Compare a small set of suitable hosting options, including serving the SPA/API together versus separately and retaining report artifacts versus hosting a static quality dashboard. Prefer the fewest services that meet actual usage, availability, access and data requirements. Use current provider pricing and limits when conducting the assessment; account for compute, storage, bandwidth, build/runner minutes, retention, domains/TLS, secrets, monitoring, backups where applicable and idle/sleep behavior. Separate free-tier assumptions from expected ongoing charges. Do not add persistence merely to fit a provider; explicitly assess whether ephemeral data, restarts, multiple instances and background work are acceptable.
- **Acceptance** — A concise recommendation identifies component placement, deployment/update/rollback steps, access controls for the app and reports, operational responsibilities and an itemized monthly estimate under stated traffic/usage assumptions. Include pricing source/date, free-tier/overage risks, a budget-alert or spending-limit approach, and tradeoffs around cold starts, data loss and reliability. Obtain the user's budget and hosting preferences before provisioning paid resources or publishing private reports. No deployment or spend is authorized by this review item.
- **Resolution** — The [hosting assessment](deployment/HOSTING_ASSESSMENT.md) covers placement, operating costs, deployment and rollback. Under the disposable-demo assumptions, the assessed always-on options are a $6/month VM and a $7/month managed service. Report access stays with GitHub Actions. Provisioning requires a confirmed budget, region, owner and tolerance for data loss.


<a id="r84"></a>
### R84. An old score change appears current after an unavailable run

- **Priority/status** — P3; fixed locally December 10, 2026, uncommitted.
- **Evidence/impact** — Cards displayed the delta between the two latest valid scores even when the newest attempt was unavailable, making an older improvement look current.
- **Resolution/acceptance** — Keep the retained score but show a neutral latest-attempt explanation. Valid increases/decreases receive pastel directional indicators with before/after values; first and unchanged scores remain explicit. Count-only changes and changed execution values are visible. Focused cases cover gaps, an older comparison outside five rows, unchanged percentages with changed denominators and sub-0.01-point differences.

## Metric change highlighting verification · December 10, 2026

Unstaged scope: summary exposes previous eligible record; renderer adds labelled directional/card highlights and previous execution values; shared theme styles, focused tests, current guide and this ledger. **82 focused checks pass** using the existing dashboard Python authorization. Headed CLI verified all six indicator states in light/dark at 1280px and 390px without overflow; synthetic inputs stay in ignored fixture output and never enter CI/local real history. No app/native suite rerun, quality threshold gate or history rewrite. Owned browser/server closed; unrelated sessions/services preserved. Changes remain uncommitted; pre-commit review must inspect the final staged snapshot.


<a id="r85"></a>
### R85. Local-reporter checks inherit CI suppression and an unpinned Node runtime

- **Priority/status** — P2; fixed during commit review December 10, 2026.
- **Evidence/impact** — Running the new local reporter checks with `CI=true` reproduced a failure (zero events instead of one), because the local-only reporter correctly suppresses CI capture. The dashboard verifier also lacked explicit Node 24 setup, although its new reporter fixture invokes the repository's Node wrapper.
- **Resolution/acceptance** — Isolate local mode inside the fixture and explicitly assert that switching to CI emits no additional event. Select Node via `.nvmrc` in the verifier. This changes test setup only; trusted source profiles, CI report producers and publisher permissions remain unchanged. Focused checks are verified in both local and CI modes before commit.


## Live dashboard pre-commit reviews · December 10, 2026

Exact staged scope on `feat/quality-dashboard-live`, based on `origin/main` at `c42826a` (PR #50 merged): local completion reporters/history, unique TRX and Test Explorer settings, live viewer/CI polling, metric change highlights, seeded-watch argument repair, paired launchers, verification workflow, focused tests, current guides and review items R82/R83. Historical unstaged verification entries above describe earlier checkpoints. R78–R81/R84/R85 are resolved in this change; R82/R83 remain proposals.

| Required skill | Outcome |
| --- | --- |
| code-review | Traced local script/IDE completion into bounded JSON/TRX parsing, immutable local records, isolated viewer directories and same-origin polling. Local and CI identities remain separate; unknown adapter revision stays explicit. Runner exit codes survive reporting failures. Verified seeded watcher option forwarding using the earlier isolated/live login evidence; no app source change since. R85 reproduced under CI and fixed before commit. No additional unresolved correctness finding in the staged scope. |
| test-review | 82 focused checks pass in both ordinary and `CI=true` environments. Tests cover retries/discovery/CI suppression, missing/unsafe/incomplete reports, same-run coverage, mutation digest/count provenance, preserved failing exit codes, replay, history corruption, live revision changes, score/count highlights and gap/precision boundaries. Prior authorized two-case native and three-case Jest checks are reused because their runner/reporting code is unchanged. Headed light/dark/mobile and automatic-refresh evidence remains applicable. Actual IDE clicks and Windows execution remain unverified. |
| coverage-review | Mapped changed parsing/history/rendering behavior to focused fixtures plus authentic local/CI readback. Local Jest coverage is instrumented-file coverage for its selection; native coverage comes only from its TRX attachment. No stale coverage reuse, synthetic history upload, combined layer percentage or inferred whole-app coverage. No measured coverage percentage is claimed for Python/reporting code. R82 records the requested strict quality targets without implementing gates or hiding equivalent mutants. |
| documentation-review | Current guides match commands, two-second visible-tab refresh, five-minute read-only CI polling, restart/reload requirements, shared IDE settings, local scope/provenance and static-export limits. 60 local file/anchor targets resolve; R78–R85 ledger IDs/anchors are unique. R83 remains a hosting assessment, not a deployment. Historical implementation evidence is explicitly separated from final staged review. |
| test-modernization-skill | December 10 live [Jest 30.5 reporter configuration](https://jestjs.io/docs/configuration#reporters-arraymodulename--modulename-options), [Playwright reporter lifecycle](https://playwright.dev/docs/api/class-reporter), pinned [Playwright 1.55.1 reporter implementation](https://github.com/microsoft/playwright/blob/v1.55.1/packages/playwright/src/runner/reporters.ts), and [TRX/runsettings guidance](https://learn.microsoft.com/en-us/visualstudio/test/configure-unit-tests-by-using-a-dot-runsettings-file) checked against installed sources. Retain existing native/Jest/browser runners and report formats; no tool/package upgrades. The local-only `PW_TEST_REPORTER`/mode hook is version-specific and needs revalidation on upgrade. Node 24 is now explicit in verifier setup. |
| security-review | Reviewed file/JSON/XML ingestion, TRX attachment containment, count-only persistence, local escaping/CSP, fixed read-only subprocess invocation, credentials/artifacts and CI permissions. Raw test titles/errors/stdout and tokens are not copied into local history. XML declarations and oversized reports rejected; live networking is same-origin/loopback, exports remain offline. Only shared `.vscode/settings.json` is admitted; other IDE files and generated reports stay ignored. Trusted producer configs/policies and writer permissions are unchanged; automatic CI sync never passes `--persist`. No new dependency/advisory scan or Windows/extension certification claimed; R57/R73 remain separate. |

Actionlint, Bash/Node syntax, 17-pair launcher mapping and CRLF-aware exact-staged whitespace pass. No artifacts are staged. User-requested dashboard on port 8766 remains running with its browser view; completed test sessions were closed while preserving unrelated browsers. No push to `main`, remote metrics write, deployment or spending included. Remaining open/pending items retain their independent statuses.


<a id="r86"></a>
### R86. Open review table is split by a blank line

- **Priority/status** — P3; fixed locally December 10, 2026, in this change.
- **Evidence/impact** — A blank line between the open-items table delimiter and its first data row ends the Markdown table, leaving the review entries as plain text.
- **Resolution/verification** — Removed that blank line. Documentation review confirms one continuous six-column table with four data rows; no application tests needed for this formatting-only correction.


**Documentation-only commit review · December 10, 2026:** Exact staged scope is `docs/REVIEW.md` table formatting, R86 and its index/count. Documentation-review found no further issue; verified a continuous six-column table with four open items, 80 closed index rows and a unique R86 anchor/link. Markdown-only exception applies; no application tests or external-link revalidation needed. Other review statuses remain unchanged.


<a id="r87"></a>
### R87. Browser fixture expects a change for an unavailable attempt

- **Priority/status** — P3, fixed and verified locally December 11, 2026.
- **Evidence and impact** — In `quality-dashboard/tests/dashboard.check.cjs`, the synthetic newest attempt is unavailable but the check expected a +10.00 percentage-point change. The renderer intentionally suppresses that historical change under R84. The assertion prevented the check from reaching later filter, grouping, and security fixtures.
- **Resolution and acceptance** — Assert the unavailable-attempt comparison text while separately checking that the prior 70% eligible score remains visible. The complete headed fixture check passes, including later checks.

<a id="r88"></a>
### R88. Dashboard launcher guide describes static refresh behavior

- **Priority/status** — P3, fixed December 11, 2026.
- **Evidence and impact** — `docs/SCRIPTS.md` instructed live viewers to rerun after importing results and discouraged starting with empty history. `LiveSnapshot` handles both starting empty and updating the current view. The root README also described the no-argument Windows launcher as including E2E even though the batch argument handler requires `csharp --e2e`.
- **Resolution and acceptance** — Document empty live history, in-browser refresh, prerequisites and the matching Bash/batch entry points. Distinguish the offline export, live renderer trust boundary and server restart requirement. Every changed command target resolves in the checkout. Windows execution stays under R73.

## Dashboard layout, renderer reload and full test launcher review · December 11, 2026

Staged scope on `feat/quality-dashboard-full-tests` based on `4f5c78b`: dashboard groups, filters, renderer and live viewer, headed dashboard assertions, Bash/batch `--full` mode and Python orchestration, script mapping, user guides and this ledger. Review covered the exact staged implementation and the existing report, seed, coverage and mutation entry points.

| Required skill | Outcome |
| --- | --- |
| code-review | Grouping preserves per-series identity and hides filtered rows. The viewer loads a fixed local renderer into a separate namespace and publishes only after successful rendering and atomic replacement. The full runner preserves the default and legacy `csharp --e2e` paths, attempts independent stages and returns the first nonzero exit. macOS dry-run and process stubs verified the seven invocations, continuation, failure status and child interrupt status. No additional finding. |
| test-review | R87 corrected. Headed Playwright CLI passed the entire synthetic dashboard check for filters, themes, narrow layout, chart gaps, expiry, test outcomes, and escaped input. Reused headed checks from this implementation for the six desktop rows on saved real results, renderer and asset changes, a newly imported local report, and recovery after a syntax error. Test-owned browsers were closed. |
| coverage-review | Headed checks cover grouping, responsive layout, filter reset, and hot-reload success and recovery. The dry-run and process stubs cover launcher routing and failure handling. Existing .NET and Jest coverage arguments were traced to their configured collectors and reports. No fresh measured coverage, application regression, mutation execution or Windows runtime verification in this review. |
| documentation-review | R88 fixed. Checked changed links and anchors, full and dry-run invocations, service and tool prerequisites, bounded mutation scope, and where live versus offline refresh applies. The dashboard groups retain individual results and histories. |
| test-modernization-skill | Checked official [Playwright CLI](https://playwright.dev/docs/test-cli) and [pinned 1.55.1 CLI source](https://raw.githubusercontent.com/microsoft/playwright/v1.55.1/packages/playwright/src/program.ts), [VSTest coverage](https://learn.microsoft.com/en-us/dotnet/core/tools/dotnet-test-vstest), [Jest coverage](https://jestjs.io/docs/cli.html#coverageboolean), and bounded configuration for [Stryker.NET](https://stryker-mutator.io/docs/stryker-net/configuration/) and [StrykerJS](https://stryker-mutator.io/docs/stryker-js/configuration/). Retain the existing .NET 10.0.404, Jest 30.5.2, Node 24 and mutation runners. This change adds orchestration without modifying versions, configs or CI. Windows and runtime cost of the full sequence remain unmeasured. |
| security-review | Renderer reload is restricted to the fixed checkout source under the local viewer process. History, reports and HTTP requests supply data only. Verified the loopback binding, existing HTML escaping and CSP, and static command argument lists. Staged files contain no generated reports, credentials, dependency changes or CI permission changes. No new advisory scan or broader audit. |

Bash syntax, dry-run from outside the checkout, all 17 launcher mappings, and CRLF-aware staged whitespace verified. Existing R57, R60, R67, R73, R82 and R83 remain open or pending at their recorded scope.


<a id="r89"></a>
### R89. Expose database-backed readiness separately from liveness

- **Priority/status** — P3, closed locally December 11, 2026. Verified healthy, unavailable, and recovered application-table states in Production mode.
- **Evidence and impact** — The API had process liveness and a legacy database connection response. The legacy query can succeed against an empty SQLite database because it does not access an application table.
- **Resolution and acceptance** — Use a tagged application-table check for `/health/ready` and keep `/health/live` independent of database availability. Retain the existing `/api/db-health` contract. A healthy packaged Production host returned the expected three responses in headed Playwright. Build compiled the focused integration assertion for readiness HTTP 503 with a generic body and liveness HTTP 200 after an injected database failure. The native assertion was not executed.
- **Failure-path verification, December 11, 2026** — Built the current Release API and used headed Playwright CLI against an isolated Production host with disposable file-backed SQLite. Readiness returned `200 Healthy` at startup, `503 Unhealthy` while the `app_user` table was temporarily renamed, and `200 Healthy` after restoration without restarting the host. Liveness stayed `200 Healthy` and the legacy database probe retained its `200` connection-success response throughout. The test browser and host were closed. The native interceptor assertion was not rerun.
- **Documentation-only commit review (December 11, 2026)** — `documentation-review` checked the staged R89 closure and review index updates. Verified the three saved headed Playwright results, the probe implementation, the index counts, and the outstanding prerequisites against the detailed findings and improvement plan. No actionable documentation findings. The Markdown-only exception applies. No tests were rerun for the commit review. Hosted and native Windows verification remain pending where recorded.

<a id="r90"></a>
### R90. Publish staging can cross volumes or nest into an occupied destination

- **Priority/status** — P3, fixed and verified locally on macOS December 11, 2026. Windows runtime evidence remains part of R73.
- **Evidence and impact** — Bash and PowerShell previously staged the artifact under the system temporary directory. Moving to another filesystem can expose a partial copy. Bash's final directory move could also place the artifact inside a destination created after the initial existence check.
- **Resolution and acceptance** — Stage next to the target and use an explicit directory rename. On macOS the packaged app built under a path containing spaces and served the bundled SPA. A pre-existing target and a target created during the build were preserved, the collision returned exit 2, and staging was cleaned.

## Deployment documentation, readiness and publishing review · December 11, 2026

Staged scope on `docs/organize-deployment-guides` based on `a736130`: move eight historical root files and index their new locations, consolidate Playwright URL defaults, add the database readiness probe and its focused integration assertions, stage SPA publishing beside its destination on Bash and Windows, and update the relevant guides and this ledger.

| Required skill | Outcome |
| --- | --- |
| code-review | Traced the scoped EF query, readiness registration and endpoint predicates. Liveness excludes dependency checks and the legacy endpoint is untouched. Playwright defaults and environment overrides keep their prior values. Same-volume publication uses a direct rename and aborts if a target is already occupied at the final check. R90 verified on macOS. |
| test-review | The integration assertions isolate the failed database connection within their factory and check both the generic 503 readiness body and independent liveness. Solution and test assembly built with no warnings or errors. Reused headed Playwright CLI evidence from the same implementation for healthy Production liveness/readiness, legacy response, reserved routes and SPA fallback. The browser and temporary host were closed. The native failure assertion was compiled but not run. |
| coverage-review | Playwright discovery collected 212 cases across the five configured projects after the config move. The headed check covers the healthy published host, and Bash checks cover a successful publish with spaces plus destination collisions before and during the build. No fresh measured coverage, full application run, native failure-path execution or Windows publishing execution. R89 and R73 track the outstanding verification. |
| documentation-review | Verified the archive moves, related links and anchors, combined artifact instructions, and local vs deployed limitations. Azure templates are byte-identical and their Java-era label stays visible. The deployment index identifies ephemeral data and key lifetime. |
| test-modernization-skill | Checked current [ASP.NET Core 10 health probes](https://learn.microsoft.com/en-us/aspnet/core/host-and-deploy/health-checks?view=aspnetcore-10.0), [Node 24 rename](https://nodejs.org/docs/latest-v24.x/api/fs.html#fsrenamesyncoldpath-newpath), [Directory.Move](https://learn.microsoft.com/en-us/dotnet/api/system.io.directory.move?view=net-10.0), and the [pinned Playwright 1.55.1 discovery option](https://raw.githubusercontent.com/microsoft/playwright/v1.55.1/packages/playwright/src/program.ts). Kept the existing framework and versions. The Windows launcher behavior was reviewed statically. |
| security-review | The read-only probe returns health status without query results, user data or connection details. The publish subprocess receives destination paths as arguments. Staged changes include no new credentials, published artifacts, dependency changes or CI permission changes. No new advisory or deployed-environment scan. |

CRLF-aware staged whitespace, Bash syntax, all 17 launcher pairs, archive contents and 30 local references checked. The frontend publish succeeded with the existing lint warnings. Durable storage, managed signing keys and hosted rollout verification remain separate work.


<a id="r91"></a>
### R91. Markdown-only changes run application CI and can create false test history

- **Priority/status** — P3, implemented locally December 11, 2026. Hosted workflow verification pending.
- **Evidence and impact** — Both application workflows ran all applicable jobs for a Markdown-only diff. Leaving the required workflow untriggered can leave its check pending. Skipping the job families also needs an explicit marker so the dashboard does not interpret the missing reports as regression gaps.
- **Resolution and acceptance** — Classify ordinary Markdown across the complete event diff. Skip the PR smoke, main regression and opted-in PR mutation tests only on a verified docs-only result. Retain a successful documentation-only aggregate under the original check name and omit its run from quality metrics. Unknown diffs and changes to any other file, symlink or file mode continue through the usual validation. Scheduled and manual mutation runs continue as configured.
- **Verification** — actionlint passed. A scratch Git repository confirmed Markdown edits/deletions/renames, an unusual filename, a 311-file mixed diff, symlink and executable changes, and an unavailable comparison. Fixture metadata confirmed no metric records for a successful documentation marker and an unchanged Playwright producer-policy fingerprint. GitHub job execution and branch-protection behavior were not exercised.

<a id="r92"></a>
### R92. CI classifier can load imports from the checkout

- **Priority/status** — P3, fixed December 11, 2026.
- **Evidence and impact** — The new classifier uses only standard Python modules, but executing a script by filename normally adds its directory to the import path. Checking only whether the classifier file changed would leave its imports able to resolve to another newly checked-in file.
- **Resolution and acceptance** — Use Python isolated mode for the GitHub classifier step. Git comparisons still run before deciding whether the selected test jobs can skip. Verified the actual shell step in a scratch repository for ordinary Markdown, a change to the classifier, and an unavailable baseline.

## Documentation-only CI pre-commit review · December 11, 2026

Staged scope on `ci/skip-tests-for-docs-only` based on `a736130`: the shared diff classifier, reusable PR/main and mutation job conditions, dashboard workflow and CI collector, exact Playwright policy aliases, focused regressions, and guides and ledger. R91 is implemented locally with hosted validation pending. R92 was corrected in the reviewed snapshot.

| Required skill | Outcome |
| --- | --- |
| code-review | Confirmed GitHub event SHA comparison, conservative fallback for unavailable history or a modified classifier, and independent test/mutation jobs for ordinary changes. The existing `build-and-test` check ID and failure propagation are preserved. Successful docs-only markers add no metric records; the exact new workflow alias retains the previous API/UI policy fingerprint. |
| test-review | Examined fixtures for unusual filenames, mixed diffs, file modes, failed git comparisons, and both successful and skipped documentation markers. Reused same-code classifier and collector fixture evidence from implementation. Exercised the final classifier workflow step in a scratch Git repository for Markdown, classifier changes, and missing history. No application or Python unit suite was executed for this commit. |
| coverage-review | Manual Git scenarios distinguish Markdown edits/deletions/renames from a 311-file mixed change, code renamed to Markdown, symlinks, executable files, and uncertain diffs. Fixture metadata verifies removal of artificial dashboard gaps and stable policy identity. No fresh measured coverage or hosted execution. |
| documentation-review | Checked the Markdown-only definition, failure defaults, opt-in mutation and scheduled/manual behavior, and dashboard history rules against the sources. Related local references resolve. Branch settings and hosted results were not inspected. |
| test-modernization-skill | Verified current [GitHub required-check guidance](https://docs.github.com/en/pull-requests/how-tos/merge-and-close-pull-requests/troubleshooting-required-status-checks), [reusable workflow outputs](https://docs.github.com/en/actions/how-tos/reuse-automations/reuse-workflows), [status expressions](https://docs.github.com/en/actions/reference/workflows-and-actions/expressions#status-check-functions), and the [Git raw diff format](https://git-scm.com/docs/git-diff#_raw_output_format). Keep the existing runners, tool pins, test selection, and report formats. |
| security-review | R92 corrected. Classifier checkout is read-only with persisted credentials disabled. SHA and filename data are treated as arguments or NUL-delimited data. Only the fixed modified producer digest is added as an alias, while the previous fingerprints and existing source identity/artifact validation remain in force. Dashboard metadata checks run with read permissions. No credential, publisher permission, dependency, or artifact policy expansion. |

Actionlint 1.7.12 and staged whitespace checks passed. Hosted Markdown-only and mixed-change workflow execution remain pending under R91.


<a id="r93"></a>
### R93. Consolidated Playwright defaults invalidate a reviewed file hash

- **Priority/status** — P3, fixed and verified locally December 11, 2026.
- **Evidence and impact** — The deployment cleanup on `main` removed the duplicate root Playwright defaults and updated `tests-e2e/backend-config.ts`. The default UI/API URLs, environment overrides and test scope stayed the same. The CI dashboard would still reject the new file hash, marking incoming Playwright results invalid.
- **Resolution and acceptance** — Approve the exact merged file as an alias of the existing baseline in both execution profiles. Policy checks accept both parent histories and the merged checkout with the same fingerprint. An unreviewed variation still fails approval.

## CI branch merge review · December 11, 2026

Exact staged scope relative to `eff334c`: merge `main` at `01112b0` to bring in the previously reviewed repository cleanup, readiness probe, publication changes, archived files and Playwright defaults. Resolve the review-ledger conflict by preserving both sets of entries and add the narrowly scoped report policy alias in R93.

| Required skill | Outcome |
| --- | --- |
| code-review | Resolved the sole Git content conflict in the review ledger. Verified that the merged configuration keeps both base URLs and override branches. The added alias covers the exact config revision from `main` and preserves the existing metrics policy. Docs-only workflow and publisher logic retain the feature-branch behavior. |
| test-review | Reused the parent builds and headed packaged-app checks for unchanged readiness/publishing code. Playwright discovery collected 212 cases in 21 files on the merged checkout. Actionlint passed. No application, unit or mutation suite was run for this merge. |
| coverage-review | Local policy checks covered both parent histories, the pre-change baseline, the merged file and rejection of an unreviewed config. Existing Playwright API/UI policy fingerprints match across all accepted revisions. Hosted routing and new coverage measurements remain pending. |
| documentation-review | Preserved the existing records and evidence from both branches and verified counts and anchors in the pending and closed indexes. Deployment and CI documentation retain their respective verification limits. |
| test-modernization-skill | Rechecked [Playwright configuration](https://playwright.dev/docs/test-configuration), [pinned 1.55.1 discovery behavior](https://raw.githubusercontent.com/microsoft/playwright/v1.55.1/packages/playwright/src/program.ts), and [GitHub reusable workflow outputs](https://docs.github.com/en/actions/how-tos/reuse-automations/reuse-workflows#using-outputs-from-a-reusable-workflow). Retain the current runners, project selections and versions. |
| security-review | The only new trust-policy entry is a hash of the staged config from `main`. Default endpoints remain loopback; no changed deployment credentials, workflow permissions, dependencies or artifact upload rules from resolving the merge. Existing source-origin checks remain in force. |

Staged whitespace and the merged policy checks passed. Existing hosted CI, Windows and readiness failure-path limits remain independently tracked.


## Quality dashboard executive layout review · December 11, 2026

Staged scope on `feat/quality-dashboard-executive-layout` based on `01112b0`: the dashboard renderer (`sh-scripts/quality_dashboard.py`), template, CSS and browser script, the dashboard README, the headed browser check, and focused Python tests. The change adds an **At a glance** executive summary and groups detailed results by kind of measurement, with run history and provenance collapsed on each card. `todo-frontend/package-lock.json` has an unrelated local change and is not staged. Findings R94–R98 were found by the two code-review passes and fixed before commit.

The `test-review`, `coverage-review`, `documentation-review` and `test-modernization-skill` skills are not installed in this session. With the user's explicit approval, those four were done as manual reviews against the AGENTS.md descriptions. `code-review` and `security-review` ran as skills.

| Required skill | Outcome |
| --- | --- |
| code-review | Skill run twice at high effort on the staged diff. The first pass raised R94 (branch mixing), R95, R96 and R97/R98 items; the second pass, on the fixed diff, raised the old-local-selection part of R94 plus the remaining R97/R98 items. All were fixed and the fixes re-verified by the tests below. |
| test-review (manual) | New tests assert exact outputs: health states, CI-over-local selection, branch scoping, verdict wording, HTML escaping of a poisoned layer, card alerts, section links and row spans. Dates are fixed or set far in the past/future, so results do not depend on the run date. The timestamp test was shown to fail against the previous string comparison and pass with the fix. The browser check now expands collapsed sections before reading them, because Chromium reports no rendered text for closed `<details>` content. |
| coverage-review (manual) | Every new Python function has a focused test. The browser check covers filtering, section-link counts, themes, mobile overflow, escaping and the empty state. Not covered by an automated test: the row-span recompute in `dashboard.js` (checked visually at 1440, 1100 and 390 px). No measured coverage was collected for the Python tooling. |
| documentation-review (manual) | `quality-dashboard/README.md` was rewritten for the new layout and re-read against the code: summary scope rules, local-selection fallback, skipped handling, grouping order, collapsed sections, visible stale/expired flags and filter-driven counts. No other document describes the dashboard layout. |
| test-modernization-skill (manual) | No new tools, dependencies or versions. Uses the pinned Playwright from `tests-e2e` and Python standard library only. The layout uses CSS subgrid, supported by current Chrome, Safari and Firefox. Limit: upstream documentation was not fetched for this review. |
| security-review | Skill run on the staged diff: no high-confidence vulnerabilities. Every new record-derived string is passed through `esc()`; the remaining interpolations are fixed text, fixed keys or validated numbers. The single-pass template substitution and the hash-based content security policy (no `unsafe-inline`) are unchanged. The script changes only set class names, `hidden` and `textContent`. No dependency, credential, permission or publication change. |

Verification: 106 Python tooling tests pass (`python3 -B -m unittest discover -s sh-scripts/tests -p 'test_*.py'`). The headed browser check passes on rebuilt synthetic fixtures served on a temporary loopback port. The live local dashboard was checked in light and dark themes. No application, Playwright application or mutation suite was rerun; the dashboard reads existing results.

<a id="r94"></a>
### R94. Executive summary mixes branches and old local selections

- **Priority/status** — P2, fixed and verified locally December 11, 2026.
- **Evidence and impact** — The first summary version picked the newest result for each measure from any branch, PR or local selection, and judged every series in the verdict. A failing PR branch or an abandoned local experiment could change the headline figures or keep the verdict amber, while the detailed view showed `main`.
- **Resolution and acceptance** — The summary uses CI series from one branch (selected, else `main`, else the most recently run CI branch). It adds the newest local selection only for measures with no CI result there, labelled "local selection". Tests show another branch and an old failing local run leave the figures and verdict unchanged.

<a id="r95"></a>
### R95. Collapsed cards hide expired source artifacts

- **Priority/status** — P3, fixed and verified locally December 11, 2026.
- **Evidence and impact** — Moving provenance into a collapsed section hid the "Source artifact expired" notice. The visible alert looked for the word "stale" in provenance text, which also includes imported runtime names.
- **Resolution and acceptance** — `source_state()` computes stale and expired flags directly, and each shows its own alert on the card. Tests cover stale only, expired only, and a runtime name containing "stale".

<a id="r96"></a>
### R96. Headline date compares raw timestamp strings

- **Priority/status** — P3, fixed and verified locally December 11, 2026.
- **Evidence and impact** — The "latest" date on a headline figure took the maximum of raw timestamp strings. Timestamps with different time-zone offsets could name an older run, or the wrong day.
- **Resolution and acceptance** — Parsed instants are compared. A test with `23:00Z` and `20:00-05:00` expects 11 December; it fails on the old comparison.

<a id="r97"></a>
### R97. Dashboard labels and counts can mislead after filtering

- **Priority/status** — P3, fixed and verified locally December 11, 2026.
- **Evidence and impact** — Cards with the same title from different branches looked identical; the verdict could repeat a name; a skipped series with no earlier result claimed "the previous result is shown"; section-link counts and row widths did not follow filters.
- **Resolution and acceptance** — Cards show branch and environment under the title. Repeated names are counted (`×2`). Skipped series without an earlier result are reported as missing. Filters update section-link counts and row spans. Unit and browser checks cover the labels, counting, skipped handling and link counts.

<a id="r98"></a>
### R98. Dashboard redesign lacked tests for its new summary and grouping

- **Priority/status** — P3, fixed and verified locally December 11, 2026.
- **Evidence and impact** — The first staged version had no tests for the summary, grouping, section links or card alerts; the browser check only adapted to collapsed sections.
- **Resolution and acceptance** — Added `OverviewTests` and `CardLayoutTests` (106 Python tests pass) and a browser assertion for filtered section-link counts. The row-span recompute remains visually verified only.

<a id="r128"></a>
### R128. Quality dashboard used 10–11px text

- **Priority/status** — P3, fixed December 11, 2026 on `fix/quality-dashboard-css-diagnostics`. Issue [#80](https://github.com/ravs788/todo-solution/issues/80).
- **Evidence and impact** — Eleven rules in `quality-dashboard/dashboard.css` set 10px or 11px text: table headings and cells, chart labels, badges, section-link counts, execution and history labels, the eyebrow and the footer. Small text is hard to read, especially on phones. Found while triaging SLDS editor diagnostics; the other SLDS suggestions do not apply to this repository.
- **Resolution and acceptance** — All eleven now use 12px, and no smaller size remains. Python tests and the dashboard browser check pass; desktop and phone screenshots show no horizontal overflow.

<a id="r129"></a>
### R129. Edited blog diagrams were never re-uploaded

- **Priority/status** — P2, fixed December 11, 2026 on `docs/blog-series-review`. Issue [#81](https://github.com/ravs788/todo-solution/issues/81). Found by code-review.
- **Evidence and impact** — The uploader skipped any image path already in `upload-state.json`, so a re-rendered diagram kept showing the old image.
- **Resolution and acceptance** — Each image's SHA-256 is recorded and a changed file is uploaded again; existing entries were backfilled from the committed images, which are the uploaded ones. Tested.

<a id="r130"></a>
### R130. Blog converter looped forever on some Markdown

- **Priority/status** — P2, fixed December 11, 2026 on `docs/blog-series-review`. Issue [#81](https://github.com/ravs788/todo-solution/issues/81). Found by code-review.
- **Evidence and impact** — A non-Mermaid code fence, a `#####` heading or a line such as `#tag` made the paragraph loop append empty paragraphs without advancing.
- **Resolution and acceptance** — Code fences become escaped `<pre><code>` blocks, headings h2–h6 are supported, paragraphs always consume their first line, and unclosed fences are reported. Tests time out against the merged converter and pass now.

<a id="r131"></a>
### R131. Alt text was hard-coded for parts 1–3

- **Priority/status** — P2, fixed December 11, 2026 on `docs/blog-series-review`. Issue [#81](https://github.com/ravs788/todo-solution/issues/81). Found by code-review.
- **Evidence and impact** — Alt text lived in a per-part table in `build_wordpress.py`; part 4 or an extra diagram raised `KeyError`/`IndexError`, and the count check was a bare `assert`.
- **Resolution and acceptance** — Each Mermaid block carries a `%% alt:` comment; a missing one stops the build naming the post and diagram. The rebuilt posts are byte-identical to the published build.

<a id="r132"></a>
### R132. An interrupted upload could duplicate a post

- **Priority/status** — P3, fixed December 11, 2026 on `docs/blog-series-review`. Issue [#81](https://github.com/ravs788/todo-solution/issues/81). Found by code-review.
- **Evidence and impact** — A new post ID was saved only after a follow-up `getPost` call, so a failure in between lost the ID and the next run created a second post.
- **Resolution and acceptance** — The ID is saved immediately after `newPost`; a test fails `getPost` and confirms the retry updates the same post.

<a id="r133"></a>
### R133. Next-part link could be inserted inside attributes

- **Priority/status** — P3, fixed December 11, 2026 on `docs/blog-series-review`. Issue [#81](https://github.com/ravs788/todo-solution/issues/81). Found by code-review.
- **Evidence and impact** — The "In part N" substitution ran over the whole HTML, including alt attributes, links, headings and captions.
- **Resolution and acceptance** — Links are added only in text content outside those elements (extended for code by R140); tested.

<a id="r134"></a>
### R134. Diagram rendering ran an unpinned CDN script

- **Priority/status** — P3, fixed December 11, 2026 on `docs/blog-series-review`. Issue [#81](https://github.com/ravs788/todo-solution/issues/81). Found by code-review.
- **Evidence and impact** — `render_diagrams.cjs` loaded `mermaid@11` from jsDelivr without an integrity check, so any 11.x change would run and alter published images.
- **Resolution and acceptance** — Mermaid 11.17.2 is pinned and its SHA-256 is verified before it runs. All 25 diagrams re-render; differences from the published images were antialiasing only (under 0.03% of pixels), so the published images were kept.

<a id="r135"></a>
### R135. Blog image URLs were stored as http

- **Priority/status** — P3, fixed December 11, 2026 on `docs/blog-series-review`. Issue [#81](https://github.com/ravs788/todo-solution/issues/81). Found by code-review.
- **Evidence and impact** — XML-RPC returns `http://` media URLs, which were stored and placed in posts served over https. WordPress already serves these images over https on the live pages.
- **Resolution and acceptance** — URLs are stored and emitted as https, and the existing upload state was converted; tested.

<a id="r136"></a>
### R136. Uploader contained an unused helper

- **Priority/status** — P3, fixed December 11, 2026 on `docs/blog-series-review`. Issue [#81](https://github.com/ravs788/todo-solution/issues/81). Found by code-review.
- **Evidence and impact** — `alt_plain()` in `upload_wordpress.py` was never called.
- **Resolution and acceptance** — Removed.

<a id="r137"></a>
### R137. Series-link docstring did not match its behaviour

- **Priority/status** — P3, fixed December 11, 2026 on `docs/blog-series-review`. Issue [#81](https://github.com/ravs788/todo-solution/issues/81). Found by code-review.
- **Evidence and impact** — The `post_links` docstring promised a stable `?p=` link while the code prefers stored permalinks.
- **Resolution and acceptance** — The docstring describes the permalink preference, the `?p=` fallback, and the need to re-run the upload after changing a slug or date.

<a id="r138"></a>
### R138. Blog publishing tools had no tests

- **Priority/status** — P3, fixed December 11, 2026 on `docs/blog-series-review`. Issue [#81](https://github.com/ravs788/todo-solution/issues/81). Found by coverage-review (manual).
- **Evidence and impact** — Pull request #79 added the converter and uploader without any automated test.
- **Resolution and acceptance** — `sh-scripts/tests/test_blog_tools.py` covers conversion, alt text, series links, build failure, and upload decisions with a fake WordPress client (17 tests). The tests were shown to fail against the merged tools.

<a id="r139"></a>
### R139. Blog tool timeout guard needed SIGALRM

- **Priority/status** — P3, fixed December 11, 2026 on `docs/blog-series-review`. Issue [#81](https://github.com/ravs788/todo-solution/issues/81). Found by test-review (manual).
- **Evidence and impact** — The new converter tests used `signal.SIGALRM`, which Windows lacks; the repository supports Windows scripts.
- **Resolution and acceptance** — The guard is skipped where SIGALRM does not exist, as documented in the test.

<a id="r140"></a>
### R140. Next-part link could be inserted inside code

- **Priority/status** — P2, fixed December 11, 2026 on `docs/blog-series-review`. Issue [#81](https://github.com/ravs788/todo-solution/issues/81). Found by code-review (second pass).
- **Evidence and impact** — After R133 the link substitution skipped attributes, links, headings and captions but not `<pre>`/`<code>`, which R130 started emitting.
- **Resolution and acceptance** — `pre` and `code` are skipped too; tested with a code block and inline code.

<a id="r141"></a>
### R141. A failed build left a mix of new and stale output

- **Priority/status** — P3, fixed December 11, 2026 on `docs/blog-series-review`. Issue [#81](https://github.com/ravs788/todo-solution/issues/81). Found by code-review (second pass); pre-existing.
- **Evidence and impact** — `main()` wrote each post as it converted and the JSON indexes only at the end, so an error in a later post left new HTML beside an old `diagrams.json`.
- **Resolution and acceptance** — All posts are converted first and nothing is written unless every post succeeds; tested.

<a id="r142"></a>
### R142. Indented alt comments were rejected

- **Priority/status** — P3, fixed December 11, 2026 on `docs/blog-series-review`. Issue [#81](https://github.com/ravs788/todo-solution/issues/81). Found by code-review (second pass).
- **Evidence and impact** — The build matched `%% alt:` only at column 0, while Mermaid accepts indented comments, for example inside mindmaps.
- **Resolution and acceptance** — Alt comments are matched and removed after stripping indentation; tested.

<a id="r143"></a>
### R143. Re-uploaded images left old media unreferenced

- **Priority/status** — P3, fixed December 11, 2026 on `docs/blog-series-review`. Issue [#81](https://github.com/ravs788/todo-solution/issues/81). Found by code-review (second pass).
- **Evidence and impact** — Re-uploading a changed image creates a new attachment and leaves the previous one in the Media Library with no reference.
- **Resolution and acceptance** — The upload logs the replaced media ID so it can be deleted in the Media Library. Automatic deletion was not added, to avoid removing media from published posts by mistake.

<a id="r144"></a>
### R144. Upload stopped when an uploaded image was missing locally

- **Priority/status** — P3, fixed December 11, 2026 on `docs/blog-series-review`. Issue [#81](https://github.com/ravs788/todo-solution/issues/81). Found by code-review (second pass).
- **Evidence and impact** — After R129, `publish()` hashed every image before checking saved state, so a deleted local copy of an uploaded image raised `FileNotFoundError` mid-run.
- **Resolution and acceptance** — An uploaded image with no local copy is reused with a warning; an image never uploaded stops the run with a clear message. Both cases are tested.

<a id="r145"></a>
### R145. Blog tool tests leaked state and checked text

- **Priority/status** — P3, fixed December 11, 2026 on `docs/blog-series-review`. Issue [#81](https://github.com/ravs788/todo-solution/issues/81). Found by code-review (second pass).
- **Evidence and impact** — The timeout guard did not restore the previous SIGALRM handler, publish tests left temporary directories behind, and one assertion compared the `repr()` of saved state.
- **Resolution and acceptance** — The guard restores the previous handler, tests use `TemporaryDirectory` with cleanup, and saved state is deep-copied and compared as data.
<a id="r146"></a>
### R146. Mermaid cut diagram text off at `#`

- **Priority/status** — P3, fixed December 11, 2026 on `docs/blog-series-parts-4-8` before commit. Issue [#84](https://github.com/ravs788/todo-solution/issues/84). Found by documentation-review while inspecting rendered images.
- **Evidence and impact** — In two part 4 sequence diagrams, Mermaid treated `#` as the start of an entity, so participants and messages such as "C# backend" rendered as "C". Readers would have seen wrong labels.
- **Resolution and acceptance** — Write `#` as `#35;` in those diagrams, and document this in `docs/blog/README.md`. The re-rendered images show "C#" in every participant, message and note.

## Open review follow-up commit review · December 11, 2026

Staged on `fix/address-review-ledger` from `d5e3dce`. Scope includes advisory dashboard targets, Python boundary assertions, C# push validation and Jest undo regressions, the test-report index, the hosting assessment, and R57/R67/R82/R83 ledger updates.

| Skill | Outcome and verification |
|---|---|
| code-review | Traced the validated metric records to newest-attempt selection and card rendering. The strict comparison uses integer counts, handles failed or missing latest attempts before comparison, and only applies to coverage/mutation. Tests leave product code and existing runner selection intact. No additional correctness finding in scope. |
| test-review | C# cases exercise the existing validator without network calls. Jest controls response delivery explicitly, checks state, requests and history, and resets its mocks. The dashboard regression asserts exact thresholds, rounding and retained scores. Reused 149 passing C# tests, 191 passing Jest tests with one skip, and headed dashboard checks on this code. The Python unit suite was statically reviewed. |
| coverage-review | Reused the before/after Coverlet and Jest results and both bounded Stryker runs recorded under R82. Dashboard acceptance was checked against actual data and threshold fixtures. Generated coverage and uncovered Jest functions/branches remain visible. These local runs do not establish hosted target attainment or whole-application mutation coverage. |
| documentation-review | Checked the local links and anchors, retention and names against the artifact workflows, escape rules for Git whitespace, and readiness/restart claims against application configuration. Hosting estimates use stated assumptions; no provider execution or smoke deployment was performed. |
| test-modernization-skill | Checked current official [Jest 30 upgrade guidance](https://jestjs.io/docs/30.0/upgrading-to-jest30), [Playwright assertions](https://playwright.dev/docs/test-assertions), and [Coverlet collection guidance](https://learn.microsoft.com/en-us/dotnet/core/testing/unit-testing-code-coverage). Retain the pinned Jest/Playwright, .NET 10 and Coverlet stack in this checkpoint. Continue the distinct DOM-environment compatibility work under R57. |
| security-review | No dependencies, producer policies, permissions, report publication, credentials, or network calls added. Checked card output for source-data interpolation and kept test-report access subject to repository visibility. Public advisory evidence remains limited to the paths documented under R57. |

R83 is complete as an assessment. R57, R67 and R82 remain open. No new hosted runs were used for this commit review.

## R57, R67 and R82 commit review · December 11, 2026

Staged on `fix/address-review-ledger` from `c1ea1e0`. Scope includes the Jest DOM dependency and lockfile, fixture updates and coverage regressions, file-keyed Jest reporting and TRX/JUnit ingestion, versioned metric policies and dashboard labels, the Optional Mutation Tests workflow, two bounded R82 measurement profiles, and the associated guides.

| Skill | Outcome and verification |
|---|---|
| code-review | Traced workflow triggers, attempts, source-policy validation, parsing and retained history into the dashboard. Fixed an R82 acceptance defect found in this review: an uploaded coverage file could be treated as complete after failure of the Jest test step. The v2 importer now requires the reviewed test step to succeed and preserves an independent valid result when a later job step fails. Historical v1 coverage remains readable. |
| test-review | Checked report reconciliation and mismatch, skipped, failure, cancellation and retry fixtures, duplicate file IDs, cutoff handling, routing tests, controlled promises, keyboard event assertions and restoration of mocks. All 104 focused dashboard tests passed, including the newly added failure-path fixture. Reused the authorized full-suite results from the matching staged application test sources. |
| coverage-review | Reused 154 passing C# tests on both coverage profiles, 221 passing Jest tests and one existing skip, and the 95/100 frontend history mutation run. The dashboard kept 283/438 C# assembly branches and 18/20 completion-guard mutants visible as references. R82 measures 219/232 hand-authored C# branches, 664/821 Jest branches and the other full Jest metrics separately. C# 52/52 mutation is retained evidence. Hosted acceptance is pending. |
| documentation-review | Checked job names, exact attempt artifacts, profiler and launcher commands, scope labels, retention and local versus hosted states against the staged implementation. The ledger records R57 and R67 as open and R82 as awaiting hosted verification. Headed dashboard proof and a read-only historical replay cover the user-visible distinctions. |
| test-modernization-skill | Checked the current [GitHub workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax), [Coverlet VSTest settings](https://github.com/coverlet-coverage/coverlet/blob/master/Documentation/VSTestIntegration.md), [Stryker configuration](https://stryker-mutator.io/docs/stryker-js/configuration/) and the [pinned Jest adapter](https://github.com/jestjs/jest/blob/v30.5.2/packages/jest-environment-jsdom-abstract/src/index.ts). Retain the normal regression runners and use separate advisory profiles for the additional scope. Actionlint passed. No hosted execution or xUnit v3 Allure compatibility is inferred. |
| security-review | Verified lockfile downloads use the public npm registry and production package versions are unchanged. The executable jsdom path uses [parse5 8.1.1](https://github.com/inikulin/parse5/releases/tag/v8.1.1); the retained type-only path and unresolved uri-js and configured-registry evidence remain in R57. Checked UTF-8 and XML/report bounds, archive member selection, artifact origin and digest checks, attempt separation, stable profile hashes and read-only workflow producer permissions. Raw test names and failures stay in source artifacts. No configured-registry audit or hosted reader/writer permissions test was performed. |

## R67 Allure integration commit review · December 11, 2026

Staged from `de10c21` on `feat/allure-execution-report`. Scope includes the report converter, pinned standalone Allure generator, manual read-only GitHub workflow and R67 documentation. Existing test runner and Quality Dashboard collection configurations are outside this commit.

| Skill | Outcome and verification |
|---|---|
| code-review | Traced the four source formats through per-attempt selection, normalization, report generation and publication. Added the source workflow conclusion and artifact IDs to the manifest during review so readers can distinguish the combined test outcome from the source workflow's overall outcome and locate each artifact. Missing, ambiguous or incomplete source files become a broken import entry. |
| test-review | Reused headed verification of the standalone HTML generated from real xUnit v3, Jest and Playwright outputs. A derived fixture exercises one failed test, a setup failure and a failed Playwright attempt followed by a passing retry. The retry stays grouped and the final result is counted once. Actual hosted failed and retried reports remain pending. |
| coverage-review | Reconciled 444 case identities across the four real source layers. Allure rendered 439 passed and five skipped. The fixture retained 223 cases and one retry while reporting one failed and one broken entry. This verifies reporting behavior; no application code-coverage changes or estimates are claimed. |
| documentation-review | Checked pinned Node installation, local generation and source manifest instructions against the executed commands, and verified the manual workflow, output paths and seven-day artifact retention with Actionlint and staged inspection. The report guide identifies the original diagnostic artifacts and marks hosted publication pending. |
| test-modernization-skill | Checked [Allure 3 configuration](https://allurereport.org/docs/v3/configure/), [test identities and retry grouping](https://allurereport.org/docs/how-it-works-test-identifiers/) and the [direct xUnit adapter's compatibility](https://allurereport.org/docs/xunit/). Retaining xUnit v3, Jest and Playwright and converting their existing reports avoids changes to test execution or reporting on required jobs. |
| security-review | Checked the reporting-only lockfile's public registry URLs and exact CLI pin, the GitHub read-only permissions, disabled persistent checkout credentials, bound archive reads, attempt timestamps, artifact origin and optional digest validation. The generator publishes case names and outcomes. Failure text, logs, traces and attachments stay in the originating job. The published artifact remains under GitHub repository access. Checked the [GitHub Actions artifact API](https://docs.github.com/en/rest/actions/artifacts). No comprehensive reporting dependency audit or remotely enforced access check was run. |

R67 remains open for publication via the new default-branch workflow and verification with actual failed and retried reports.

<a id="r99"></a>
### R99. Bash 3.2 stops Jest before it runs in CI mode

- **Priority/status** — P2, fixed locally December 11, 2026.
- **Evidence/impact** — With `CI=true`, macOS Bash 3.2 treated the Jest launcher's empty configuration array as an unbound variable under `set -u`. The launcher had already cleared the old results and Jest produced no replacement report.
- **Resolution** — Prepend the local Jest configuration to the positional arguments only when CI is unset. The CI path forwards the original arguments without an empty array.
- **Acceptance** — Verified argument forwarding under Bash 3.2 with CI set and unset. The real CI-mode coverage rerun passed 221 Jest tests with one existing skip and wrote a fresh JUnit report.

<a id="r100"></a>
### R100. Task mutation tests can count requests before interception

- **Priority/status** — P3, fixed locally December 11, 2026.
- **Evidence/impact** — The headed full run reported one flaky delete test. The button was disabled, but the test counted zero requests before Playwright's asynchronous route handler observed the first request. The same test passed on retry.
- **Resolution** — Wait for the first intercepted request before testing repeat submission. Keep the response pending and the exact request-count assertions for both the blocked submission and the explicit retry.
- **Acceptance** — Verified 36 passes with retries disabled: the create, update and delete cases each ran three times on all four configured UI viewports.

<a id="r101"></a>
### R101. Routing and account state can diverge across tabs

- **Priority/status** — P2, fixed and verified locally December 11, 2026.
- **Evidence/impact** — `App` observes storage events for routing. `AuthProvider` reads storage only on mount and on its own login or logout calls. If another tab changes the signed-in account, the first tab can keep the previous username or admin affordances while API clients read the new token. The server still enforces authorization. [Routing token](../todo-frontend/src/App.js#L93) · [Account state](../todo-frontend/src/context/AuthContext.js#L20) · [Request token](../todo-frontend/src/components/TodoList.js#L17)
- **Action and acceptance** — Give one session owner responsibility for applying token changes and publishing the current account to routes and API consumers. Verify logout and account switches in two tabs, including clearing role-dependent UI and discarding prior-account work.
- **Review comment** — Keep an admin tab open while a second tab signs out and signs in as a regular user. Check that the first tab updates the displayed identity, removes admin navigation, and discards any response started under the old session.
- **December 11 verification** — The auth provider synchronizes storage events and resets workspace state when the token changes. In two headed tabs, admin logout removed the old workspace, member login left admin navigation unavailable, and a delayed admin response could not repopulate the old view. The focused Jest route regression checks the same pending response.

<a id="r102"></a>
### R102. Push registration acknowledges updated keys without saving them

- **Priority/status** — P3, fixed and verified locally December 11, 2026.
- **Evidence/impact** — The controller validates a submitted subscription and returns success. `SubscriptionService.Save` leaves an existing user/endpoint row unchanged, including its keys. If the same endpoint is submitted with new valid keys, delivery continues using the stored old keys. The cryptographic validation policy also lives on the EF-backed persistence service and is called from both the controller and sender. [Registration](../todo-backend/src/TodoBackend.Api/Features/Push/PushController.cs#L19) · [Persistence](../todo-backend/src/TodoBackend.Api/Features/Push/SubscriptionService.cs#L49) · [Send path](../todo-backend/src/TodoBackend.Api/Features/Push/WebPushSender.cs#L16)
- **Action and acceptance** — Keep subscription validation independent of storage and give registration explicit save-or-update semantics. Verify that a repeated identical registration leaves one row and a same-endpoint registration with new valid keys delivers using the new keys.
- **Review comment** — Submit two valid registrations for the same user and endpoint with different keys. Check that the second registration leaves one row and that the delivery path reads the second key pair. A successful HTTP response alone cannot verify this behavior.
- **December 11 verification** — A parameterized SQLite upsert stores both replacement keys on the existing subscription. Expiry cleanup also matches the keys used by the in-flight send so it cannot delete a newly rotated subscription. The focused .NET suite verified persisted replacement keys and the subsequent reminder delivery through a fake sender. The headed API check verified that the public response still contains one redacted subscription.

<a id="r103"></a>
### R103. The Bash compatibility fix changes the Jest report policy hash

- **Priority/status** — P2, fixed locally December 11, 2026. Identified in code, coverage and security review.
- **Evidence/impact** — The launcher is a pinned input in both `frontend-coverage-v2` and `frontend-execution-v1`. The R99 fix changes its SHA-256 while retaining the Jest arguments, dependencies and report configuration for CI. The collector would reject new Jest execution and coverage reports without the updated approval. [CI policy](../quality-dashboard/ci-policy.json) · [Policy validation](../sh-scripts/quality_ci.py)
- **Resolution and acceptance** — Add the exact staged launcher digest as an alias in both profiles. A local policy replay confirmed that each accepts the previous and new launcher and emits the same fingerprint for both. Verify collection from a post-merge attempt when its artifacts are available.

## Allure automation and test-run follow-up commit review · December 11, 2026

Staged against `ad88b78` on `feat/allure-execution-report`. Scope covers the automatic regression report workflow and source-attempt selection, local Allure conversion and launchers, the launcher map and report guide, the Jest launcher and CI policy compatibility fix, the Playwright request-count synchronization, and this ledger. R44, R101 and R102 record application findings from the SOLID review. Their fixes remain open.

| Skill | Outcome and verification |
|---|---|
| code-review | Traced the workflow gate, exact source attempt, documentation-only path, report parsing, grouping, and shell exit propagation. Fixed R103 after reviewing the launcher as a protected CI source file. Actionlint passed. A read-only GitHub replay imported all four expected artifacts for attempt 1 of run 48756341176 and rendered 444 cases with 439 passed and five skipped. Hosted trigger behavior and publication remain pending under R67. |
| test-review | The Playwright case waits for interception with the response held, then retains exact request counts for the blocked duplicate and successful retry. Reused the matching 36 headed checks across the four configured viewports with retries disabled. Reused the Bash 3.2 argument check with CI set and unset and the CI-mode Jest rerun with 221 passed and one skipped. |
| coverage-review | Reused the local report containing 588 cases and one grouped retry across native, Jest and headed Playwright inputs. The CI replay covers source selection and successful import, and the policy replay checks fingerprint continuity for Jest coverage and execution. Hosted documentation-only, failed and retried attempts still need verification. No new changed-line coverage measurements were collected. |
| documentation-review | Matched the pinned CLI installation, launcher arguments, workflow event, artifact location and retention to implementation. The launcher map verified all 18 Bash and batch pairs. Windows execution was inspected statically. |
| test-modernization-skill | Checked the official guidance for [Playwright polling](https://playwright.dev/docs/test-assertions#expectpoll), [Allure case identity](https://allurereport.org/docs/how-it-works-test-identifiers/), and [GitHub completion events](https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows#workflow_run). The changes use installed Playwright 1.55.1 and Allure 3.34.1 on Node 24 and preserve existing runners and artifact formats. |
| security-review | Checked same-repository/default-branch restrictions, read-only token permissions, disabled Git credential persistence, isolated npm install without lifecycle scripts, artifact origin/digest and ZIP bounds, and local report path checks. The archived artifact contains test identifiers and statuses. No new package or lockfile change, advisory scan, or hosted permissions validation. [GitHub Actions secure use](https://docs.github.com/en/actions/reference/security/secure-use) |

<a id="r108"></a>
### R108. Toast tests call the removed window helper

- **Priority/status** — P3, fixed and verified locally December 11, 2026. Identified during code and test review.
- **Evidence and impact** — The R44 change removes the window-level toast helper. Two Jest suites still invoked it to dismiss a notification. Their dismissal assertions would fail with the staged provider.
- **Resolution and acceptance** — Use the toast context's `removeToast` API in those suites. Verify removal by ID, including that removing one notification leaves an unrelated persistent notification visible. Both suites passed in the 106-test focused Jest run.

## SOLID follow-up commit review · December 11, 2026

Staged against `fba3ecb` on `fix/solid-review-items`. Scope includes R44 history and toast changes, R101 cross-tab session reset and login completion, R102 subscription rotation and expiry, focused regressions, and the architecture and review documentation. R104–R107 remain open.

| Skill | Outcome and verification |
|---|---|
| code-review | Traced both delete entry points through command registration, ID-bound Undo and Redo, and late completion. Checked session remount behavior and traced authenticated push registration through persistence and expiry cleanup. Identified and fixed the obsolete test calls in R108. |
| test-review | The history regression asserts which commands ran. The routing regression releases a delayed admin response after the session changes. Push tests assert stored keys and delivery using the replacement keys through the fake sender. Updated toast tests exercise removal by ID through the context and preserve the unrelated persistent notice. The focused Jest run passed 106 tests across 12 suites. |
| coverage-review | Reused two headed browser scenarios and 32 focused .NET passes for the unchanged application and backend test code. Together with the focused Jest run, these exercise both delete notifications, stale Undo, Redo, cross-tab session change, delayed responses, key replacement and an expired response after rotation. No new line or branch coverage measurement was collected. |
| documentation-review | Moved the detailed design findings under Open review items and checked all four anchors. Updated the architecture and Undo/Redo guide for account changes, per-command notification Undo, and key-aware expiry. The guide retains the interrupted-write limitation recorded in R105. |
| test-modernization-skill | Reviewed the existing React 19, Jest 30, Playwright 1.55.1 and EF Core SQLite 10.0.16 paths. Keying the workspace follows React's state reset guidance. Two tabs in one browser context exercise shared localStorage events, and deterministic fake-sender tests verify key rotation. Retain these approaches for the current stack. [React state reset](https://react.dev/learn/preserving-and-resetting-state) · [Playwright multiple pages](https://playwright.dev/docs/pages) · [SQLite UPSERT](https://www.sqlite.org/lang_upsert.html) |
| security-review | Checked token-derived ownership, session reset, bound SQL values, endpoint and key validation, and the redacted push response. The conflict target uses the existing owner and endpoint index. R104 records the remaining shared-browser subscription ownership issue. No live push-provider delivery or new dependency advisory scan was performed. [EF Core SQL guidance](https://learn.microsoft.com/en-us/ef/core/querying/sql-queries) |

## Design pattern review · December 11, 2026

Reviewed the uncommitted R44, R101 and R102 changes on `feat/allure-execution-report` and traced their callers through React history, session and notifications, the C# push endpoints and reminder worker, and service-worker notification delivery. This was a static review.

The Command pattern gives Undo and Redo one place to order actions. Session-scoped React providers discard the old workspace and its state after an account switch. The backend's push adapter (`IPushSender` and `WebPushSender`) gives the reminder worker a replaceable delivery dependency, with a fake sender already used in tests. EF Core and its scoped `DbContext` provide the persistence boundary for the current SQLite application. [History design](architecture/undo-redo-design.md) · [Application architecture](ARCHITECTURE.md)

<a id="r104"></a>
### R104. Browser push subscription state outlives account ownership

- **Priority/status** — P2, fixed and verified locally. Pattern reviewed: Singleton and session scope.
- **Evidence and impact** — The module-level push service reads the browser's existing service-worker subscription, and Settings treats its presence as enabled for the current user. Server registration and removal are account-specific, and the database permits the same endpoint for different users. On a shared browser profile, a previous account's reminder can still display its task title after an account switch. A later sign-in can also show Enabled before the active account has registered that endpoint. [Push service](../todo-frontend/src/services/pushService.js#L18) · [Settings initialization](../todo-frontend/src/hooks/usePushNotifications.js#L15) · [Subscription index](../todo-backend/src/TodoBackend.Api/Data/TodoDbContext.cs#L67) · [Notification display](../todo-frontend/public/sw.js#L28) · [PushManager subscription scope](https://developer.mozilla.org/en-US/docs/Web/API/PushManager/getSubscription)
- **Action and acceptance** — Keep the browser adapter separate from account-owned registration state and reconcile the exact endpoint for the current account. Define how an endpoint is detached or explicitly transferred when accounts change. Verify that a second account on the same browser cannot inherit Enabled state or receive the prior account's task text.
- **Verification** — Settings reconciles the active account and actual browser endpoint before showing Enabled. Explicit registration transfers a matching subscription to one owner. Notification payloads and the service worker omit task text. A headed scenario verified account switch, explicit transfer and disable against the local API. A browser check of queued legacy payloads rendered a generic notification. Live push-provider delivery was outside these checks.

<a id="r105"></a>
### R105. Retrying an unconfirmed Undo can restore the same task twice

- **Priority/status** — P2, fixed and verified locally. Pattern reviewed: Command and compensating operations.
- **Evidence and impact** — Undo restores a deleted task through a create request and only records the replacement ID once a response arrives. History leaves the command on the Undo stack when the request rejects. If the server commits the restore but the response is lost, retrying can create a second task. R44 covers stale notifications and competing controls. The uncertain server outcome is a separate path. [Restore command](../todo-frontend/src/hooks/useCommands.js#L188) · [History failure handling](../todo-frontend/src/hooks/useHistory.js#L82) · [Create endpoint](../todo-backend/src/TodoBackend.Api/Features/Todos/TodoController.cs#L22) · [Idempotent compensation guidance](https://learn.microsoft.com/en-us/azure/architecture/patterns/compensating-transaction)
- **Action and acceptance** — Give each logical restore operation an identifier scoped to the owner and return the same restored task when that operation is retried. An intentional new Undo after a successful Redo needs a new operation identifier. Verify with a controlled response failure after persistence that retry leaves one task and Redo removes it.
- **Verification** — The restore command retains an owner-scoped operation key until Redo succeeds. A headed test persisted the first restore and dropped its response, then confirmed a retry returned the same task and Redo removed it. Concurrent requests using the same key returned one task for the same owner. Different owners can use the same key independently. A previously consumed key returns HTTP 410 after the restored task is deleted.

<a id="r106"></a>
### R106. The command factory silently depends on React context

- **Priority/status** — P3, fixed and verified locally. Pattern reviewed: Factory and dependency injection.
- **Evidence and impact** — `createCommands` calls a React hook from inside a nested `try` and suppresses failures by using a null history callback. This makes a factory call outside React, or under a missing provider, appear to succeed without recording history. The current list and confirmation route have a provider. [Command factory](../todo-frontend/src/hooks/useCommands.js#L27) · [React Rules of Hooks](https://react.dev/reference/rules/rules-of-hooks)
- **Action and acceptance** — Resolve the history dependency at the component or custom-hook boundary and pass it explicitly to command construction. Verify that the factory can run in isolation and that each live delete entry point registers exactly once.
- **Verification** — Both live delete entry points inject the history callback into the factory. The headed check exercised the shared history through the deletion and restore flow. The factory can be constructed in isolation without loading the React history context.

<a id="r107"></a>
### R107. The in-app reminder poller has no notification consumer

- **Priority/status** — P3, fixed and verified locally. Pattern reviewed: polling and notification delivery.
- **Evidence and impact** — The task list starts a 30-second poller that calls `showReminderToast`. The toast provider exposes `showToast` and has no `showReminderToast` method. When a reminder is due, the call fails inside a caught error and the Settings claim about in-app reminders is unmet. [Poller](../todo-frontend/src/hooks/useReminderScheduler.js#L6) · [Toast provider](../todo-frontend/src/context/ToastContext.js) · [Settings fallback](../todo-frontend/src/components/Settings.js#L33)
- **Action and acceptance** — Connect the fallback to a supported notification adapter with session-scoped deduplication. Verify that a due reminder appears once across repeated polls with Web Push unavailable, and that a session switch discards the previous account's pending reminder work.
- **Verification** — The in-app fallback uses the toast provider to deduplicate task revisions within a session. Headed checks showed a due reminder once across polling and reopening the list, then confirmed that signing out aborts old reminder polling before another account signs in.

The focused regressions passed locally on `fix/design-pattern-review` from `a2439b2`: 112 Jest tests in 13 suites and 50 .NET tests. The three headed scenarios passed, and both the frontend production build and .NET build succeeded.

### Shared-account stale edits

The chosen policy is last-save-wins for submitted fields. Added an HTTP regression in [TodoHttpTests.cs](../todo-backend/tests/TodoBackend.Tests/TodoHttpTests.cs) with two clients that sign in separately as the same user. Both read the original task. The first saves a higher priority, and the second submits a new title alongside its stale priority. The final read verifies that the second payload wins for both fields. A headed Playwright API check passed this sequence against the seeded backend.

The subsequent full run passed all 158 C# tests, including the stale-edit regression.

<a id="r109"></a>
### R109. The local dashboard misses VSTest coverage attachments

- **Priority/status** — P3, fixed locally December 11, 2026.
- **Evidence and impact** — The local importer interpreted Coverlet attachment links relative to the TRX parent. Actual VSTest reports stored them under `TestSettings/Deployment/@runDeploymentRoot` and its `In` directory. The dashboard declined to import execution and coverage from those completed runs.
- **Resolution and acceptance** — Resolve links against the TRX-declared deployment when present, preserving the legacy flat layout and rejecting paths outside the expected directory. The Python regression verifies the deployed attachment is selected over a competing flat file and rejects a deployment path outside the run. All 115 tooling tests passed. The local dashboard reported zero import issues after loading the real run.

<a id="r110"></a>
### R110. Undo key generation depends on a secure browser context

- **Priority/status** — P3, fixed locally December 11, 2026. Identified during code and documentation review.
- **Evidence and impact** — The new Undo request used `crypto.randomUUID()` when preparing a restore. That method requires a secure context, so Undo could fail before sending a request when serving the SPA over plain HTTP away from localhost. [Crypto.randomUUID](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/randomUUID)
- **Resolution and acceptance** — Use `crypto.getRandomValues()` to generate a canonical version 4 UUID. The Jest test validates the UUID format and verifies key reuse after a failed restore and rotation after Redo. The full Jest suite passed after the change. No separate HTTP browser run was performed for the final key generator. [Crypto.getRandomValues](https://developer.mozilla.org/en-US/docs/Web/API/Crypto/getRandomValues)

## Design-pattern follow-up commit review · December 11, 2026

Staged against `26efba6` on `fix/design-pattern-review`. Scope is R104–R107 and their regressions, the same-account last-save-wins regression, the R109 local dashboard attachment fix, R110 browser compatibility, and the corresponding architecture and ledger updates. The user requested one combined commit for these pending changes.

| Skill | Outcome and verification |
|---|---|
| code-review | Traced both delete entry points into shared history, key reuse, owner-scoped restore transactions, and replay after Redo. Checked explicit push ownership transfer, stale expiry handling, fallback polling cancellation, and deployment-relative coverage lookup. Fixed R110 during review. |
| test-review | Checked delayed and repeated callbacks, both independently authenticated stale-edit clients, live restore replay after a dropped response, explicit push transfer, and a competing coverage attachment fixture. Final full Jest rerun passed 226 tests with one skip. The earlier full run's C# and Playwright paths passed 158 and 204 tests respectively. |
| coverage-review | Reused the full suite's 597-case execution report and existing coverage and bounded mutation evidence. The 115-test tooling rerun covers the final importer. The new UUID assertion covers the final frontend delta. No changed-line measurement or live provider delivery is claimed. |
| documentation-review | Reconciled last-save-wins for submitted fields, restore receipt lifetime and HTTP 410 behavior, explicit push transfer, generic notifications, and session-scoped fallback with the implementation. Verified R104–R110 anchors and staged whitespace. Fixed the R110 implementation to keep Undo usable on plain HTTP. |
| test-modernization-skill | Retained current runners, Playwright 1.55's network interception for the lost-response case, and deterministic native and Jest regressions. Compared the [Playwright route documentation](https://playwright.dev/docs/api/class-route#route-fetch) and [React Rules of Hooks](https://react.dev/reference/rules/rules-of-hooks) to the exercised boundaries. |
| security-review | Verified account scope for restore keys, transactional receipt persistence, the bound SQLite ownership update, same-endpoint transfer proof, payload redaction, and resolved TRX path containment. The crypto compatibility fix retains cryptographic randomness. No dependency changes, new advisory scan, live push-provider test, or hosted execution. [SQLite UPSERT](https://www.sqlite.org/lang_upsert.html) |
