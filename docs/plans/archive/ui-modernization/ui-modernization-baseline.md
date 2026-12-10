# U01 — UI baseline and inventory

[Modernization plan](ui-modernization-plan.md) · [Review ledger](../../../REVIEW.md)

Captured December 9, 2026 from source baseline `3ef98c1`, before modernization source changes. U01 is complete; no application behavior was changed by this milestone.

## Environment and evidence

Existing C# host: `http://localhost:8082`; existing React development server: `http://localhost:3000`. Neither process was restarted. Inspected only the public development task owner and admin accounts; existing data was preserved. Exploratory Playwright CLI used isolated session `todo-modernization`, Chrome **158.0.8127.108**, initially headless. The user subsequently requested headed mode for the remaining local checks. Pinned acceptance tests still use their own lockfile-matched browser; this exploratory capture is not an identical-browser screenshot-diff baseline.

Local, ignored evidence is under `tests-e2e/test-results/ui-modernization/u01/`: 63 PNGs, `observations.json` and a screenshot SHA-256/dimensions manifest. Screenshots are local diagnostics, not committed or published artifacts. The durable inventory and reproduction steps below make them recreatable; rerun captures if the source, browser, data or fonts change.

| Screen/state | Role | Light/dark and widths | Evidence filename pattern |
| --- | --- | --- | --- |
| Login, registration, unavailable recovery | Signed out | Both themes at 1280×800, 768×1024, 375×812 | `login-*`, `registration-*`, `recovery-*` |
| Task list, creation, settings, details, edit, delete confirmation | Active task owner | Same three sizes, both themes | `tasks-*`, `create-*`, `settings-*`, `details-*`, `edit-*`, `delete-*` |
| Active users/admin panel | Admin | Same three sizes, both themes | `admin-*` |
| Failed list GET, failed create POST, held list GET | Task owner | Additional diagnostic captures | `tasks-request-failure.png`, `create-request-failure.png`, `tasks-request-pending.png` |

Representative login, narrow task list, dark task list/form and narrow admin images were visually inspected. The route inventory was captured across sizes/themes; this is not an exhaustive visual review of every image or an accessibility certification. Existing task rows include long synthetic titles and completed/open tasks, tags, priorities and reminders where present. No create/delete/approve/reorder mutation was sent to the real backend during failure probes; intercepted requests returned synthetic 503 responses.

## Observed findings and priorities

| ID | Reproduction and observation | Planned resolution |
| --- | --- | --- |
| R33 | Task owner at 375px: document width **539px**, Logout right edge **539.33px**. No `main` landmark. Admin also displays **two Logout buttons**. | U04: responsive shared shell, one logout path, active navigation and skip/main semantics. |
| R34 | Task list container is **540px at both 1280px and 768px**. At 375px the title/date headings break into narrow letter columns; pagination/action controls crowd or clip. Layout CSS uses `var()` inside media query conditions, which browsers do not support. | U03/U06: correct shared breakpoint rules, then task-specific responsive table/list and paging layout. Do not close merely by widening the desktop container. |
| R35 | Intercept GET `/api/todos` with 503 and reload: screen says **No todos found.**, with zero alerts/error feedback. A held GET also displays the empty-state message rather than a loading state. | U06: distinguish loading, actual empty/filter-empty and failed data loads with an explicit recovery action. |
| R36 | Intercept POST `/api/todos` with 503, enter a title and double-click **Create Todo**: **two POSTs**, zero error feedback, button remains enabled. Input remains present. | U07: submission guard, in-progress feedback, meaningful failure state and safe explicit retry. |

[MDN's custom-property guidance](https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascading_variables/Using_custom_properties) confirms that variables cannot be used in media query conditions. Color/hierarchy consistency and the large logo/card treatment are design opportunities under R31; no unmeasured contrast or usability score is asserted.

## Route, component and state inventory

| Area | Current implementation | Critical checks to preserve |
| --- | --- | --- |
| Auth | `Login`, `Register`, `RecoveryUnavailable`, Auth/Theme contexts | Required/invalid inputs, pending account explanation, login redirect, unavailable recovery |
| Shell/history | Inline authenticated shell in `App.js`; `TopBar` additionally used in some views; `HistoryControls`, `ThemeToggle` | Role-aware routes, logout, undo/redo shortcuts, theme preference, navigation reachability |
| Tasks | `TodoList`, `TodoForm`, `TodoUpdate`, `TodoDetails`, `TodoDelete`, `TagInput` | Owner scope, filtering, pagination, full-order persistence, long titles, completion, tags and reminders |
| Admin/settings | `AdminPanel`, `Settings`, push hooks/service | Later-page approval, current role boundaries, notification permission/capability feedback |
| Styling | `css/index.css`, `theme.css`, `utilities/layout.css`, component styles and inline rules | Reuse existing foundations; migrate scoped consumers to avoid breaking other views |

Login keyboard exploration followed Username → Password → Login. It did not inspect every keyboard workflow or assistive technology. Loading/error/success states on every remaining route, screen-reader use, contrast measurements, 320px reflow/zoom, physical devices and real external push delivery still require later milestone evidence. The initial capture helper used an incorrect Save-button locator, and the held-response helper encountered a route-cleanup error; those are capture limitations, not product failures. A corrected bounded probe completed the 503/double-click measurements; a clean session completed admin captures. The pending-state screenshot was captured before the mock-cleanup error, so it is recorded as an observation rather than a standalone passing automation case.

## Build baseline

With Node 24, `npm run build` completed before source changes. Reported gzip output: **94.76 kB JavaScript**, **36.08 kB CSS** (`main.ea39ce38.js`, `main.b4318e42.css`). Log: `/private/tmp/todo-u01-build.log`; generated build output remains ignored. The log includes a tooling deprecation warning. These are build/bundle measurements, not page-load, Core Web Vitals or interaction-latency results. No Lighthouse score or performance improvement is claimed.

## Reproduction checklist

1. Keep the current seeded apps running; use an isolated Playwright CLI session. For current local investigation, open with `--headed` per the user's latest request.
2. Sign out in that session, inspect login/registration/recovery at the three sizes, and use the application's persisted light/dark preference with a reload.
3. Sign in as `active-task-owner`, repeat task/form/settings/detail/edit/delete views without submitting destructive actions. Sign in as admin separately for approval views.
4. Measure document and task-container widths with DOM layout APIs; count main landmarks and logout controls. Inspect task rows and pagination visually.
5. Mock list GET/create POST failures within the owned browser context. Count POSTs for the double-click probe; do not replay real writes. Remove mocks and close only the owned session when finished.
6. Compare future production builds with equivalent Node/build settings. Keep screenshot comparisons within the same browser/font/data environment.

**Next:** U02 creates concrete mockups and shared visual/state conventions; U03 pilots those foundations on one existing screen before wider migration.
