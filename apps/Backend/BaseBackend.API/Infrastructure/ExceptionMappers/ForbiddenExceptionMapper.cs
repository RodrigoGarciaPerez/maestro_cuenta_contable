using BaseBackend.Application.Common.Exceptions;
using BaseBackend.Application.Common.Interfaces;
using BaseBackend.Application.Common.Models;

namespace BaseBackend.API.Infrastructure.ExceptionMappers;

public class ForbiddenExceptionMapper : IExceptionMapper
{
    public bool CanMap(Exception exception) => exception is ForbiddenException;

    public ExceptionMappingResult Map(Exception exception) =>
        new(StatusCode: StatusCodes.Status403Forbidden,
            Title: "Forbidden",
            Detail: exception.Message);
}
