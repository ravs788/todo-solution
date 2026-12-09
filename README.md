# Current default: C# backend

C17 switches generic launch/test commands, the saved frontend API/proxy, and PR/merge CI to C# on port 8082. Use `bash sh-scripts/run_backend.sh --DevelopmentData:Enabled=true` for local demo users. SQLite data and sessions reset when the host stops. Recovery is disabled while C11 remains deferred. Older Java instructions below are historical during the C18 retirement checkpoint; explicit `run_java_backend`/`run_java_tests` launchers remain until C18. Shared deployment and hosted CI are not verified by this local cutover.

# Todo Solution

<!-- 
  BADGES: To keep visually organized, badges are grouped into:
  1. Repo metadata/activity
  2. Build & CI/CD
  3. Technology & community
-->

<!-- 1. Repo Metadata -->
[![Issues](https://img.shields.io/github/issues/ravs788/todo-solution)](https://github.com/ravs788/todo-solution/issues) [![Forks](https://img.shields.io/github/forks/ravs788/todo-solution?style=social)](https://github.com/ravs788/todo-solution/network/members) [![Stars](https://img.shields.io/github/stars/ravs788/todo-solution?style=social)](https://github.com/ravs788/todo-solution/stargazers) [![Contributors](https://img.shields.io/github/contributors/ravs788/todo-solution)](https://github.com/ravs788/todo-solution/graphs/contributors) [![Last Commit](https://img.shields.io/github/last-commit/ravs788/todo-solution)](https://github.com/ravs788/todo-solution/commits/main)

<!-- 2. Build & CI/CD -->
[![Merge Regression CI](https://github.com/ravs788/todo-solution/actions/workflows/merge-tests.yml/badge.svg?branch=main)](https://github.com/ravs788/todo-solution/actions/workflows/merge-tests.yml) [![PR Smoke CI](https://github.com/ravs788/todo-solution/actions/workflows/pr-tests.yml/badge.svg)](https://github.com/ravs788/todo-solution/actions/workflows/pr-tests.yml) [![Build Status](https://github.com/ravs788/todo-solution/actions/workflows/merge-tests.yml/badge.svg?branch=main)](https://github.com/ravs788/todo-solution/actions/workflows/merge-tests.yml)

<!-- 3. Tech & Community -->
[![Java](https://img.shields.io/badge/backend-Java_17-blue?logo=java&logoColor=white)](todo-backend/) [![React](https://img.shields.io/badge/frontend-React_19-61dafb?logo=react&logoColor=white)](todo-frontend/) [![License](https://img.shields.io/badge/license-MIT-blue.svg)](./LICENSE) [![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg?style=flat-square)](../../pulls) [![Made with ❤️](https://img.shields.io/badge/Made%20with-Love-ff69b4)](https://github.com/)

---

## 🚀 Features

- Full-stack **Todo app**: Java Spring Boot backend + React frontend
- **Admin approval** required before new users can log in
- Secure **JWT-based authentication**
- **Direct password reset** (no token/email required)
- **Push Notifications**: Browser notifications for todo reminders (even when app is closed)
- **Due Date Reminders**: Set reminder times and get notified when todos are due
- **Snooze Functionality**: 5/10/30 minute snooze options for reminders
- **SQL Server database** in all environments (Azure SQL compatible)
- Interactive **Admin Panel**: approve/reject users, manage accounts
- **Allure reporting** on backend Java tests
- **Unit/integration tests** for both backend and frontend (JUnit 5, Testing Library)
- **Playwright E2E** frontend tests covering main user flows, regression, and smoke checks
- **Swagger/OpenAPI** UI on backend for live API docs
- Easy deploy to **Azure App Service** (backend) and **Azure Static Web Apps** (frontend)
- **React Context API** for user/auth state management
- **Bootstrap styling** throughout
- **Accessibility**: ARIA labels, keyboard navigation, screen reader support
- **Drag & Drop Reordering**: Reorder todos by dragging rows; persisted via PUT /api/todos/reorder; covered by Playwright headed test

---

## � Push Notifications

The Todo app supports browser push notifications to remind users of upcoming todo deadlines, even when the app is not actively open.

### Features
- **Browser Notifications**: Receive native browser notifications for todo reminders
- **Background Processing**: Notifications work even when the browser tab is closed
- **VAPID Encryption**: Secure push notification delivery using VAPID keys
- **User Control**: Enable/disable notifications via Settings page
- **Cross-Platform**: Works on desktop and mobile browsers (Chrome, Firefox, Edge, etc.)

### How It Works
1. **Enable Notifications**: Go to Settings → Push Notifications → Enable Notifications
2. **Grant Permission**: Allow browser notification permission when prompted
3. **Set Reminders**: Create todos with reminder dates/times
4. **Receive Alerts**: Get notified when reminders are due, even if app is closed

### Technical Implementation
- **Backend**: Spring Boot scheduled job checks for due reminders every 30 seconds
- **Frontend**: Service Worker handles push events and displays notifications
- **Security**: VAPID keys ensure secure, authenticated push delivery
- **Database**: Push subscriptions stored encrypted in database

---

## �📂 Project Structure

```plaintext
todo-solution/
│
├── todo-backend/           # Spring Boot backend (Java 17+)
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/example/todobackend/
│   │   │   │   ├── controller/
│   │   │   │   ├── dto/
│   │   │   │   ├── model/
│   │   │   │   ├── repository/
│   │   │   │   ├── security/
│   │   │   │   └── service/
│   │   │   └── resources/
│   │   │       └── application.properties      # DB config
│   │   └── test/
│   │       └── java/com/example/todobackend/
│   └── pom.xml
│
├── todo-frontend/           # React frontend (Node.js/npm)
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── test/            # Frontend Jest unit/integration tests
│   ├── package.json
│   └── .env
│
├── tests-e2e/               # Playwright E2E test suite (cross-browser)
│   ├── models/              # Test models (e.g. User, Todo)
│   ├── pages/               # Playwright Page Object Models (POMs)
│   ├── test-data/           # JSON datasets for parameterization
│   ├── tests/               # *.spec.ts End-to-end Playwright specs
│   ├── playwright-report/   # HTML results (after run)
│   └── test-results/        # Raw results, traces, screenshots
│
├── flow-diagram.md          # Architecture & E2E flow diagrams
└── README.md

```

---

##  Playwright E2E Features

- **Cross-browser** E2E for Chromium, Firefox, WebKit
- **Page Object Model (POM):** LoginPage, HomePage, TodoPage, etc.
- Headless by default; pass `--headed` locally to debug with UI
- Retries: 2 on failure (configured in Playwright)
- **Data-driven:** Loads sample users/todos from `test-data/`
- **Parameterized tests:** Data-driven per-user and per-scenario runs
- **Tag & grep:** Add `@smoke`, `@regression`, etc. in test titles and filter with `--grep`
- **CI artifacts:** HTML + traces uploaded after every run for debugging

---

## ☕ Java versions (Local vs CI)

This project supports running Java 21 locally while compiling against Java 17 on CI.

How it works:
- pom.xml defaults to Java 21 locally:
  - <java.version>21</java.version>
  - maven-compiler-plugin uses <release>${maven.compiler.release}</release>
- Two Maven profiles switch to Java 17 automatically when needed:
  - jdk17 profile: auto-activates when the running JDK is 17 (activation: [17,18)) and sets release=17
  - ci profile: auto-activates when env.CI=true (typical on GitHub Actions) and sets release=17

Practical usage:
- Local (Java 21): just run mvn normally
  - mvn clean verify
  - mvn spring-boot:run
- Local override to 17 (if you only have JDK 17 installed): 
  - mvn -P jdk17 clean verify
- Force a specific target explicitly (advanced):
  - mvn -Djava.version=21 -Dmaven.compiler.release=21 clean verify

GitHub Actions example (ensures JDK 17 toolchain and triggers ci profile):
```yaml
- uses: actions/setup-java@v4
  with:
    distribution: temurin
    java-version: '17'
- name: Build
  run: mvn -q -e -B -DskipTests package
```

Note: If CI uses a JDK other than 17 but sets CI=true, the ci profile will still force the compiler release to 17 so the bytecode remains Java 17 compatible.

## 📣 CI/CD Workflows

- **Reusable CI template:** See `.github/workflows/reusable-test-template.yml`
- **E2E runs on Chromium-only in CI, all browsers locally**
- **Backend and frontend** are built, then both are started in the background (backend with H2), and `wait-on` utility ensures they are up before E2E tests start.
- **Playwright runs from `tests-e2e` only**; no global install required or used.
- **Worker/thread configuration:** 5 threads locally for quick feedback, sequential in CI for safety and reproducibility.
- **Test/report folders are .gitignored everywhere.**
- Playwright HTML reporting included; open with `npx playwright show-report`
- All backend, frontend, and E2E runs upload reports for review

---

## 🏗️ Test Tagging & Filtering

You can selectively run tests using `--grep` and tags like `@smoke` and `@regression` found in test titles.

```bash
npx playwright test --grep "@smoke"
npx playwright test --grep "@regression"
```

---

##  Reporting & CI

- All major browsers covered in CI matrix (Chromium, Firefox, WebKit)
- Playwright HTML reporting included; open with `npx playwright show-report`
- All backend, frontend, and E2E runs upload reports for review

---

##  Diagrams & Architecture

See [flow-diagram.md](flow-diagram.md) for:
1. User journey & sequence diagrams (including E2E flow)
2. Test structure showing interaction of specs, POM, and test data

---

## 🖥️ Scripts

Scripts are provided for starting services and running tests (Windows: `bat-scripts/`, Mac/Linux: `sh-scripts/`). See description in this file above.

---

## 📦 Running and Testing the Application: Automation Scripts

To quickly start or test the application, use the included batch/shell scripts for your platform.
These scripts handle changing to the right directory and (on Windows) also handle dependency install (where needed).

### 📂 Script Locations

- **Windows (.bat)**: [`bat-scripts/`](bat-scripts/)
- **Mac/Linux (.sh)**: [`sh-scripts/`](sh-scripts/)

---

### 🚦 Start the Application

#### Windows

- **Start Backend (H2, default):**  
  ```
  bat-scripts\run_backend.bat
  ```
  Starts the Spring Boot backend **using the in-memory H2 database** (default, zero config).

- **Start Backend (SQL Server, optional):**
  ```
  bat-scripts\run_backend_sqlserver.bat
  ```
  Starts the Spring Boot backend with SQL Server configuration (ensure `application.properties` is set for SQL Server).
  > By default, this script uses your settings in `todo-backend/src/main/resources/application.properties` (JDBC URL, username, password).
  > If you use a specific Spring profile, update the script to run `mvn spring-boot:run -Dspring-boot.run.profiles=sqlserver`

- **Start Frontend:**  
  ```
  bat-scripts\run_frontend.bat
  ```
  Installs frontend dependencies and starts the React app.

#### Mac/Linux

- **Start Backend:**  
  ```
  bash sh-scripts/run_backend.sh
  ```
  Starts the Spring Boot backend **using the in-memory H2 database** (default, zero config).

  > **To use SQL Server instead of H2:**  
  By default, scripts run with the H2 profile for local development.
  JWT authentication is enabled by default for both H2 and SQL Server.
  If you want to use SQL Server:
  1. Edit `todo-backend/src/main/resources/application.properties` and set your SQL Server JDBC settings (see file comments).
  2. Start the backend manually (not via script) without the H2 profile:
     ```
     cd todo-backend
     mvn spring-boot:run
     ```
  3. Or, if you have a custom profile (e.g., `sqlserver`), use:
     ```
     mvn spring-boot:run -Dspring-boot.run.profiles=sqlserver
     ```

- **Start Frontend:**  
  ```
  bash sh-scripts/run_frontend.sh
  ```
  *Note:* If running for the first time, run `npm install` in `todo-frontend` before starting:
  ```
  cd todo-frontend
  npm install
  ```

---

### ✅ Run Tests (Unit/Integration)

#### Windows

- **Backend Tests:**  
  ```
  bat-scripts\run_backend_tests.bat
  ```
- **Frontend Tests:**  
  ```
  bat-scripts\run_frontend_tests.bat
  ```
- **All Tests (backend + frontend + E2E):**  
  ```
  bat-scripts\run_all_tests.bat
  ```

#### Mac/Linux

- **Backend Tests:**  
  ```
  bash sh-scripts/run_backend_tests.sh
  ```
- **Frontend Tests:**  
  ```
  bash sh-scripts/run_frontend_tests.sh
  ```
- **All Tests (backend + frontend):**  
  ```
  bash sh-scripts/run_all_tests.sh
  ```
  *Note:* For first-time use, install frontend dependencies with:
  ```
  cd todo-frontend
  npm install
  ```

---

### 🤖 Run E2E (Playwright) Tests

#### Windows

- ```
  bat-scripts\run_playwright_tests.bat
  ```
Headless by default; add `--headed` to run with UI:
```
bat-scripts\run_playwright_tests.bat --headed
```

Examples:
- Run a single UI spec in headed mode (Chromium project):
```
bat-scripts\run_playwright_tests.bat --headed --project=ui ui-tests\todo-drag-drop.spec.ts -g "should drag and drop to reorder todos and verify new order"
```
- Run API spec only:
```
bat-scripts\run_playwright_tests.bat --project=api api-tests\api-todos.spec.ts
```

Note: On Windows batch, run commands separately; avoid chaining commands with `&&`.

#### Mac/Linux

- ```
  bash sh-scripts/run_playwright_tests.sh
  ```
  *Note:* On first run or after dependency updates:
  ```
  cd tests-e2e
  npm install
  ```

---

### 🔍 Explore the Scripts

See script source in [`bat-scripts/`](bat-scripts/) and [`sh-scripts/`](sh-scripts/) for further details or custom usage.

---

## 🤝 Contributing

PRs and suggestions are welcome! Please open issues or submit pull requests. Run the full test suite, including E2E, before submitting for review.

---

## Recent Changes

### Mobile Responsiveness Fixes
- Added `table-responsive` wrapper to the Todo List table for better mobile compatibility.
- Playwright E2E tests now pass in mobile mode (375x812 viewport) with all UI elements accessible.
- Increased Playwright test timeout from 30s to 60s to handle slower interactions in mobile viewports.

### Tag Management and Editing
- Tag update operations in the UI and Playwright E2E tests are now robust and performed before form submission.
- Page Object and backend flows for tag editing and chip validation were improved to ensure tags are properly saved.

### E2E Test Improvements
- Added robust HTML5 drag-and-drop for row reordering in E2E using `locator.dragTo` and `waitForResponse` on `PUT /api/todos/reorder`
- CreateTodoPage.createTodoFromModel now returns the displayed title so specs can select exact rows even if the backend appends a timestamp suffix
- API tests updated to accept backend title suffixes by prefix-matching titles
- The update tags E2E flow was unified to open the edit form, set tags, and submit, matching real user actions.
- Test logic now avoids selector ambiguity, removes debug code, and ensures assertions are properly scoped.

### Pagination and Page Size Selection
- The Todo List UI now supports a "Rows per page" dropdown with options for 5, 10 (default), and 25.
- The dropdown is displayed to the far right of the pagination controls below the table, while the Prev/Next controls remain centered.

### Test Runner Updates
- Windows unified test runner now includes Playwright E2E: `bat-scripts\run_all_tests.bat` (backend + frontend + E2E)
- Playwright defaults: headless by default and 2 retries on failure (override with `--headed` when needed)

## 📄 License

MIT

## C# backend migration preview

The C# preview provides registration/login, admin approval, owned Todo CRUD and ordering, tags, WebPush subscriptions, and reminders. Recovery remains deferred until email delivery is available. Liveness is at http://localhost:8082/health/live and database health at http://localhost:8082/api/db-health.
Use .NET SDK 10.0.404 or a compatible patch in the pinned feature band.

Run these commands from the repository root.

```sh
cd todo-backend-dotnet
dotnet build TodoBackend.slnx
dotnet run --no-build --project src/TodoBackend.Api
```

The C# host exposes liveness and, in Development, OpenAPI. Java remains the default backend for the React application.
Follow the [migration plan](docs/architecture/csharp-migration-plan.md) for subsequent chunks.

### C# foundation configuration and tests

The required setting `Api:Title` supplies the OpenAPI document title.
It defaults to `Todo Backend API`; override it with `Api__Title` in the environment.
Missing, blank, or overlong values prevent startup. Application settings and local
User Secrets are loaded through the standard ASP.NET Core configuration providers.

Run from `todo-backend-dotnet`.

```sh
dotnet test TodoBackend.slnx
dotnet run --project src/TodoBackend.Api -- --environment Development
```

Development exposes http://localhost:8082/openapi/v1.json. The host emits JSON
console logs and returns Problem Details for unhandled errors and empty error
responses. Contract differences are recorded in the migration contracts. JWT and VAPID signing identities are generated per host and reset on restart.

### C# in-memory persistence

The C# host uses a private SQLite in-memory database. It creates the schema at
startup and keeps the connection open for the host lifetime. Data is shared
across request scopes and erased when the host stops. Each host has its own
database. SQL Server and file persistence are outside the migration scope.

Run the existing C# startup command to initialize an empty database. A restart clears users, Todos, tags and joins, subscriptions, reminder state, and signing identities. Sign in again after recreating accounts and resubscribe to push. No database copy or durable C# backup is available.

### C# registration and login preview

C06 exposes /api/auth/register and /api/auth/login. New users are PENDING until
approved. Default startup creates no accounts. The explicit development-data option below supplies public local fixtures. Alternatively, for local Development, supply
DevelopmentAdmin__Username and DevelopmentAdmin__Password through environment
variables or User Secrets to create an explicit admin at startup. These settings
are ignored outside Development. Both accounts and signing keys reset on restart.

The existing React app can target C# with a process-local
REACT_APP_API_BASE_URL=http://localhost:8082 setting on port 3000. The saved
frontend defaults continue to target Java. Both the direct API URL and development proxy follow this process-local override.

### C# reminder processing preview

The C# worker scans every 30 seconds. Reminders need an ACTIVE user and a current
subscription. Delivery failures retry up to three times with backoff, expired
subscriptions are removed, and successful delivery marks the reminder SENT.
A later edit changes its revision so an older delivery cannot overwrite it.
Set Reminders__Enabled=false to disable the worker. Memory state resets on restart.

Native worker and transport checks pass. Live browser delivery was verified in
a headed Chrome profile with background networking enabled.

### Start the C# backend with Bash

From the repository root, run the following command.

```sh
bash sh-scripts/run_csharp_backend.sh
```

The script selects the SDK pinned under todo-backend-dotnet, builds and starts
the C# API at http://localhost:8082, and defaults to Development. Stop it with
Ctrl+C. All C# data is erased when the host stops. Existing Java launchers remain
available.

App arguments can override the environment or URL.

```sh
bash sh-scripts/run_csharp_backend.sh --environment Production --urls http://localhost:8083
```

### Java-equivalent development users in C#

Opt in when starting the Development host.

```sh
bash sh-scripts/run_csharp_backend.sh --DevelopmentData:Enabled=true
```

| Username | Development password | Role | Status |
|---|---|---|---|
| admin | password | ADMIN | ACTIVE |
| testuser262501 | password123 | USER | ACTIVE |

These public fixtures match Java DefaultUserConfig. Seeding creates missing
accounts and preserves existing passwords, roles, and status. It is disabled
by default and ignored outside Development. Java seeds users only, so this
option creates no Todo rows. Both accounts and later Todos disappear when
the C# host stops.

### Select a backend for tests (C15)

Java remains the saved default. Install dependencies separately with `npm ci` in
`todo-frontend` and `tests-e2e`, then install a Playwright browser with
`npx playwright install chromium` from `tests-e2e`. Do not run installers for
every test invocation. Put Maven on PATH for Java tests and install the pinned
.NET SDK for C# tests.

```sh
bash sh-scripts/run_all_tests.sh java       # Maven/H2 and Jest
bash sh-scripts/run_all_tests.sh csharp     # xUnit and Jest
bash sh-scripts/run_csharp_tests.sh         # xUnit only
# Against already running frontend/C# backend; recovery remains deferred:
E2E_ACTIVE_ONLY=true PW_BROWSER_CHANNEL=chrome \
  bash sh-scripts/run_playwright_tests.sh csharp --workers=1 --retries=0 --project=api --project=ui
# Against a frontend explicitly targeting Java:
bash sh-scripts/run_playwright_tests.sh java --project=api --project=ui
```

Omit `PW_BROWSER_CHANNEL=chrome` to use installed Playwright Chromium. All browser
entry points run headed. Add `--e2e` to the all-tests Bash command to run browser
checks too; the applications must already be ready and the frontend must target
the selected backend. `E2E_ACTIVE_ONLY=true` explicitly excludes `@recovery` for
the C# preview; it is not a full release pass. Omitting it retains recovery cases.
`E2E_API_BASE_URL` and `E2E_BASE_URL` override test URLs without editing JSON.

Windows equivalents are `bat-scripts\run_csharp_backend.bat`,
`bat-scripts\run_csharp_tests.bat`, and `bat-scripts\run_all_tests.bat csharp`.
For the standalone browser batch file, set `E2E_BACKEND=csharp` and
`E2E_ACTIVE_ONLY=true` before invoking it. The Windows all-tests command retains
its existing behavior of including E2E. Batch files have been inspected, not run
on Windows in this migration session.

C# native TRX is in `todo-backend-dotnet/test-results/`. Playwright XML and HTML
are in `tests-e2e/test-results/<backend>/` and
`tests-e2e/pw-html-report/<backend>/`. The additive C# preview workflow runs native
and frontend tests plus explicit active-feature acceptance on Ubuntu 24.04,
using a headed virtual display. Existing Java CI remains active. Hosted CI must
still pass before cutover; local execution does not prove hosted behavior.

### Coexistence and rollback rehearsal (C16)

The local Java -> C# -> Java rehearsal passed with separate backend data. Java
must stay alive to preserve its H2 in-memory fallback. `APP_REMINDERS_ENABLED=false`
starts Java without its reminder scheduler; its default remains enabled. C# uses
`Reminders__Enabled=false` for standby. Pick settings before creating data because
restarting either in-memory host erases its state. See the migration plan's C16
procedure for explicit headed rehearsal commands and remaining release gates.
Recovery remains deferred. Default cutover and Java retirement have not occurred.
