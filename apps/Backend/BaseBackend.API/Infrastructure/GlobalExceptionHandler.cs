using BaseBackend.Application.Common.Interfaces;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;

namespace BaseBackend.API.Infrastructure;

/// <summary>
/// Intercepts all unhandled exceptions and writes a standardized ProblemDetails response.
/// Delegates the mapping logic to registered <see cref="IExceptionMapper"/> implementations,
/// which can be extended without modifying this class.
/// </summary>
internal sealed class GlobalExceptionHandler(
    IEnumerable<IExceptionMapper> mappers,
    IProblemDetailsService problemDetailsService,
    ILogger<GlobalExceptionHandler> logger)
    : IExceptionHandler
{
    public async ValueTask<bool> TryHandleAsync(
        HttpContext httpContext,
        Exception exception,
        CancellationToken cancellationToken)
    {
        logger.LogError(exception, "Unhandled exception occurred");

        // Find the first mapper that can handle this exception type.
        // Mappers are evaluated in registration order — specific mappers must be registered before DefaultExceptionMapper.
        var mapper = mappers.First(m => m.CanMap(exception));
        var result = mapper.Map(exception);

        httpContext.Response.StatusCode = result.StatusCode;

        ProblemDetails problemDetails = result.ValidationErrors is not null
            ? new ValidationProblemDetails(result.ValidationErrors)
            {
                Status = result.StatusCode,
                Title = result.Title,
                Detail = result.Detail
            }
            : new ProblemDetails
            {
                Status = result.StatusCode,
                Title = result.Title,
                Detail = result.Detail
            };

        await problemDetailsService.WriteAsync(new ProblemDetailsContext
        {
            HttpContext = httpContext,
            ProblemDetails = problemDetails,
            Exception = exception
        });

        return true;
    }
}
