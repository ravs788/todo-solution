# U04 — Responsive workspace shell

[Plan](ui-modernization-plan.md) · [Pastel foundations](ui-modernization-foundations.md) · [Review ledger](../../../REVIEW.md#r33)

Completed December 9, 2026 on `feat/ui-modernization-implementation`. U04 replaces the authenticated inline navigation with [AppShell](../../../../todo-frontend/src/components/AppShell.js). The task/admin/settings content will continue migrating in U05–U08.

## Implemented behavior

- One wrapping pastel header contains the task brand, history actions, theme toggle and Logout. Primary links remain visible without a hidden mobile menu. Home/Create Todo/Settings retain their paths; Admin Panel visibility and its route use the same existing admin-role condition.
- React Router NavLink provides active-route semantics. Home uses an exact match so it does not remain selected on other top-level screens.
- A first-position skip link moves keyboard focus to the named main workspace. The main target is programmatically focusable and has a visible keyboard outline. Authenticated screens now have one main landmark.
- Removed the extra TopBar mounts in task/admin views. Logout clears the existing history context, toast messages and authentication context/storage, then navigates to `/login`. Signing in from that route or a protected URL returns to the task list. Backend token validation/ownership rules are unchanged.
- HistoryControls and ThemeToggle now use the shared native Button styling. Existing undo/redo handlers, limits, titles and accessible names are preserved. Keyboard shortcut listeners are scoped to the mounted authenticated shell. The browser helper locates the named Action history group rather than assuming buttons live inside a navigation landmark.
- Shared Button/Feedback import their own stylesheet so other consumers can adopt them independently. Workspace styles keep the main frame useful at desktop widths while leaving unmigrated feature layouts intact. At U04 the unused old TopBar component/test were retained; U10 removes them after verifying there are no application consumers.

## Verification

| Check | Result / evidence |
| --- | --- |
| Frontend suite | **190 passed, 1 existing skip, 29 suites**. New shell tests cover active links, conditional admin navigation, a single logout callback and skip/main focus. Existing history tests retain enabled/disabled/callback assertions; obsolete inline-opacity assertions were removed when presentation moved to CSS. `/private/tmp/todo-u04-jest-final.log`. |
| Focused real workflows | **3 passed**: owner/admin navigation/logout plus undo/redo, headed, zero retries. `/private/tmp/todo-u04-focused.log`. |
| Responsive shell matrix | **8 passed**: owner and admin on default UI, 375×812 touch/mobile, 768×1024 tablet and 1280×800 desktop projects. Both themes checked in each case. Assertions cover visible/reachable header controls, active links, one logout, one main, keyboard skip focus, browser storage cleanup and owner login after admin logout. `/private/tmp/todo-u04-matrix.log`. |
| Primary UI acceptance | **24 passed, 1 deferred recovery skip**, headed bundled Chromium, Node 24, one worker, zero retries; includes CRUD, reorder, tags, history, registration/approval, foundations and shell scenarios. `/private/tmp/todo-u04-ui.log`. |
| Production build | Passed. Reported gzip **95.66 kB JS (+377 B)** and **37.72 kB CSS (+419 B)** against the preceding U03 build. `/private/tmp/todo-u04-build.log`. |
| Visual inspection | Desktop light settings/header and narrow dark admin/header inspected. Matrix screenshots/report preserved locally under `tests-e2e/test-results/ui-modernization/u04/shell-matrix/`. These are ignored diagnostics, not committed visual snapshots or hosted CI results. |

An initial toolbar-edit script matched a hook cleanup return instead of the component return; parser failures caught it. The existing handlers were restored unchanged, and the final Jest/history/browser checks passed. The initial failed log is retained at `/private/tmp/todo-u04-jest.log`. This implementation-time regression was fixed before commit and is recorded with R33's shell work.

## Remaining work and limits

R33 is closed locally: the shell's navigation/logout/main/focus issues are verified across the configured widths. This does not close task-specific layout/read/mutation work in R34–R36. A separate legacy AdminPanel problem was visible in dark screenshots: inherited pale text on a hardcoded light table. The computed Username foreground/background ratio is about **1.10:1** (R37, planned U08). Do not count the shell's passing layout tests as proof that all nested content is readable.

Tests were headed per the user's current request; the repository's headless default is unchanged. The existing frontend and in-memory backend were not restarted. No dependency, server API, persistence or recovery implementation changed. Native/backend, Windows, hosted CI, physical-device and comprehensive screen-reader checks were not run for this milestone. All owned browser windows were closed after the checks.

**Next:** U05 — migrate registration/auth states onto the pastel controls and address submission/validation feedback, while keeping recovery unavailable.
