# U02 — Workspace design direction

[Plan](ui-modernization-plan.md) · [Baseline](ui-modernization-baseline.md) · [Interactive preview](../../../design/ui-modernization-preview.html)

December 9, 2026. U02 establishes a concrete direction for incremental implementation. The HTML preview is a standalone composition with sample data and no backend connection, not a finished application screen. Open it in a browser to switch task list/form, light/dark, and ready/empty/error states; resize it for narrow layouts. Non-preview navigation/actions are deliberately disabled.

## Reference decisions

The plan's linked public references were checked during planning. Adapt their patterns to this app:

| Reference | Adopt | Leave out |
| --- | --- | --- |
| Todoist | A task-first hierarchy, metadata subordinate to titles, low-friction creation | New natural-language parsing, projects, integrations and paid-product workflows |
| Linear | Quiet surfaces, consistent spacing and actions near their subject | Team/project hierarchy and dense power-user workflows |
| Primer | Predictable form labels, feedback states, nav/pagination conventions | A second full component framework |
| Carbon | A small spacing/alignment rhythm and deliberate responsive layouts | Enterprise grid/package adoption |
| WCAG 2.2 guidance | Visible focus, readable contrast, keyboard access, reflow and alternatives to dragging | Any claim of conformance without measured/manual evidence |

These are design inputs, not copied branding/assets or an authenticated external-product audit. No design service or UI package is required.

## Visual and component decisions

| Foundation | Decision and rationale |
| --- | --- |
| Color | Updated to the user’s softer pastel preference: warm lavender canvas `#faf8fc`, warm-white surfaces `#fffefd`, deep text `#302e3e`; pastel-lavender actions `#ddd6f3` with dark text `#382b58`. Dark theme uses muted plum surfaces `#1b1923` / `#25222f` and dusty-lavender actions `#cfc2e8`. Sage and blush identify positive/error states with readable darker/lighter foregrounds. Link/focus/control-border tokens remain distinct from pastel fills. |
| Type | Existing system font stack, 16px body, 14px supporting labels and compact 26–30px page titles. Keep task titles readable rather than forcing dates/title into letter-width columns. |
| Spacing | Reuse existing 4/8/12/16/24/32px scale. New shared control styles use the same values and a small semantic token set; migrate consumers incrementally. |
| Shape | 8–10px controls, 14px panels, subtle borders/shadows. Remove decorative gradients from migrated surfaces. |
| Themes | Both themes are first-class; theme toggle remains accessible. New scoped semantic tokens avoid forcing legacy light-panel overrides onto migrated components. Legacy tokens/styles stay until their consumers migrate. |
| Navigation | One shell with brand, wrapping route links and a separate action area. Active-route semantics, one logout action and a skip/main target. No permanent desktop sidebar needed for four routes. |
| Tasks | Title and activity/reminder metadata grouped; restrained priority/tag badges. Desktop has useful content width; narrow layouts retain readable task blocks and reachable actions. Functional reorder/filter/history behavior is preserved, not specified away by the visual prototype. |
| Forms | Single readable column, paired fields only when space permits, persistent labels/help, clear error summary and action row. Prototype values are sample data. |
| Feedback | Distinct empty, loading, error and success patterns. Error text explains whether the user's input/state remains; retry is explicit. The empty preview represents no tasks, not a failed request. |

## Incremental rollout

U03 implements the user-refined pastel tokens, a minimal shared Button/Feedback and a login-screen styling pilot. It retains actual login fields/routes/behavior and the unavailable recovery state. U04 moves the authenticated shell onto the same foundations. U05–U08 migrate remaining views; U06/U07 resolve the observed task layout/load/mutation findings. Avoid global Bootstrap replacements or selectors that restyle unmigrated screens accidentally.

The prototype demonstrates composition and key states; it intentionally omits live search/filtering, complete CRUD/history/reorder, role enforcement, notification delivery and data persistence. Those remain application responsibilities. Do not treat a pretty preview or a mocked error as their acceptance evidence.

## Verification and limits

Render the preview at the planned 1280/768/375px widths in both themes, inspect task/form and empty/error states, and verify theme/screen controls, form feedback and absence of page overflow. Keep screenshots under ignored modernization evidence, not source snapshots. These checks assess this composition only; keyboard/contrast/assistive-technology checks on the migrated application remain required. The preview uses no external assets, network requests, storage or runtime dependencies.
