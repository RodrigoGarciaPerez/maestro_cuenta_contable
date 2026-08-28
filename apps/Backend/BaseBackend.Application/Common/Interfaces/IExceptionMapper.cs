using BaseBackend.Application.Common.Models;

namespace BaseBackend.Application.Common.Interfaces;

/// <summary>
/// Defines a mapper that converts a specific exception type into an <see cref="ExceptionMappingResult"/>.
/// Implement this interface in the API layer to handle new exception types
/// without modifying the global exception handler.
/// </summary>
public interface IExceptionMapper
{
    /// <summary>Returns true if this mapper can handle the given exception.</summary>
    bool CanMap(Exception exception);

    /// <summary>Maps the exception to a framework-agnostic result. Only called when <see cref="CanMap"/> returns true.</summary>
    ExceptionMappingResult Map(Exception exception);
}
