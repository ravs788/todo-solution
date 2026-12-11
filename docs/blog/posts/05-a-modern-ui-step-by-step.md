# Small app, real engineering — Part 5: A modern UI, step by step

*Previously: the backend was rewritten from Java to C# in 18 verified checkpoints, while the React frontend kept working against the same API. This post turns to the frontend: a full redesign in ten steps, a move from Create React App to Vite, and serving the app from the C# backend in production.*

## Start by looking properly

The UI had grown feature by feature: forms here, a list there, an admin panel, dark mode added later. Each piece worked, but together they felt inconsistent, and some problems only showed up under specific conditions.

So the redesign didn't start with a design. It started with a baseline: every public, user and admin screen, in both themes, at phone (375px), tablet (768px) and desktop (1280px) widths, including what happens while a request is pending or after it fails.

That baseline found real bugs, not just style issues:

| What the baseline found | Why it mattered |
| --- | --- |
| The page was 539px wide on a 375px phone | Horizontal scrolling on every mobile visit |
| No main landmark, and two logout buttons on the admin page | Harder for screen-reader and keyboard users |
| The task list was capped at 540px and clipped narrow content | Wasted space on desktop, cut-off text on phones |
| A failed or slow task load showed "No todos found" | Users were told their data was gone when the server was just slow |
| Double-clicking Create after a failure sent two requests, with no error shown | Duplicate tasks and silent failures |

The last two are the kind of thing a visual redesign usually misses: they're about *state*, not appearance.

## Ten steps, U01 to U10

Like the backend rewrite, the redesign was split into numbered steps, each finished and verified before the next.

```mermaid
flowchart LR
    subgraph Late[Steps 6–10]
        direction LR
        u06["<b>U06</b><br/>Task list states and keyboard reorder"] --> u07["<b>U07</b><br/>Task forms and failure recovery"] --> u08["<b>U08</b><br/>Admin and settings feedback"] --> u09["<b>U09</b><br/>Focus, themes, reflow and accessibility"] --> u10["<b>U10</b><br/>Regression run and cleanup"]
    end
    subgraph Early[Steps 1–5]
        direction LR
        u01["<b>U01</b><br/>Baseline of every screen, theme and width"] --> u02["<b>U02</b><br/>Design direction and a standalone preview"] --> u03["<b>U03</b><br/>Design tokens, shared controls, login pilot"] --> u04["<b>U04</b><br/>Responsive shell, one logout, skip link"] --> u05["<b>U05</b><br/>Sign-in and registration forms"]
    end
    classDef step fill:#dbe7f3,stroke:#4f7cac,color:#1f2933
    class u01,u02,u03,u04,u05,u06,u07,u08,u09,u10 step
%% alt: Timeline of ten UI steps: U01 baseline, U02 design direction and preview, U03 tokens and shared controls with a login pilot, U04 responsive shell, U05 sign-in and registration forms, U06 task list states and keyboard reorder, U07 task forms and failure recovery, U08 admin and settings feedback, U09 focus, themes, reflow and accessibility, U10 regression run and cleanup.
```

## A design you can click before you build

The design direction was a soft pastel palette: warm lavender and white surfaces, sage and blush for success and warning, and muted plum for dark mode. Both themes share the same layout and typography.

Before changing the app, that direction became a standalone HTML preview with sample data. It let me try layouts and switch themes and states in the browser, without touching real code. It proved nothing about the real app — that came later — but it made design decisions cheap to change.

Some decisions were about what *not* to add:

- **No second UI framework.** The redesign kept React, React Router, semantic HTML and the existing theme system.
- **No external design service.** Public patterns from well-known task apps and design systems informed the layout, without copying their branding.
- **The system font**, and small, fixed scales for spacing and corner radius.

## Tokens first, then one screen

Step U03 introduced semantic design tokens: named values such as "surface", "text", "focus ring" and "control border", each with a light and a dark value. It also added a small set of shared controls: a button and a feedback message.

```mermaid
flowchart LR
    T["Semantic tokens<br/>surface · text · accent · focus · border"] --> B[Shared Button]
    T --> Fb[Shared Feedback message]
    B --> L[Login page<br/>the pilot]
    Fb --> L
    L -->|works in both themes,<br/>all widths| Rest[Then every other screen]
%% alt: Semantic tokens feed a shared Button and a shared Feedback message, which were piloted on the login page first; once it worked in both themes and at all widths, the same approach rolled out to every other screen.
```

Only the login page used them at first. Piloting on one screen showed whether the tokens and controls held up — contrast, focus, both themes, all widths — before rolling them out everywhere.

## State is part of the design

The most valuable work was making every asynchronous state visible and distinct. The task list, for example, now has five states, not two:

```mermaid
stateDiagram-v2
    [*] --> Loading
    Loading --> HasTasks: tasks returned
    Loading --> Empty: no tasks yet
    Loading --> NoMatch: tasks exist, filter hides all
    Loading --> Failed: request failed
    Failed --> Loading: Retry
    HasTasks --> NoMatch: filter changed
    NoMatch --> HasTasks: filter cleared
%% alt: Task list states: Loading leads to HasTasks, Empty, NoMatch or Failed; Failed offers Retry back to Loading; changing or clearing a filter moves between HasTasks and NoMatch.
```

Before, "loading", "failed" and "you have no tasks" all looked the same. Now a failure says so and offers a retry, and an empty filter result is clearly different from an empty account. A slow response can no longer overwrite a newer one either.

Forms got the same treatment. A submit button is disabled while its request is in flight, so a double-click sends one request. A failure keeps what you typed and tells you what went wrong, and retrying is an explicit action, never an automatic replay of a write.

```mermaid
sequenceDiagram
    actor U as User
    participant F as Task form
    participant A as API
    U->>F: Click Create (twice, quickly)
    F->>F: Disable button, show progress
    F->>A: POST /api/todos (only once)
    A-->>F: 503 Service unavailable
    F-->>U: Error message, fields kept, button enabled
    U->>F: Click Create again
    F->>A: POST /api/todos
    A-->>F: 201 Created
    F-->>U: Back to the list
%% alt: Sequence: a quick double-click on Create sends only one request because the button is disabled while pending; when the API fails, the form shows an error and keeps the fields; an explicit second click succeeds and returns to the list.
```

## Accessibility as a checklist, not an afterthought

Step U09 went across every screen for things that are easy to break:

- each route sets a useful page title and moves focus to the main heading
- a skip link jumps straight to the main content
- the layout reflows down to 320px wide without horizontal scrolling
- animations respect "reduce motion", and the UI stays usable in forced-colour modes
- date inputs stay readable in both themes

These were targeted checks, not a formal accessibility audit or a test on physical devices, and the records say so.

## Cleaning up as you go

The last step removed components and styles that were no longer used anywhere. The frontend test count actually went *down* in that step, because tests for deleted components went with them. That's a healthy sign: tests should describe the product you have, not the one you used to have.

## Before and after

Here is the same task list, with the same demo tasks and the same backend: as recorded in the baseline in step U01, and after step U10.

![The task list before and after the redesign on a desktop screen. Before: a bright blue header, and a table squeezed into a narrow centre column with headings broken one letter per line. After: a calm header with the app name, Undo, Redo, theme and Logout, a filter panel, and a full-width table with readable dates, priority and tag labels, and action buttons.](images/05/screenshot-task-list-desktop.png)

*Desktop, 1280px wide. The old list was capped at 540px, so even short headings wrapped one letter per line.*

![The task list before and after the redesign on a 390px phone. Before: the navigation and table run off the right edge of the screen and the action buttons are cut off. After: the header, navigation, filters and the first task, shown as a card, all fit the screen.](images/05/screenshot-task-list-phone.png)

*Phone, 390px wide. Before, the page was wider than the screen; after, each task becomes a card that fits.*

## Leaving Create React App

The original frontend was built with Create React App. A dependency audit showed 105 affected package entries, several critical, many of them coming in through Create React App's own toolchain. Create React App itself has been deprecated by the React team, so patching around it wasn't a long-term option.

The frontend moved to **Vite** for development and production builds, with **Jest** running on its own for unit tests:

```mermaid
flowchart LR
    subgraph Before
        direction TB
        CRA[Create React App<br/>react-scripts] --> Dev1[Dev server]
        CRA --> Build1[Production build]
        CRA --> Test1[Jest, wrapped]
    end
    subgraph After
        direction TB
        Vite[Vite] --> Dev2[Dev server with API proxy]
        Vite --> Build2[Production build]
        Jest[Jest with Babel and jsdom] --> Test2[Unit tests]
    end
    Before ==> After
%% alt: Before: Create React App's react-scripts provided the dev server, the production build and a wrapped Jest. After: Vite provides the dev server with an API proxy and the production build, and Jest runs on its own with Babel and jsdom.
```

The same test assertions had to pass before and after. One small consequence: the app's `index.html` moved from `public/` to the project root, which is where Vite expects it. A stale Create React App process later tripped over exactly that, a reminder that tooling changes can outlive their commit.

At the same time, the whole project was aligned on one pinned Node.js version for local development, the editor and CI, enforced by a wrapper script.

## One deployable: the API serves the app

Until now the frontend and backend ran as separate processes. For production, the C# backend now serves the built React app itself:

```mermaid
flowchart TB
    Req([Incoming request]) --> Q{Path}
    Q -- "/api/... · /health · OpenAPI" --> API[Handled by the API]
    Q -- "a file that exists, e.g. /assets/app.js" --> File[Served from the bundle]
    Q -- "a missing asset, e.g. /assets/old.js" --> NF[404, not the app]
    Q -- "an app route, e.g. /todos/42" --> Index[index.html,<br/>React Router takes over]
%% alt: Request routing in production: API, health and OpenAPI paths go to the API; existing files are served from the bundle; missing asset files return 404; extensionless app routes such as /todos/42 return index.html so React Router can handle them.
```

The rules are deliberately careful. Deep links like `/todos/42` work after a refresh, but a missing JavaScript file returns a real 404 instead of the app's HTML, which would otherwise fail in confusing ways. A publish script builds the frontend with same-origin API URLs and packages both parts together.

Production also needs a first admin account. Instead of a hard-coded default, the backend now creates one from configuration at startup if it doesn't exist, stores only a BCrypt hash, and refuses to start in Production without that configuration. If an account with that name exists with a different role or status, startup stops instead of silently changing it.

## Faster feedback while developing

Two smaller changes made daily work smoother: the backend runs under hot reload during development, so code changes apply without a restart, and the browser tests gained a preflight check that the backend is running and seeded before they start.

## What I learned

> **In short:** design the states, not just the screens, and change one layer at a time.

- **Baseline before you redesign.** The most important findings were bugs, not colours.
- **Make every state visible and distinct**: loading, empty, no match, failed, retrying.
- **Pilot shared pieces on one screen** before rolling them out.
- **Prevent duplicate writes in the UI**, and never retry a write automatically.
- **Delete what you no longer use**, including its tests.
- **Don't patch around a deprecated toolchain.** Move, and prove the same tests pass.
- **Be precise about what "serve the app" means** for API routes, files, missing assets and deep links.

## Next

The app now looked and behaved like a product. But how good were the tests? In part 6, we go beyond code coverage: mutation testing, a quality dashboard that tracks trends across runs, unified test reports, and a faster CI pipeline.

---

## The series: Small app, real engineering

1. [Part 1: Getting something working](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-1-getting-something-working/)
2. [Part 2: Features that make it feel real](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-2-features-that-make-it-feel-real/)
3. [Part 3: The CI marathon](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-3-the-ci-marathon/)
4. [Part 4: Rewriting the backend from Java to C# without touching the frontend](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-4-rewriting-the-backend-from-java-to-c-without-touching-the-frontend/)
5. **Part 5: A modern UI, step by step** (you are here)
6. [Part 6: Beyond code coverage](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-6-beyond-code-coverage/)
7. [Part 7: Discipline that makes AI-assisted work trustworthy](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-7-discipline-that-makes-ai-assisted-work-trustworthy/)
8. [Part 8: Lessons and what's next](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-8-lessons-and-whats-next/)
