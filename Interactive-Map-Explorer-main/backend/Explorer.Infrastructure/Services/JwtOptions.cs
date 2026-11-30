using System.Text;
using Microsoft.Extensions.Configuration;

namespace Explorer.Infrastructure.Services;

/// <summary>
/// Single source of truth for JWT settings. Both token creation (TokenService) and token
/// validation (AddJwtBearer) read from this object, so they can never drift apart.
/// Configure with user-secrets (dev) or environment variables (prod): Jwt__Key, Jwt__Issuer, ...
/// </summary>
public sealed class JwtOptions
{
    private const string DevKeyPrefix = "dev-only-";

    // Keys that were once committed to the public repository. They must never be used again.
    private static readonly string[] LeakedKeyMarkers =
    {
        "SuperSecretKeyThatIsVeryLongAndSecureForJwtToken123",
        "ChangeThisSecureKey"
    };

    public string Key { get; init; } = string.Empty;
    public string Issuer { get; init; } = "ExplorerApi";
    public string Audience { get; init; } = "ExplorerInteractiveMap";
    public int ExpiryMinutes { get; init; } = 24 * 60;

    public static JwtOptions FromConfiguration(IConfiguration configuration, bool isDevelopment)
    {
        var section = configuration.GetSection("Jwt");

        var key = section["Key"];
        if (string.IsNullOrWhiteSpace(key))
        {
            throw new InvalidOperationException(
                "Jwt:Key is not configured. Set it with 'dotnet user-secrets set \"Jwt:Key\" \"<random 32+ chars>\"' " +
                "(development) or the environment variable Jwt__Key (production).");
        }

        if (Encoding.UTF8.GetByteCount(key) < 32)
        {
            throw new InvalidOperationException("Jwt:Key must be at least 32 bytes long (HS256 needs a 256-bit key).");
        }

        if (LeakedKeyMarkers.Any(m => key.Contains(m, StringComparison.OrdinalIgnoreCase)))
        {
            throw new InvalidOperationException(
                "Jwt:Key is a key that was previously committed to git. Generate a new random key.");
        }

        if (!isDevelopment && key.StartsWith(DevKeyPrefix, StringComparison.Ordinal))
        {
            throw new InvalidOperationException("The development JWT key cannot be used outside Development.");
        }

        var expiry = int.TryParse(section["ExpiryMinutes"], out var minutes) && minutes > 0 ? minutes : 24 * 60;

        return new JwtOptions
        {
            Key = key,
            Issuer = string.IsNullOrWhiteSpace(section["Issuer"]) ? "ExplorerApi" : section["Issuer"]!,
            Audience = string.IsNullOrWhiteSpace(section["Audience"]) ? "ExplorerInteractiveMap" : section["Audience"]!,
            ExpiryMinutes = expiry
        };
    }
}
