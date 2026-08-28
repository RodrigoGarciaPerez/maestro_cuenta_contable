namespace BaseBackend.Application.Common.Models;

/// <summary>
/// Framework-agnostic representation of how an exception should be communicated to the caller.
/// The presentation layer (API) is responsible for translating this into the actual HTTP response.
/// </summary>
public record ExceptionMappingResult(
    int StatusCode,
    string Title,
    string? Detail = null,
    IDictionary<string, string[]>? ValidationErrors = null);
