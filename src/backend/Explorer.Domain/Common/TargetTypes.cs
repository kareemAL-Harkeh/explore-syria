namespace Explorer.Domain.Common;

/// <summary>The kinds of catalogue items users can favourite or review.</summary>
public static class TargetTypes
{
    public const string Place = "Place";
    public const string Hotel = "Hotel";

    /// <summary>
    /// Maps user input ("place", "places", "Hotel"...) to its canonical value,
    /// or returns null when the type is not supported.
    /// </summary>
    public static string? Normalize(string? value)
    {
        if (string.IsNullOrWhiteSpace(value)) return null;

        return value.Trim().ToLowerInvariant() switch
        {
            "place" or "places" => Place,
            "hotel" or "hotels" => Hotel,
            _ => null
        };
    }
}
