# U02 — Design direction

[Plan](ui-modernization-plan.md) · [Standalone preview](../../../design/ui-modernization-preview.html)

Completed December 9, 2026. Chose warm lavender/white surfaces, sage/blush feedback and muted plum dark surfaces, with distinct readable text, focus and control-boundary tokens. Both modes share layout and typography.

Reused the system font, small spacing/radius scales, semantic controls and existing theme context. One wrapping shell, readable task metadata, single-column forms and explicit loading/empty/error states guide the implementation. No second component framework or external design service was adopted.

The preview uses sample data and demonstrates task/form layouts and theme/state switching. It is not evidence of working CRUD, authorization, persistence or accessibility conformance; application verification followed in U03–U10.
