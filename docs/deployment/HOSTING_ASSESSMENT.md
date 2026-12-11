# Hosting assessment

Prices checked December 11, 2026 in USD, before tax. This estimate assumes one small demo environment, up to 1,000 visits and 2 GB of outbound traffic per month, one instance, and an existing GitHub account. The demo can lose all data on a restart. Real usage requires a durable database and managed signing keys first.

## Recommended setup

Keep the React SPA, ASP.NET Core API and reminder worker in the existing same-origin artifact. For an always-on demo, a single 1 GiB DigitalOcean Basic Droplet is the lowest-priced option assessed here if someone can own Linux operations. A paid Render web service is the managed option if the team prefers platform-managed HTTPS and deployments. Confirm memory headroom before relying on the smallest size. The [current publishing guide](../GETTING_STARTED.md#publish-the-spa-and-api-together) describes the existing artifact.

| Option | Monthly app cost | Tradeoff |
| --- | ---: | --- |
| DigitalOcean Basic Droplet, 1 GiB | $6.00, or $7.20 with weekly disk backups | Includes 25 GiB SSD and 1,000 GiB transfer. An operator owns OS updates, reverse proxy, TLS renewal and host recovery. [Compute](https://www.digitalocean.com/pricing/droplets) · [Backups](https://docs.digitalocean.com/products/backups/details/pricing/) |
| Render paid web service, 0.5 CPU and 512 MB | $7.00 on the Hobby workspace at assumed traffic | Managed HTTPS and Docker deployment. Hobby includes 5 GB outbound traffic. Extra public egress is $0.15/GB. An optional 5 GB disk adds $1.25 after the app supports file persistence. [Compute tier](https://render.com/articles/set-up-self-hosted-github-actions-runners-on-render) · [Storage](https://render.com/pricing?sid=fd383399-34c2-4faf-9a0e-f6893ade3d1a) · [Bandwidth](https://render.com/docs/outbound-bandwidth) |
| Render free web service | $0 within free allowances | Useful for a disposable demo. The app goes idle after 15 minutes, startup can take about a minute, and the reminder worker stops while idle. [Free limits](https://render.com/docs/free) |

Serving the SPA separately on a static tier can shift frontend bandwidth off the API host but still requires API compute. It also adds a second release, API URL configuration and production CORS. The assumed traffic does not justify that split.

## Monthly cost assumptions

| Component | Estimate and assumption |
| --- | --- |
| App compute, disk and transfer | Use the selected row above. The estimate assumes one instance with bundled disk and traffic. A cloud disk or VM snapshot cannot back up the current in-memory database. Price durable database backups separately after choosing persistence. |
| Domain and TLS | $0 incremental with an existing domain or Render's included hostname. A new domain is a separate annual registrar charge. Render includes managed HTTPS. On a VM, use an existing HTTPS reverse proxy or automate certificate renewal. [Render web services](https://render.com/docs/web-services) |
| Secrets and monitoring | $0 incremental in this estimate using restricted host configuration or the platform's secret settings and built-in logs/metrics. Track restarts and errors. Budget separately if central log retention or external uptime alerts are required. |
| GitHub Actions | Example workload is 20 smoke runs × 8 rounded runner minutes, 10 regressions × 10, and 4 mutation runs × 8, for 292 minutes/month. That's $1.75 at the standard $0.006 Linux rate if fully billable, or $0 within an unused eligible allowance. These figures are planning assumptions. [Runner pricing](https://docs.github.com/en/billing/reference/actions-runner-pricing) · [Included usage](https://docs.github.com/en/actions/concepts/billing-and-usage) |
| Dashboard and report storage | $0 additional web hosting. Keep the static dashboard bundle and raw reports in GitHub Actions with the existing seven-day retention. Assumes up to 400 MB average retained artifacts within a 500 MB applicable allowance. Monitor shared quota and keep only compact history on the data branch. [Dashboard delivery](../../quality-dashboard/CI.md) · [GitHub allowances](https://docs.github.com/en/billing/reference/product-usage-included) |

Set provider and GitHub alerts before provisioning. For the sample, treat $10/month before tax as a review point for the app host, with a separate Actions budget. Check both account allowances and any overage stop setting. Alerts alone do not stop service charges. [GitHub budget controls](https://docs.github.com/en/billing/how-tos/set-up-budgets) · [DigitalOcean billing and pricing](https://docs.digitalocean.com/platform/pricing/)

## Rollout and ownership

1. Build the combined artifact from a verified revision and retain the previous version for rollback. Run it as a restricted account behind HTTPS. Supply the bootstrap administrator credentials via host or platform secrets. Keep development fixtures out of hosted environments.
2. Check `/health/ready` before directing traffic and observe `/health/live`, errors, restarts and reminder delivery. Keep the worker with the single API instance. The current in-memory tasks, browser subscriptions, and sessions cannot survive a restart or be shared across instances.
3. Deploy the next verified revision, then check readiness, sign-in and direct SPA routing. On a failed deployment, restart with the previous artifact or roll back to its image digest. Code rollback cannot restore lost in-memory data. [Render rollback behavior](https://render.com/docs/rollbacks)
4. The release owner manages versions and alerts. The infrastructure owner manages updates, TLS, secrets and any restore drill. Keep reports behind repository read access and verify repository visibility before attaching sensitive evidence. Keep generated reports out of public static hosting. [GitHub artifact access](https://docs.github.com/en/actions/how-tos/manage-workflow-runs/download-workflow-artifacts)

Provisioning requires a confirmed budget, region, deployment owner and downtime/data-loss tolerance. Durable production use additionally needs a tested database restore and a signing-key lifecycle. Email recovery is outside this estimate.
