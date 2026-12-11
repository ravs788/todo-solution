# Deployment

[Documentation index](../README.md)

## Current C# application

- [Publish the React SPA and ASP.NET Core API together](../GETTING_STARTED.md#publish-the-spa-and-api-together)
- [Configure the initial administrator](../GETTING_STARTED.md#configure-the-initial-administrator)
- [Hosting options and monthly cost estimate](HOSTING_ASSESSMENT.md)

Use `/health/live` to check whether the process responds. Use `/health/ready` to check whether the application database is queryable before routing traffic. Readiness returns HTTP 503 when the query fails. See [ASP.NET Core health checks](https://learn.microsoft.com/en-us/aspnet/core/host-and-deploy/health-checks?view=aspnetcore-10.0).

The current artifact uses in-memory storage and generates signing keys at startup. Restarts clear application data and invalidate existing sessions and push subscriptions. A durable rollout needs a persistence and key management design, along with backups and a verified restore procedure.

## Java-era archive

These documents and templates describe the retired Java backend. Keep them as historical reference alongside the current publishing guide above.

- [Hosting options comparison](archive/java-era/deployment-options-comparison.md)
- [Azure deployment plan](archive/java-era/azure-deployment-plan.md)
- [Azure Cosmos DB template](archive/java-era/azure-cosmosdb-free-template.json)
- [Azure Static Web Apps template](archive/java-era/azure-frontend-staticwebapp.json)
