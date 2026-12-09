namespace Explorer.Application.Users.Queries;

public record UserDto(
    string Id,
    string Email,
    string FullName,
    string UserRole,
    DateTime CreatedAt,
    string? Address = null
);