using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Controllers;
using Microsoft.AspNetCore.OpenApi;
using Microsoft.OpenApi;

namespace TodoBackend.Api.Features.Todos;

internal sealed class TodoCreateOpenApi : IOpenApiOperationTransformer
{
    public async Task TransformAsync(OpenApiOperation operation, OpenApiOperationTransformerContext context,
        CancellationToken cancellationToken)
    {
        if (context.Description.ActionDescriptor is not ControllerActionDescriptor action ||
            action.ControllerTypeInfo.AsType() != typeof(TodoController) ||
            action.ActionName != nameof(TodoController.Create) ||
            operation.Responses?.TryGetValue("400", out var response) != true ||
            response?.Content is not { } content)
        {
            return;
        }

        // MVC records one response type per status code. Add the Problem Details format
        // alongside the validation messages returned as legacy strings.
        content["application/problem+json"] = new OpenApiMediaType
        {
            Schema = await context.GetOrCreateSchemaAsync(typeof(ProblemDetails), cancellationToken: cancellationToken)
        };
    }
}
