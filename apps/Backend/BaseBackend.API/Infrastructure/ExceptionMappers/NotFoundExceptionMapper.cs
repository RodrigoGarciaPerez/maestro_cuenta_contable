using BaseBackend.Application.Common.Exceptions;
using BaseBackend.Application.Common.Interfaces;
using BaseBackend.Application.Common.Models;

namespace BaseBackend.API.Infrastructure.ExceptionMappers;

public class NotFoundExceptionMapper : IExceptionMapper
{
    public bool CanMap(Exception exception) => exception is NotFoundException;

    public ExceptionMappingResult Map(Exception exception) =>
        new(StatusCode: StatusCodes.Status404NotFound,
            Title: "Resource not found",
            Detail: exception.Message);
}
