# Todo frontend

[Project overview](../README.md) · [Documentation](../docs/README.md) · [Architecture](../docs/ARCHITECTURE.md)

React 19 application using React Router, react-app-rewired and React Testing Library/Jest. Components provide login/registration, Todo editing/list/filters, admin approval, settings and push interaction. Hooks implement command history/undo/redo and notification behavior; `src/test` and colocated hook/service tests cover client behavior.

The UI modernization is incremental: [pastel foundations and login pilot](../docs/plans/ui-modernization-foundations.md) and [responsive workspace shell](../docs/plans/ui-modernization-shell.md) document shared controls under `src/components/ui`, scoped tokens in `src/css/ui.css`, verification and remaining screen work.

## Run, build and test

Use Node 24. From `todo-frontend`:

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
