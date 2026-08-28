using BaseBackend.API.Infrastructure;
using BaseBackend.API.Infrastructure.ExceptionMappers;
using BaseBackend.Application.Common.Interfaces;

namespace BaseBackend.API.Extensions;

public static class ExceptionHandlingExtensions
{
    /// <summary>
    /// Registers the global exception handler and all built-in exception mappers.
    /// To add a custom mapper: services.AddExceptionMapper&lt;MyExceptionMapper&gt;()
    /// IMPORTANT: register custom mappers BEFORE calling this method so they take
    /// priority over the DefaultExceptionMapper fallback.
    /// </summary>
    public static IServiceCollection AddExceptionHandling(this IServiceCollection services)
    {
        // Built-in mappers — order matters: specific first, default last.
        services.AddExceptionMapper<ValidationExceptionMapper>();
        services.AddExceptionMapper<NotFoundExceptionMapper>();
        services.AddExceptionMapper<ForbiddenExceptionMapper>();
        services.AddExceptionMapper<ConflictExceptionMapper>();
        services.AddExceptionMapper<DefaultExceptionMapper>();

        services.AddExceptionHandler<GlobalExceptionHandler>();
        services.AddProblemDetails();

        return services;
    }

    /// <summary>
    /// Registers a single <see cref="IExceptionMapper"/> implementation.
    /// Use this to add project-specific mappers on top of the base set.
    /// </summary>
    public static IServiceCollection AddExceptionMapper<TMapper>(this IServiceCollection services)
        where TMapper : class, IExceptionMapper
    {
        services.AddSingleton<IExceptionMapper, TMapper>();
        return services;
    }
}
