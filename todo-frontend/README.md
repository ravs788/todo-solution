# Todo frontend

[Project overview](../README.md) · [Documentation](../docs/README.md) · [Architecture](../docs/ARCHITECTURE.md)

React 19 single-page application using React Router 7, Vite 8 and React Testing Library/Jest 30. Components provide login/registration, Todo editing/list/filters, admin approval, settings and push interaction. Hooks implement command history/undo/redo and notification behavior; `src/test` and colocated hook/service tests cover client behavior.

The UI uses soft pastel surfaces in light and dark themes, responsive task rows, shared controls under `src/components/ui` and scoped tokens in `src/css/ui.css`. [The modernization plan](../docs/plans/archive/ui-modernization/ui-modernization-plan.md) links milestone evidence. Registration requires administrator approval; unavailable recovery routes remain explicit. Task edits preserve failed input and block repeated submissions. Start Date is fixed after creation under the existing API contract.

[Undo/redo behavior](../docs/architecture/undo-redo-design.md) describes supported delete restoration, shared keyboard/toolbar history and reload limits. Settings uses the configured C# host for authenticated push registration and its current public identity; browser permission/subscription alone does not establish delivery.

Vite uses Oxc/Rolldown for the browser build; Babel compiles the standalone Jest tests using `babel.jest.config.cjs`, explicitly selected in `jest.config.js`; this keeps Stryker’s own Babel parser independent. These dependencies belong to this component. The root package supplies shared Node tooling. Install this component’s lockfile as well as the root tooling.

## Run, build and test

Use Node 24. The root `npm ci` installs a local runtime used by Bash launchers; see [setup and IDE runtime](../docs/GETTING_STARTED.md#vs-code-test-explorer). For direct commands below, select Node 24 on PATH first (for example, `nvm use` at the repository root). From `todo-frontend`:

```bash
npm ci
npm start
```

The equivalent root launcher is `bash sh-scripts/run_frontend.sh`. The frontend listens on http://localhost:3000 and expects the seeded C# backend on port 8082. The saved `.env` provides `REACT_APP_API_BASE_URL=http://localhost:8082`; `vite.config.mjs` supplies the development proxy default. Set a process override before startup when changing targets, then restart the frontend. Changing an E2E test URL does not change this application's API target or backend CORS.

From `todo-frontend`, build or run Jest with:

```bash
npm run build
npm test -- --ci --watchAll=false
```

For the standard report cleanup and forwarded Jest filters, use the [root frontend test script](../sh-scripts/run_frontend_tests.sh). XML goes to `test-results/junit.xml`; `--coverage` adds `coverage/` (LCOV, Cobertura and JSON summary). Jest retains automatic mock resets and uses a jsdom environment with Node 24’s Fetch/TextEncoder APIs. `npm run build` runs ESLint before bundling; `npm run lint` runs that check alone. See [test/report reference](../docs/REFERENCE.md#test-commands-and-reports).

Browser acceptance lives in [tests-e2e](../tests-e2e/README.md); runs are headless by default, with `--headed` for local debugging. Recovery UI is disabled until email recovery is implemented. After a backend restart, sign in again and recreate push subscriptions.

If a branch switch produces a missing-module error for a file present on disk, restart only the frontend with Node 24. See [troubleshooting](../docs/GETTING_STARTED.md#troubleshooting). Preserve the backend process when its in-memory data matters.

## Production SPA hosting

Use the [combined publish script](../docs/GETTING_STARTED.md#publish-the-spa-and-api-together) to build the frontend with same-origin API URLs and package it with the C# host. Direct route requests and refreshes serve the React entry point. This is separate from the development server on port 3000; the production bundle is served on the backend host origin.

## Build configuration and dependency maintenance

`index.html` is Vite’s entry point; static files remain in `public/`. Existing JSX-in-`.js` sources are transformed during development and production builds, including dependency scanning. Development is restricted to loopback on port 3000 (`PORT` overrides the port). Route refreshes use the development server’s SPA fallback. Production output remains `build/`; the publisher sets `BUILD_PATH` to an isolated temporary directory.

The only injected application setting is `REACT_APP_API_BASE_URL`. The process environment wins over Vite’s mode-specific/local `.env` files and `.env`; an explicit empty value selects same-origin URLs for combined publishing. Never put secrets in this public setting. No other server environment values are exposed. Builds target Vite 8’s default browser baseline (Chrome/Edge 111, Firefox 114, Safari 16.4); the former CRA Browserslist configuration no longer controls output. Browser acceptance currently uses Chromium emulation.

The lockfile removes CRA/react-scripts and their development-server/compiler dependency paths. Jest’s current dependency ranges still select advisory-affected `glob`/`minimatch` versions, so the manifest overrides `glob` to the patched 15.x line and scopes `minimatch` 11.x to `test-exclude`. These major overrides are intentional: current Jest/test-exclude use the named Promise/synchronous glob APIs retained by these versions, and clean install, test discovery and full coverage runs verify the consumers. Recheck them with each Jest upgrade and remove them when parent ranges select patched versions themselves. Do not replace them with a forceful audit fix. See [R57](../docs/REVIEW.md#r57) for audit provenance and verification limits.

## Mutation testing

Install the frontend lockfile using Node 24, then run from the repository root:

```bash
bash sh-scripts/run_frontend_mutation_tests.sh
```

The optional [pilot evidence](../docs/plans/archive/mutation-testing/mutation-testing-mt01.md) covers StrykerJS/Jest **10.1.1**, `useCompletionGuard.js` and its three hook tests. A mutation-only Jest config mixes Stryker’s coverage hooks into the existing browser environment and retains its Node Web APIs. Ordinary Jest XML/coverage output is not reused or overwritten. Python 3 checks each fresh HTML/JSON report directory under `artifacts/mutation/frontend/`; `.stryker-tmp` is ignored.

Scoped overrides select `minimatch@11.0.12` for Stryker core and `qs@6.17.2` for typed-rest-client, repairing public advisory paths in the new tooling. Stryker file selection and the actual query-serialization API were checked; public npm audit is zero for the resulting graph. R57’s additional audit-source limits remain unresolved. Recheck/remove these overrides when upstream ranges permit patched versions.

Survivors are advisory; a missing/empty/incomplete report or absent known-mutant kill fails the launcher. This is a compatibility sanity check, not a general mutation-score gate. [Optional CI](../docs/plans/mutation-testing-operations.md) runs both layers independently through the `mutation-testing` PR label, manual dispatch or weekly schedule; it is outside normal required checks and Test Explorer. [Triage](../docs/plans/archive/mutation-testing/mutation-testing-mt04.md) records 18 killed and two reviewed equivalent survivors in this scope. Each run includes HTML/JSON plus provenance/Markdown summaries. Installing the new dev dependencies can add initial CI install cost; measure that before claiming an unchanged CI duration.
