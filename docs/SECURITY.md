# Security and data handling

[Documentation](README.md) · [Configuration](REFERENCE.md)

## Local identities and storage

This application currently targets local development with ephemeral storage. The opt-in accounts in [the shared fixture](../test-data/development-accounts.json) are public examples, including their passwords. Production ignores the DevelopmentData flag; this does not make the app a verified production deployment. Production requires both BootstrapAdmin credentials from backend configuration and refuses missing/partial/invalid values. Use a controlled deployment secret provider or environment variables, not committed credentials or frontend variables. Development User Secrets may supply the same settings locally; the older DevelopmentAdmin settings remain Development-only. Configured bootstrap runs before public fixtures, hashes the password, preserves an existing ACTIVE ADMIN and refuses a conflicting non-admin/inactive account without changing it. It never resets a password or grants privileges to a pre-existing user. See [setup](GETTING_STARTED.md#configure-the-initial-administrator).

The default database and generated JWT/VAPID keys live only for one backend process. File-backed databases and backups belong in private storage outside the public web root and source control. Production must use a new file or a file initialized in Production. This prevents accidental reuse of Development databases containing public fixture accounts. A configured JWT key and persisted account allow unexpired sessions to continue after restart. A configured VAPID pair preserves the push identity. Keep the JWT and private VAPID keys in backend secret storage and use distinct identities for independent deployments. Email/password recovery is explicitly deferred: the frontend disables entry points and the backend provides no recovery workflow. Do not rely on an unauthenticated reset endpoint or put SMTP/Gmail credentials into frontend configuration. [Production storage configuration](GETTING_STARTED.md#configure-single-host-production-storage) · [JWT signing key configuration](GETTING_STARTED.md#keep-login-sessions-across-restarts) · [VAPID key configuration](GETTING_STARTED.md#keep-browser-push-across-restarts)

## Request boundaries

Password storage uses BCrypt with a 72-byte UTF-8 input limit. Protected requests validate signed JWTs and reload ACTIVE status/current role from the database. Todo and push operations scope access to the authenticated owner; admin approval requires ADMIN. Response DTOs omit password hashes and subscription key material. These are implementation controls, not a compliance certification or a complete security assessment.

The browser stores its bearer token in localStorage, so script access to that origin can access the token. Keep frontend dependencies and content trustworthy and avoid inserting untrusted executable HTML. API credentials belong in authorization headers, not URLs or diagnostic output. The local HTTP URLs and single development CORS origin are not a shared deployment security design.

WebPush accepts supported provider HTTPS endpoints and validates subscription keys. The HTTP sender disallows redirects. Delivery depends on provider availability, browser permission and a valid subscription; native fake-sender tests do not prove real external delivery. Reminder payloads contain task titles, so use non-sensitive task data when testing browser notifications.

## Diagnostics, source control and CI

Generated logs, coverage, TRX, Jest XML, Playwright reports and build folders are ignored by Git. Ignoring files prevents accidental staging; it does not redact existing artifacts or control who can read them. Screenshots, traces, assertion failures and JSON reports may contain task data or authenticated browser state. Inspect and redact before sharing; do not log tokens/passwords or enable extra diagnostic capture without considering its contents.

The reusable GitHub job requests read-only repository contents access and configures seven-day report/coverage artifact retention. Access to hosted artifacts is governed by GitHub/repository settings, which local source inspection does not verify. Windows runtime checks and current unpushed hosted workflow execution remain separate verification limits.

Use the [review ledger](REVIEW.md) for evidence-backed defects and resolution status. Dependency versions and lockfiles are checked in; changing them requires review and appropriate advisory/compatibility checks. Documentation of a control is not proof of its enforcement in an external deployment.
