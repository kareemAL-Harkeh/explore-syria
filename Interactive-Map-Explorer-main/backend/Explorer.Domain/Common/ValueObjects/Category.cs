namespace Explorer.Domain.Common.ValueObjects;

public sealed record Category
{
    public string Value { get; }

    public static readonly Category Historical = new("historical");
    public static readonly Category Cultural = new("cultural");
    public static readonly Category Archaeological = new("archaeological");
    public static readonly Category Nature = new("nature");

    private static readonly HashSet<string> AllowedCategories = new(StringComparer.OrdinalIgnoreCase)
    {
        "historical", "cultural", "archaeological", "nature"
    };

    public Category(string value)
    {
        if (string.IsNullOrWhiteSpace(value))
            throw new ArgumentException("Category value cannot be empty.", nameof(value));

        var normalized = value.Trim().ToLowerInvariant();
        
        Value = normalized;
    }

    public static implicit operator string(Category category) => category.Value;
    public static explicit operator Category(string value) => new(value);
}