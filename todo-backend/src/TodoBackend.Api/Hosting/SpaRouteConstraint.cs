using Microsoft.AspNetCore.Routing;

namespace TodoBackend.Api.Hosting;

// Server namespaces must never be rewritten to the public application shell.
public sealed class SpaRouteConstraint : IRouteConstraint
{
    public static bool IsFrontendPath(PathString path) =>
        !path.StartsWithSegments("/api", StringComparison.OrdinalIgnoreCase) &&
        !path.StartsWithSegments("/health", StringComparison.OrdinalIgnoreCase) &&
        !path.StartsWithSegments("/openapi", StringComparison.OrdinalIgnoreCase);

    public bool Match(HttpContext? httpContext, IRouter? route, string routeKey,
        RouteValueDictionary values, RouteDirection routeDirection) =>
        httpContext is not null && IsFrontendPath(httpContext.Request.Path);
}
