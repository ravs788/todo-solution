# U04 — Responsive shell

[Plan](ui-modernization-plan.md) · [R33](../../../REVIEW.md#r33)

Completed December 9, 2026. AppShell introduced wrapping role-aware navigation, active links, one logout flow, a skip link and named main focus target. Shared history/theme controls preserve existing behavior; logout clears session/history state.

Historical verification: **190 Jest passed / 1 skip**, three focused headed workflows, eight owner/admin viewport checks and primary headed UI **24 passed / 1 recovery skip**. Build passed. R33 closed locally; task layout and legacy admin contrast were resolved separately later.

No backend/auth contract change or full accessibility certification. Local screenshots remain ignored under `tests-e2e/test-results/ui-modernization/u04/`.
