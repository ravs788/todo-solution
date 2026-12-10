# Todo frontend

[Project overview](../README.md) · [Documentation](../docs/README.md) · [Architecture](../docs/ARCHITECTURE.md)

React 19 application using React Router, react-app-rewired and React Testing Library/Jest. Components provide login/registration, Todo editing/list/filters, admin approval, settings and push interaction. Hooks implement command history/undo/redo and notification behavior; `src/test` and colocated hook/service tests cover client behavior.

The UI uses soft pastel surfaces in light and dark themes, responsive task rows, shared controls under `src/components/ui` and scoped tokens in `src/css/ui.css`. [The modernization plan](../docs/plans/ui-modernization-plan.md) links milestone evidence. Registration requires administrator approval; unavailable recovery routes remain explicit. Task edits preserve failed input and block repeated submissions. Start Date is fixed after creation under the existing API contract.

[Undo/redo behavior](../docs/architecture/undo-redo-design.md) describes supported delete restoration, shared keyboard/toolbar history and reload limits. Settings uses the configured C# host for authenticated push registration and its current public identity; browser permission/subscription alone does not establish delivery.

Compiler dependencies (`@babel/core` and the configured presets) belong to this component. The root package supplies shared Node tooling; it does not supply the frontend compiler. Install this component’s lockfile as well as the root tooling.

## Run, build and test

Use Node 24. The root `npm ci` installs a local runtime used by Bash launchers; see [setup and IDE runtime](../docs/GETTING_STARTED.md#vs-code-test-explorer). For direct commands below, select Node 24 on PATH first (for example, `nvm use` at the repository root). From `todo-frontend`:

```bash
npm ci
npm start
```

The equivalent root launcher is `bash sh-scripts/run_frontend.sh`. The frontend listens on http://localhost:3000 and expects the seeded C# backend on port 8082. The saved `.env` provides `REACT_APP_API_BASE_URL=http://localhost:8082`; `package.json` supplies the development proxy default. Set a process override before startup when changing targets, then restart the frontend. Changing an E2E test URL does not change this application's API target or backend CORS.

From `todo-frontend`, build or run Jest with:

```bash
npm run build
npm test -- --ci --watchAll=false
```

For the standard report cleanup and forwarded Jest filters, use the [root frontend test script](../sh-scripts/run_frontend_tests.sh). XML goes to `test-results/junit.xml`; `--coverage` adds `coverage/`. See [test/report reference](../docs/REFERENCE.md#test-commands-and-reports).

Browser acceptance lives in [tests-e2e](../tests-e2e/README.md); runs are headless by default, with `--headed` for local debugging. Recovery UI is disabled until email recovery is implemented. After a backend restart, sign in again and recreate push subscriptions.

If a branch switch produces a missing-module webpack error for a file present on disk, restart only the frontend with Node 24. See [troubleshooting](../docs/GETTING_STARTED.md#troubleshooting). Preserve the backend process when its in-memory data matters.

## Production SPA hosting

Use the [combined publish script](../docs/GETTING_STARTED.md#publish-the-spa-and-api-together) to build the frontend with same-origin API URLs and package it with the C# host. Direct route requests and refreshes serve the React entry point. This is separate from the development server on port 3000; the production bundle is served on the backend host origin.
