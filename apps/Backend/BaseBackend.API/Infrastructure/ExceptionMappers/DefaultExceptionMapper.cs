using BaseBackend.Application.Common.Interfaces;
using BaseBackend.Application.Common.Models;

namespace BaseBackend.API.Infrastructure.ExceptionMappers;

/// <summary>
/// Fallback mapper for any unhandled exception.
/// Returns 500 without leaking internal details.
/// </summary>
public class DefaultExceptionMapper : IExceptionMapper
{
    public bool CanMap(Exception exception) => true;

    public ExceptionMappingResult Map(Exception exception) =>
        new(StatusCode: StatusCodes.Status500InternalServerError,
            Title: "Internal server error",
            Detail: "An unexpected error occurred. Please try again later.");
}
