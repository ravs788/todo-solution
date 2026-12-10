# UI modernization plan

> Archived December 10, 2026 after completion of this initiative. See the [current operational guide](../../../GETTING_STARTED.md) for day-to-day commands. Milestone evidence retains its original scope and verification limits.

[Documentation index](../../../README.md) · [R31 review item](../../../REVIEW.md#r31) · [Architecture](../../../ARCHITECTURE.md)

Prepared December 9, 2026. **Status: U01–U10 complete.** This plan addresses R31: a modern, consistent look and feel with more reliable interactions. R31 is closed locally with the U10 evidence and the explicit verification limits below.

## Outcome and scope

Make everyday task management clear, calm and predictable across desktop, tablet and mobile layouts. Improve visual hierarchy, consistency, accessibility and feedback while preserving the working application and API contracts. Deliver small changes with a usable application after each milestone.

In scope: application shell/navigation, login/registration and pending-approval messaging, task list/filter/pagination/order/history, task creation/edit/detail/delete, admin approval, settings, themes, push/reminder feedback and shared interaction states. Robustness here means reliable frontend behavior under delays, errors and repeated actions; it is not a claim of backend durability or production readiness.

Keep the C# backend, route/API contracts, authentication/ownership rules, SQLite in-memory lifetime and public development fixtures. Email/password recovery remains deferred and visibly unavailable. New product features, a backend rewrite, database persistence, real-time collaboration, external account integrations and a combined frontend build-tool migration are outside this plan.

## Current baseline and discovery limits

The current source uses React 19, React Router 6, Bootstrap 5, react-app-rewired/react-scripts, CSS variables, light/dark theme context, shared layout CSS, component CSS and inline styling. Inspect the [manifest](../../../../todo-frontend/package.json), [theme rules](../../../../todo-frontend/src/css/theme.css), [layout utilities](../../../../todo-frontend/src/css/utilities/layout.css), [AppShell](../../../../todo-frontend/src/components/AppShell.js), [TodoList](../../../../todo-frontend/src/components/TodoList.js), [TodoForm](../../../../todo-frontend/src/components/TodoForm.js) and [AdminPanel](../../../../todo-frontend/src/components/AdminPanel.js).

Existing design foundations should be consolidated rather than recreated in parallel. Static inspection establishes where styles and behavior live; it does not establish usability, accessibility or performance defects. U01 must inspect the running screens, both themes and failure states before assigning specific defects or claiming improvements.

Earlier verification on December 9 recorded 21 passing primary UI tests and one deferred recovery case after enabling headless mode. That is historical functional evidence, not a fresh visual baseline, accessibility audit or performance measurement for this initiative.

## External references and how to use them

The following public sources were checked on December 9, 2026. They are references for discovery, not a selected theme or a commitment to install their packages. Public pages do not substitute for testing authenticated workflows in those products.

| Reference | Patterns to investigate | Fit and boundary |
| --- | --- | --- |
| [Todoist features](https://www.todoist.com/features) | Task capture, information hierarchy and task metadata | Relevant to a small task application; do not expand scope into natural-language entry, integrations or paid-product features. |
| [Linear product UI](https://linear.app/) | Navigation, task density, restrained hierarchy and contextual actions | Useful comparison for a focused workspace; do not import its organization/team workflow. |
| [GitHub Primer components and patterns](https://primer.style/product/components/) | Forms, empty/loading states, saving feedback, pagination and action menus | Reference component behavior and consistent states; adopting Primer React is not required. |
| [IBM Carbon grid foundations](https://www.carbondesignsystem.com/building-blocks/foundations/2x-grid/overview) | Spacing rhythm, alignment and responsive composition | Inform a small local spacing/layout scale; a complete enterprise design system is unnecessary here. |
| [WCAG 2.2 reference](https://www.w3.org/WAI/WCAG22/quickref/) | Keyboard access, reflow, focus, contrast, target size and status/error communication | Target applicable level AA criteria; record actual manual/automated evidence without claiming certification. |

During U02, capture a small reference board: source URL/date, screen or pattern, what helps this app, what to leave out, and the proposed local adaptation. Produce concrete task-list, task-form and narrow-screen mockups, including light/dark and error/empty states. User-provided examples can refine the direction; absence of a preferred app should not block presenting a coherent proposal.

External design tools are optional. Repository screenshots and mockups are sufficient to start; use an existing design workspace only when it helps compare or collaborate on specific screens. Research does not require sending private task data to an external service. Record a design direction and decisions before propagating it across screens.

## Proposed design direction

Start with a restrained task workspace: soft pastel lavender/sage/blush accents, warm neutral surfaces, clear text hierarchy, compact but readable task rows and generous spacing around forms. Treat this as a starting proposal to compare with U02 mockups, not a final visual specification.

| Area | Proposed direction | Observable result |
| --- | --- | --- |
| Layout | Consistent content width, page headings, action placement and responsive navigation | Users can find the same actions in predictable places; primary actions remain reachable on narrow screens. |
| Typography | System font stack, a small type scale and readable line lengths | Titles, metadata, labels and help text have distinguishable roles without oversized cards. |
| Color/themes | Semantic surface/text/border/action/status tokens for both themes | Status is not communicated by color alone; text and controls remain readable in either theme. |
| Spacing/elevation | Small documented spacing/radius/shadow scales using existing CSS foundations | Remove arbitrary visual variations as each screen migrates. |
| Controls | Shared button, input, field message, badge, panel and feedback conventions | Focus, hover, disabled, loading and error states behave consistently. |
| Task workspace | Clear title/priority/tags/completion/reminder hierarchy and visible filters/page state | Users understand what they are viewing and which action will affect which task. |
| Motion | Brief functional transitions with reduced-motion support | Feedback stays clear without hiding save state or depending on animation. |

Preserve existing routes while restyling their contents. Prefer adapting the table/list before replacing its interaction model. If a narrow-screen card representation is justified by mockups, keep the same actions, ordering/filter semantics and accessible task identification. Provide a keyboard/single-pointer alternative to dragging when implementing accessible reorder; design and verify how it behaves with pagination and filters.

## Technology and library decisions

| Choice | Initial decision and rationale | Revisit when |
| --- | --- | --- |
| React / React Router | Retain installed versions and current navigation. A visual refresh does not require a framework rewrite. | A demonstrated compatibility problem requires a separately reviewed change. |
| CSS variables and existing theme/layout files | Consolidate into documented semantic tokens and scoped component styles. This reuses the current theme mechanism and permits gradual adoption. | A primitive cannot express a required state/layout cleanly. |
| Bootstrap | Retain during incremental migration; avoid adding a second full styling framework. Remove a utility/override only after its consumers migrate. | U03 identifies concrete conflicts and a smaller replacement strategy. |
| Semantic HTML controls | Default for buttons, fields, status messages and lists/tables. Keeps behavior understandable and dependency cost low. | Complex overlays/menus require behavior beyond native controls. |
| [Radix Primitives](https://www.radix-ui.com/primitives/docs/overview/accessibility) | Optional candidate for complex focus/keyboard interactions, not a preselected dependency. Its documentation covers these behaviors; application labels/styling still need verification. | A bounded prototype demonstrates value; verify the exact package's React compatibility, license, bundle impact and maintenance before adoption. |
| Icons | Use a small consistent set with accessible names for icon-only actions. Select one source only if existing assets are insufficient. | U02 establishes the required icons and source/license. |
| Jest / React Testing Library / Playwright | Retain current suites and runner. Extend meaningful behavior assertions and targeted visual checks. | A concrete verification gap justifies a small, separately assessed addition. |
| Build tooling | Keep this work separate from a build-tool migration. [React's CRA deprecation guidance](https://react.dev/blog/2025/02/14/sunsetting-create-react-app) is a maintenance consideration, not a reason to mix that migration into the visual refresh. | U01 finds a blocking build/dependency issue; record its own scope and validation before changing tooling. |

No new package or external integration is selected by this document. Avoid adding a UI framework, state manager, form library or notification library just to obtain a modern appearance. Reuse existing history/push/theme behavior and extract shared presentation where consumers need it.

## Delivery milestones

U01–U10 are complete; evidence is linked for every milestone. Use a separate commit for each completed related slice; larger milestones can use smaller named substeps. Keep the entire implementation on `feat/ui-modernization-implementation`, with a commit after every milestone and no push unless requested.

| ID | Status | Milestone | Work and deliverable | Exit criteria | Depends on |
| --- | --- | --- | --- | --- | --- |
| U01 | Complete — [baseline](ui-modernization-baseline.md) | Baseline and UI inventory | Inventory routes, roles, shared styles/components and critical tasks. Capture both themes at the existing viewport sizes; inspect keyboard flow, loading/error states and representative data. Record specific findings and baseline bundle/performance observations where useful. | Reproducible screen/state checklist, dated evidence and prioritized findings; distinguish observed defects from preferences. | None |
| U02 | Complete — [design](ui-modernization-design.md) | References and design proposal | Compare the reference patterns above; prepare task-list, form and narrow-screen mockups with key states. Document layout, theme, density and navigation choices and alternatives. | Concrete mockups plus rationale and a small component/state inventory that U03 can implement. | U01 |
| U03 | Complete — [foundations](ui-modernization-foundations.md) | Tokens and shared controls | Consolidate theme/spacing/type tokens and implement the smallest reused controls/feedback primitives. Pilot on one existing screen before wider use. | Both themes, focus/disabled/loading states and relevant component tests pass; other screens remain usable. | U02 |
| U04 | Complete — [shell](ui-modernization-shell.md) | Shell and navigation | Update TopBar/page shell, heading/action hierarchy, navigation behavior and theme toggle. | All current routes and role-specific navigation remain reachable at desktop and narrow widths; keyboard/focus checks pass. | U03 |
| U05 | Complete — [evidence](ui-modernization-u05.md) | Login and registration | Modernize auth forms, validation, pending-approval explanation and unavailable recovery page. | Valid/invalid/empty inputs, pending account, submission failure and successful routing behave correctly; no recovery capability implied. | U04 |
| U06 | Complete — [evidence](ui-modernization-u06.md) | Task list and organization | Modernize rows, metadata, filters, pagination, details access and reorder affordances. Preserve history controls and stable page/filter state. | Create/read/filter/page/order/history flows pass; long content, empty results and keyboard reorder alternative are verified. | U04 |
| U07 | Complete — [evidence](ui-modernization-u07.md) | Task forms and mutation robustness | Modernize create/edit/details/delete and tag/reminder fields. Preserve input on failure, suppress duplicate submission, handle stale/failed responses and make optimistic rollback understandable. | Relevant successful, delayed, failed and repeated-action cases pass without losing user input or presenting failed writes as saved. | U03, U06 |
| U08 | Complete — [evidence](ui-modernization-u08.md) | Admin and settings | Apply shared patterns to pending/active users, approval pagination, settings and push/reminder states. | Later-page approval, role boundaries, permission denied/unsupported push and backend-restart guidance remain clear and correct. | U04, U07 |
| U09 | Complete — [evidence](ui-modernization-u09.md) | Responsive and accessibility hardening | Complete cross-screen reflow, both-theme contrast, keyboard/focus, touch target, reduced-motion and status/error announcement checks. Fix findings in focused slices. | Evidence matrix covers agreed screens/states; critical issues resolved, remaining limits explicit. | U05–U08 |
| U10 | Complete — [evidence](ui-modernization-u10.md) | Final regression and cleanup | Run primary functional suites and affected viewport cases; review visual baselines and compare measured build impact. Remove only superseded styles/components and update docs. | Acceptance matrix complete, no unintended functional regressions, review ledger/evidence current; R31 eligible for closure. | U09 |

Accessibility and failure handling apply from U03 onward; U09 verifies consistency across screens rather than postponing them until the end. U05 and U06 can be delivered independently after the shared shell is stable. Estimated calendar dates should follow U01's measured scope; this plan does not invent a delivery deadline.

## Interaction robustness checklist

| Situation | Required behavior to design and verify |
| --- | --- |
| Initial load / no data / no filter matches | Distinct, useful states; preserve access to navigation and the relevant next action. |
| Slow save or repeated click | Clear in-progress feedback; prevent duplicate mutations without freezing unrelated controls. |
| Failed save / approval / delete / reorder | Explain failure, preserve recoverable input/state, and reconcile or roll back optimistic UI. Retry is explicit and safe; do not blindly replay a potentially completed write. |
| Expired login / forbidden operation | Distinguish session/permission problems from ordinary validation failures; retain existing authorization and avoid retry loops. |
| Out-of-order filter/search response | Show results for the latest request, not an older response that arrived later. |
| Destructive action / undo | Make the affected record unambiguous; preserve existing undo/redo semantics and show failure if restoration cannot persist. |
| Push unavailable / denied / backend restarted | Explain actual capability and next action without claiming successful delivery or persistence. |
| Validation and long content | Associate messages with fields, preserve values, and handle long titles/tags without hiding essential actions. |

These are acceptance scenarios to investigate, not claims that every corresponding defect currently exists. UI safeguards do not provide backend idempotency or durable storage; if a verified problem requires an API change, log its contract and scope separately.

## Verification and acceptance

Use the [existing test commands](../../../REFERENCE.md#test-commands-and-reports). The repository default is headless; the user has temporarily requested **headed execution for current modernization checks**, so pass `--headed` explicitly. Preserve unrelated browser sessions and the current in-memory backend unless a deliberate data reset is needed. Use descriptive isolated fixtures, mock deterministic failure responses where suitable, and keep live-backend checks for integration behavior.

| Evidence | Per related change | Final acceptance |
| --- | --- | --- |
| Component behavior | Affected Jest/RTL cases for controls, validation, status and errors | Relevant component suites pass; changed behavior assertions remain meaningful. |
| App workflows | Focused Playwright API/UI checks; retain stable roles/labels rather than coupling to new CSS | Primary API/UI suites pass; deferred recovery stays explicitly skipped/excluded. |
| Responsive/theme | Affected widths and both themes; record any viewport-specific skips | Agreed screens at 375×812, 768×1024 and 1280×800, plus default UI; inspect 320 CSS-pixel reflow/zoom as applicable. Emulation is not physical-device certification. |
| Accessibility | Keyboard-only operation, visible focus, labels/error associations and relevant status announcements | Assess applicable WCAG 2.2 AA criteria including text/non-text contrast, reflow, target sizing and dragging alternatives; record manual assistive-technology checks and any limits. Automated scans alone are insufficient. |
| Visual comparison | Dated before/after images for changed screens and important states | Review deliberate light/dark/responsive baselines in a consistent browser/font environment; do not accept all screenshot differences automatically. |
| Performance/build | Record production build/bundle evidence before meaningful dependency changes | Compare equivalent builds; explain material growth or interaction regressions. Set budgets from measured baseline rather than inventing a starting threshold. |
| Backend compatibility | Native tests when contracts/backend code actually change | Existing ownership, approval, order/history and ephemeral-lifetime boundaries remain intact. No native rerun implied by prose-only edits. |

Do not weaken assertions to accommodate a redesign. When semantic markup changes, update the relevant page-object locator and demonstrate the same behavior still holds. New visual snapshots should cover a small stable set of high-value states; they do not replace functional assertions or manual visual judgment.

## Change control, rollback and completion

Keep old shared styles until all known consumers of the replaced rule are migrated; scope new styles to avoid accidental cross-screen overrides. A milestone must leave routes and primary workflows usable and contain its relevant tests/docs/review evidence. If a shared change breaks an unmigrated screen, reduce its scope or revert that slice before continuing. Reverting frontend commits should not require restarting or resetting the backend; never present a data reset as rollback of UI code.

Update R31 with milestone progress, source references, decisions, before/after evidence and remaining findings. Follow [the repository review requirements](../../../../AGENTS.md) before each implementation commit. Close R31 only after U10's evidence supports the agreed scope, not merely when new styling ships. No push, deployment, package installation or application redesign is performed by preparing this plan.

**Next step:** Complete — U01–U10 finished and committed separately; no further modernization milestone is queued. Recovery remains deferred.
