// Explorer.Application.Authentication.Commands/RegisterCommand.cs
using MediatR;

namespace Explorer.Application.Authentication.Commands;

// 🌟 قمنا بجعل حقل الـ Role ينتهي بـ ? وتعيين قيمته الافتراضية null لكي لا يطالب به الـ API كحقل إلزامي
public record RegisterCommand(
    string Username,
    string Password,
    string FullName,
    DateTime? DateOfBirth,
    string Address,
    string? Role = null) : IRequest<AuthResult>;

public record AuthResult(bool IsSuccess, string Token, IEnumerable<string>? Errors = null);