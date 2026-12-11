# Small app, real engineering — Part 1: Getting something working

*This is the first post in a series about building a full-stack Todo application, with AI assistance, and then everything around it: tests, CI, a backend rewrite, a redesign, and quality reporting.*

## Why a Todo app?

Everyone builds a Todo app. That is exactly why I picked one.

When the domain is boring, nothing about the product hides the engineering. A Todo list needs authentication, data ownership, forms, lists, validation, and persistence. That is enough surface to practise testing, CI, and deployment properly. It is also small enough that the interesting problems are the delivery problems, not the business rules.

The goal was never "ship a Todo app". The goal was to see how far a small app could be pushed towards the way a production system is built, and to learn how well AI assistance holds up when the engineering standards get stricter.

## The first version

The first version had three parts:

- **A React frontend** created with Create React App: a login page, a list, and forms to create, edit and delete tasks. Authentication state lived in a React context.
- **A Spring Boot backend** on Java 17: REST controllers, Spring Data JPA, Spring Security with JWT tokens, SQL Server as the database, and OpenAPI documentation.
- **A browser test** written with Playwright, checking that the basic flow worked end to end.

```mermaid
flowchart LR
    User([User]) --> Browser
    subgraph Browser[Browser]
        React[React app<br/>Create React App]
        Auth[Auth context<br/>JWT in storage]
        React --- Auth
    end
    subgraph Backend[Spring Boot · Java 17]
        Security[Spring Security<br/>JWT filter]
        Controllers[REST controllers]
        JPA[Spring Data JPA]
        Security --> Controllers --> JPA
    end
    Browser -- "HTTPS + Bearer token" --> Security
    JPA --> DB[(SQL Server)]
    PW[[Playwright test]] -. drives .-> Browser
%% alt: Architecture of the first version: the browser runs the React app with an auth context, calls a Spring Boot API through a JWT security filter, REST controllers and Spring Data JPA, backed by SQL Server. A Playwright test drives the browser.
```

*The first version: a single-page app, one API, one database, and a browser test driving the whole thing.*

AI assistance made the first pass fast. Scaffolding a controller, a JPA entity, a React form and a matching test is the kind of work it does well. Within a day the application ran locally and the basic flow worked.

That speed came with a cost, which showed up immediately.

## Lesson one: decide what belongs in the repository

The very first commit included Playwright reports, test-results folders and Allure result files: dozens of generated JSON files that described one test run on one machine. The following days were full of commits like "removed not required files", "removing any log files from being checked-in" and "updated gitignore".

```mermaid
%%{init: {"themeVariables": {"xyChart": {"plotColorPalette": "#4f7cac"}}}}%%
xychart-beta
    title "Commits in the first days"
    x-axis ["Day 1", "Day 3", "Day 7", "Day 8", "Day 9"]
    y-axis "Commits" 0 --> 18
    bar [2, 16, 3, 10, 3]
%% alt: Bar chart of commits in the first days: day 1 had 2, day 3 had 16, day 7 had 3, day 8 had 10 and day 9 had 3.
```

*Day 3 was the busiest day of the first week, and most of its commits were cleanup: removing generated files and fixing `.gitignore`.*

It is a small thing, but it set a pattern for the whole project. Generated output in version control causes noisy diffs, merge conflicts, and confusion about which results are current. The fix is boring: write the `.gitignore` before the first run, not after. Later in the project, the same principle came back in bigger forms: generated reports, build folders, deployment bundles and local databases all have to be kept out deliberately.

## Making it easy to run

Next came start scripts. First Windows batch files to start the backend and the frontend, then shell scripts so the same thing worked on macOS and Linux. A "fix everything for Mac" commit says a lot about how many small differences there are between platforms: file permissions, path handling, and the commands themselves.

```mermaid
flowchart LR
    Dev([Developer]) --> Win[Windows<br/>.bat scripts]
    Dev --> Nix[macOS / Linux<br/>.sh scripts]
    Win --> Tasks
    Nix --> Tasks
    subgraph Tasks[Same tasks on every platform]
        direction TB
        RB[Run backend]
        RF[Run frontend]
        TB[Run backend tests]
        TF[Run frontend tests]
        TA[Run all tests]
    end
%% alt: Windows batch scripts and macOS or Linux shell scripts both run the same tasks: run backend, run frontend, run backend tests, run frontend tests, run all tests.
```

The scripts mattered more than they seem to. A project that needs a page of instructions to start gets started less often. Over time these scripts grew into the main way to run the app, the tests and the reports, and each one ended up with a matching script for the other platform.

## Thinking about deployment early

Within the first week, the project gained deployment templates and a written comparison of hosting options: static hosting for the frontend, an app service for the backend, and a free-tier database option. None of it was deployed yet. Writing it down early forced useful questions: which settings differ between environments, where secrets live, and what has to be true for the frontend to find the backend.

| Part | Planned hosting | Question it forced |
| --- | --- | --- |
| Frontend | Static web hosting | How does the built app find the API? |
| Backend | Managed app service | Which settings and secrets differ per environment? |
| Database | Free-tier managed database | What happens to data between deployments? |

The first GitHub Actions workflows arrived at the same time: one each for backend tests, frontend tests and end-to-end tests. They were simple, and, as part 3 will show, much harder to keep green than to write.

## From one user to many

The first version effectively had one user. The next step made it a real multi-user application:

- **Registration** for new users.
- **Per-user Todos**: every task belongs to an owner, and the API only returns your own.
- **An admin role**, with an admin panel to manage users.
- **Password reset** and a "forgot password" flow.

```mermaid
erDiagram
    USER ||--o{ TODO : owns
    USER {
        long id
        string username
        string password "hashed"
        string role "USER or ADMIN"
        string status "PENDING or ACTIVE"
    }
    TODO {
        int id
        string title
        boolean completed
        datetime startDate
        string username "owner"
    }
%% alt: Data model: a user with id, username, hashed password, role and status owns many Todos, each with id, title, completed flag, start date and owner username.
```

Every request carries a token, and the backend decides what that token is allowed to see:

```mermaid
sequenceDiagram
    autonumber
    actor U as User
    participant F as React app
    participant A as API
    participant D as Database
    U->>F: Sign in
    F->>A: POST /api/auth/login
    A->>D: Find user, check password hash
    A-->>F: Signed JWT
    U->>F: Open my list
    F->>A: GET /api/todos (Bearer JWT)
    A->>A: Validate token, read username
    A->>D: Todos WHERE owner = username
    A-->>F: Only this user's Todos
%% alt: Sequence: the user signs in, the API checks the password hash and returns a signed JWT; later the app requests Todos with the token and the API returns only that user's Todos.
```

On the backend this touched the JWT token provider, the authentication filter, the user details service and the Todo service. Integration tests checked that one user could not see another user's tasks. Test data moved into JSON files so the tests read as scenarios rather than as setup code.

Ownership is the kind of rule that is easy to state and easy to get subtly wrong. Writing integration tests for it at this stage paid off later, when the whole backend was rewritten and those rules had to hold in a new language.

## An in-memory database for speed

SQL Server is a heavy dependency for running tests or trying the app. So the backend gained an in-memory database profile. One setting switches the backend to a database that starts empty and needs no installation.

```mermaid
flowchart LR
    Start([Start backend]) --> Profile{Which profile?}
    Profile -- default --> SQL[(SQL Server<br/>installed and running)]
    Profile -- "in-memory" --> H2[(In-memory database<br/>starts empty, nothing to install)]
    H2 --> Uses[Tests · CI · quick demos]
%% alt: Backend start-up: the default profile uses an installed SQL Server; the in-memory profile starts empty with nothing to install and is used for tests, CI and demos.
```

This was a small change with a long tail. The in-memory option became the default for tests and CI, and later, after the backend rewrite, the default way to run the application at all.

## Frontend tests

The frontend gained Jest tests for its main components: login, the Todo form, the Todo list, the admin panel, the forgot-password flow. They started next to the components, then moved into their own test folder.

Not everything went smoothly. One commit message says "added more features for todo items and added tests, some of which are still failing", and another says "muted failing tests". Those are honest snapshots of a common phase: tests are being written, features are still moving, and the suite is not yet something you can trust. Getting from "some tests" to "tests you rely on" took the rest of the project.

## Setting rules for the AI assistant

One more early addition is worth calling out. A short rules file for the AI assistant was committed to the repository. The first version had just two rules: how to chain shell commands, and "update project documentation whenever code changes are pushed".

That was the seed of a much bigger idea. An assistant follows the instructions it has, so written project rules are how you make its behaviour consistent. Later in the project, these rules grew into a full set of required reviews before every push, a review log, and the expectation that every change starts from a tracked issue. Part 7 covers that in detail.

```mermaid
flowchart LR
    R1["Two rules<br/>shell style, keep docs updated"] --> R2["Project instructions<br/>for every change"]
    R2 --> R3["Six reviews<br/>before every push"]
    R3 --> R4["Review log<br/>evidence and acceptance criteria"]
    R4 --> R5["Issue first<br/>then implementation"]
    style R1 fill:#fde2e4,stroke:#c9184a
    style R5 fill:#d8f3dc,stroke:#2d6a4f
%% alt: Evolution of the AI rules: two rules, then project instructions, then six reviews before every push, then a review log, then issue-first implementation.
```

*How a two-line rules file grew over the life of the project.*

## The first week at a glance

```mermaid
timeline
    title The first week
    Day 1 : React app, Spring Boot API, first Playwright test
    Day 3 : Start scripts and flow diagram
          : Cleanup of generated files
          : Deployment templates
          : First CI workflows
    Day 7 : Multiple users and per-user Todos
          : Registration and password reset
    Day 8 : In-memory database
          : Frontend unit tests
          : CI installs fixed
    Day 9 : Badges and docs
          : macOS and Linux scripts
%% alt: Timeline of the first week: day 1 the app and first test; day 3 scripts, cleanup, deployment templates and CI; day 7 multiple users; day 8 in-memory database and frontend tests; day 9 docs and macOS and Linux scripts.
```

## What I'd tell myself at the start

> **In short:** make it easy to run, keep generated files out, and test the rules you can't afford to break.

- **Set up `.gitignore` before the first test run.** Generated output in version control costs time every day.
- **Write start scripts for every platform you use, early.** If it's easy to run, it gets run.
- **Add a lightweight database option.** It makes tests, CI and demos much simpler.
- **Test ownership rules with integration tests.** They are the rules you most need to keep when everything else changes.
- **Give the AI assistant written rules.** A short rules file is the start of consistent behaviour.

## Next

The app worked and had users. In part 2, it gains the features that make it feel like a real product: an admin workflow, tags, dark mode, a mobile layout, reminders with push notifications, undo/redo, and drag-and-drop ordering.

---

## The series: Small app, real engineering

1. **Part 1: Getting something working** (you are here)
2. [Part 2: Features that make it feel real](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-2-features-that-make-it-feel-real/)
3. [Part 3: The CI marathon](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-3-the-ci-marathon/)
4. [Part 4: Rewriting the backend from Java to C# without touching the frontend](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-4-rewriting-the-backend-from-java-to-c-without-touching-the-frontend/)
5. [Part 5: A modern UI, step by step](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-5-a-modern-ui-step-by-step/)
6. [Part 6: Beyond code coverage](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-6-beyond-code-coverage/)
7. [Part 7: Discipline that makes AI-assisted work trustworthy](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-7-discipline-that-makes-ai-assisted-work-trustworthy/)
8. [Part 8: Lessons and what's next](https://trystwithmydestinyblog.wordpress.com/2026/12/11/small-app-real-engineering-part-8-lessons-and-whats-next/)
