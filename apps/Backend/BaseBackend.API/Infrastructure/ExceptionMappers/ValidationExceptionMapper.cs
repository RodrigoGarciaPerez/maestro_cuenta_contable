using BaseBackend.Application.Common.Interfaces;
using BaseBackend.Application.Common.Models;
using FluentValidation;

namespace BaseBackend.API.Infrastructure.ExceptionMappers;

public class ValidationExceptionMapper : IExceptionMapper
{
    public bool CanMap(Exception exception) => exception is ValidationException;

    public ExceptionMappingResult Map(Exception exception)
    {
        var ex = (ValidationException)exception;

        var errors = ex.Errors
            .GroupBy(e => e.PropertyName, StringComparer.OrdinalIgnoreCase)
            .ToDictionary(
                g => g.Key,
                g => g.Select(e => e.ErrorMessage).ToArray());

        return new ExceptionMappingResult(
            StatusCode: StatusCodes.Status400BadRequest,
            Title: "Validation failed",
            Detail: "One or more validation errors occurred.",
            ValidationErrors: errors);
    }
}
