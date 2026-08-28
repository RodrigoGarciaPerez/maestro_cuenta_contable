using BaseBackend.Application.Common.Exceptions;
using BaseBackend.Application.Common.Interfaces;
using BaseBackend.Application.Common.Models;

namespace BaseBackend.API.Infrastructure.ExceptionMappers;

public class ConflictExceptionMapper : IExceptionMapper
{
    public bool CanMap(Exception exception) => exception is ConflictException;

    public ExceptionMappingResult Map(Exception exception) =>
        new(StatusCode: StatusCodes.Status409Conflict,
            Title: "Conflict",
            Detail: exception.Message);
}
