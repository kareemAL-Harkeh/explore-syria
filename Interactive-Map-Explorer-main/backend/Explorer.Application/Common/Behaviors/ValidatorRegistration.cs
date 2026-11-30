using FluentValidation;
using Microsoft.Extensions.DependencyInjection;

namespace Explorer.Application.Common.Behaviors;

public static class ValidatorRegistration
{
    /// <summary>Registers every IValidator&lt;T&gt; implementation found in this assembly.</summary>
    public static IServiceCollection AddApplicationValidators(this IServiceCollection services)
    {
        var validatorInterface = typeof(IValidator<>);

        var registrations = typeof(ValidatorRegistration).Assembly
            .GetTypes()
            .Where(t => t is { IsClass: true, IsAbstract: false, IsGenericTypeDefinition: false })
            .SelectMany(t => t.GetInterfaces()
                .Where(i => i.IsGenericType && i.GetGenericTypeDefinition() == validatorInterface)
                .Select(i => (Service: i, Implementation: t)));

        foreach (var (service, implementation) in registrations)
        {
            services.AddTransient(service, implementation);
        }

        return services;
    }
}
