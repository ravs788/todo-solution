# U03 — Pastel foundations and login pilot

[Plan](ui-modernization-plan.md) · [Design direction](ui-modernization-design.md) · [Baseline](ui-modernization-baseline.md)

Completed December 9, 2026 on `feat/ui-modernization-implementation`. U03 implements shared styling/controls and a live login-screen pilot. The [U04 shell](ui-modernization-shell.md) subsequently applies the same foundations to authenticated navigation. Remaining task/admin/form screens are not yet visually migrated.

## Implemented

- [ui.css](../../../../todo-frontend/src/css/ui.css) defines namespaced surface/text/action/border/focus/status tokens, shared control styles and the login composition. It reuses the existing spacing/radius scale and ThemeProvider's `data-theme` selector. Namespacing prevents legacy dark-mode panel overrides from forcing migrated controls back to light surfaces.
- The user's softer pastel preference refines U02: warm-white/lavender surfaces, pastel-lavender actions, sage positive feedback and blush error feedback. Dark mode uses muted plum surfaces and dusty pastels. Text, links, focus and control boundaries use separate higher-contrast tokens; pastel fills are not reused as low-contrast text.
- [Button](../../../../todo-frontend/src/components/ui/Button.js) defaults to a native non-submit action; explicit `type="submit"` remains supported. `busy` sets aria-busy, disables activation and displays a reduced-motion-aware progress mark; `disabled` composes with busy. Variants currently style primary/secondary presentation. Login uses the normal submit button; adoption of pending-submit handling in consumers remains U05/U07 work.
- [Feedback](../../../../todo-frontend/src/components/ui/Feedback.js) uses an alert for danger feedback and a status for informational/positive feedback. Content is rendered as React text/children, not injected HTML.
- [Login](../../../../todo-frontend/src/components/Login.js) now has a named main landmark, compact original task mark, 16px fields, native autocomplete hints, visible keyboard focus, readable error feedback and an explicit recovery-unavailable note. Existing labels, IDs, required fields, login callbacks and register/recovery routes remain intact. There is no backend/authentication behavior change.
- [Shared layout rules](../../../../todo-frontend/src/css/utilities/layout.css) now use supported literal media conditions at 768/1024/1440px. Task containers measure 720px at a 768px viewport and 960px at 1280px, replacing the unintended 540px cap. R34 remains open because task-specific narrow layout/pagination still needs U06.

Shared Button/Feedback now import `css/ui.css` themselves (U04). Import it in other migrated features when using the styles directly. Retain legacy styles for unmigrated screens; do not globally remap all old tokens or add a second component framework. Remove superseded styles only after their consumers migrate.

## Verification

| Check | Evidence and limits |
| --- | --- |
| Jest | 28 suites pass: **186 passed, 1 existing skip**; includes busy-button form/activation behavior and login error alert semantics. `/private/tmp/todo-u03-jest-final.log`. Subsequent palette edits are CSS/SVG only and do not change those assertions/JS paths. |
| Primary application UI | **21 passed, 1 deferred recovery skip**, headed bundled Chromium, Node 24, one worker, zero retries. `/private/tmp/todo-u03-ui.log`. This full run preceded the final pastel-only styling refinement. |
| Final pastel foundations | New `ui-foundations.spec.ts` passed **4 projects** (`ui`, mobile, tablet, desktop), headed/zero retries. It verifies both themes, login page width, 16px inputs, primary action text contrast ≥4.5, input boundary contrast ≥3, visible keyboard focus and successful login/responsive task space. `/private/tmp/todo-u03-pastel-foundations.log`. Specific contrast checks are not a complete accessibility audit. |
| Visual inspection | Initial live pilot captures cover three widths/two themes and an error state. Final pastel light/dark narrow images from the pinned browser were visually inspected. Motion is reduced for stable foundation captures. No automatic screenshot-baseline acceptance. |
| Production build | Final build passes. Reported gzip: **95.28 kB JS**, **37.30 kB CSS**, compared with U01's 94.76 / 36.08 kB. Log: `/private/tmp/todo-u03-build-pastel.log`. No dependency added; bundle growth is shared styling/control code, not a measured page-load regression. |

During review, input boundaries were separated from faint structural panel borders to preserve contrast. Theme-transition screenshots from early exploration are not treated as final-color measurements. Final foundation checks use reduced motion and rendered styles. No native backend tests were required for this frontend-only change, and no real push delivery or full screen-reader/zoom audit is claimed.

Local screenshot/report output remains ignored. All owned exploratory/test browser windows were closed; the existing frontend and in-memory backend were preserved. Current local Playwright checks used explicit `--headed` per the user's temporary request; repository default headless execution is unchanged.

## Remaining scope

R31 stays open. R33 (shell reachability/main/logout) was subsequently closed in U04; R34/R35 (task responsive/read states) to U06, and R36 (create submission/failure behavior) to U07. The new controls provide building blocks; they do not by themselves fix every consumer's async behavior. Registration, task forms and admin/settings will migrate incrementally in their planned milestones.
