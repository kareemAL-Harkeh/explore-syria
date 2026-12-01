using Explorer.Domain.Common.Exceptions;
using FluentValidation;
using Microsoft.AspNetCore.Diagnostics;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Explorer.Api.Middleware;

public class GlobalExceptionHandler : IExceptionHandler
{
    private readonly ILogger<GlobalExceptionHandler> _logger;

    public GlobalExceptionHandler(ILogger<GlobalExceptionHandler> logger)
    {
        _logger = logger;
    }

    public async ValueTask<bool> TryHandleAsync(
        HttpContext httpContext,
        Exception exception,
        CancellationToken cancellationToken)
    {
        // Client closed the connection - nothing to report.
        if (exception is OperationCanceledException && httpContext.RequestAborted.IsCancellationRequested)
        {
            return true;
        }

        ProblemDetails problemDetails;

        if (exception is ValidationException validationException)
        {
            var errors = validationException.Errors
                .GroupBy(e => e.PropertyName)
                .ToDictionary(g => g.Key, g => g.Select(e => e.ErrorMessage).Distinct().ToArray());

            problemDetails = new ValidationProblemDetails(errors)
            {
                Status = StatusCodes.Status400BadRequest,
                Title = "Validation Error",
                Detail = string.Join(" ", errors.Values.SelectMany(v => v).Distinct()),
                Instance = httpContext.Request.Path
            };
        }
        else
        {
            var (statusCode, title, detail) = exception switch
            {
                NotFoundException ex => (StatusCodes.Status404NotFound, "Not Found", ex.Message),
                KeyNotFoundException ex => (StatusCodes.Status404NotFound, "Not Found", ex.Message),

                UnauthorizedException ex => (StatusCodes.Status403Forbidden, "Forbidden", ex.Message),
                UnauthorizedAccessException ex => (StatusCodes.Status403Forbidden, "Forbidden", ex.Message),

                BadRequestException ex => (StatusCodes.Status400BadRequest, "Bad Request", ex.Message),

                // Framework/domain ArgumentExceptions carry internal parameter names - never echo them.
                ArgumentException => (StatusCodes.Status400BadRequest, "Bad Request", "البيانات المرسلة غير صالحة."),

                // e.g. two quick clicks on "like" hitting the unique key - the client can simply retry.
                DbUpdateException => (StatusCodes.Status409Conflict, "Conflict", "تعذّر تنفيذ العملية بسبب تعارض، أعد المحاولة."),

                _ => (StatusCodes.Status500InternalServerError, "Server Error", "حدث خطأ غير متوقع في الخادم.")
            };

            problemDetails = new ProblemDetails
            {
                Status = statusCode,
                Title = title,
                Detail = detail,
                Instance = httpContext.Request.Path
            };
        }

        // Expected client errors are warnings; only real server faults are errors.
        if (problemDetails.Status >= StatusCodes.Status500InternalServerError)
        {
            _logger.LogError(exception, "Unhandled exception: {Message}", exception.Message);
        }
        else
        {
            _logger.LogWarning("Request failed with {Status}: {Message} {Inner}", problemDetails.Status, exception.Message, exception.InnerException?.Message);
        }

        httpContext.Response.StatusCode = problemDetails.Status ?? StatusCodes.Status500InternalServerError;
        await httpContext.Response.WriteAsJsonAsync(problemDetails, problemDetails.GetType(), cancellationToken);

        return true;
    }
}
