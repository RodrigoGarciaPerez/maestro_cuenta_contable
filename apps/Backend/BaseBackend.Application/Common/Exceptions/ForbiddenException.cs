namespace BaseBackend.Application.Common.Exceptions;

public class ForbiddenException(string message = "Access to this resource is denied.")
    : Exception(message);
