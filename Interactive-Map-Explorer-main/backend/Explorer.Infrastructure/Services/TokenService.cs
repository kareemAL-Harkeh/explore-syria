using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Explorer.Application.Common.Interfaces;
using Explorer.Domain.Users.Entities;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;

namespace Explorer.Infrastructure.Services;

public class TokenService : ITokenService
{
    private readonly IConfiguration _configuration;

    public TokenService(IConfiguration configuration)
    {
        _configuration = configuration;
    }

    public Task<string> GenerateJwtTokenAsync(ApplicationUser user)
    {
        var claims = new List<Claim>
        {
            new(ClaimTypes.NameIdentifier, user.Id),
            new(ClaimTypes.Email, user.Email!),
            new(ClaimTypes.Name, user.FullName),
            new(ClaimTypes.Role, user.UserRole)
        };

        // دعم القراءتين "JwtSettings:SecretKey" و "Jwt:Key" مع قيمة افتراضية لتجنب الـ Exception
        var secretKey = _configuration["JwtSettings:SecretKey"] 
            ?? _configuration["Jwt:Key"] 
            ?? "ChangeThisSecureKeyForProd2026!InteractiveMapDefaultSecret";

        var issuer = _configuration["JwtSettings:Issuer"] ?? _configuration["Jwt:Issuer"] ?? "InteractiveMap";
        var audience = _configuration["JwtSettings:Audience"] ?? _configuration["Jwt:Audience"] ?? "InteractiveMapUsers";

        var keyBytes = Encoding.UTF8.GetBytes(secretKey);
        var key = new SymmetricSecurityKey(keyBytes);
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var tokenDescriptor = new JwtSecurityToken(
            issuer: issuer,
            audience: audience,
            claims: claims,
            expires: DateTime.UtcNow.AddDays(7),
            signingCredentials: creds
        );

        var token = new JwtSecurityTokenHandler().WriteToken(tokenDescriptor);
        return Task.FromResult(token);
    }
}