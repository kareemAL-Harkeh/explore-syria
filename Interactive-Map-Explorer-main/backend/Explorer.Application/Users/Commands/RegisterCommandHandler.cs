// Explorer.Application.Authentication.Commands/RegisterCommandHandler.cs
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Explorer.Domain.Users.Entities;
using MediatR;
using Microsoft.AspNetCore.Identity;
using Microsoft.Extensions.Configuration;
using Microsoft.IdentityModel.Tokens;

namespace Explorer.Application.Authentication.Commands;

public class RegisterCommandHandler : IRequestHandler<RegisterCommand, AuthResult>
{
    private readonly UserManager<ApplicationUser> _userManager;
    private readonly IConfiguration _configuration;

    public RegisterCommandHandler(UserManager<ApplicationUser> userManager, IConfiguration configuration)
    {
        _userManager = userManager;
        _configuration = configuration;
    }

    public async Task<AuthResult> Handle(RegisterCommand request, CancellationToken cancellationToken)
    {
        // 1. التحقق من عدم تكرار اسم المستخدم (البريد الإلكتروني) في جداول قاعدة البيانات
        var existingUser = await _userManager.FindByNameAsync(request.Username);
        if (existingUser is not null)
        {
            return new AuthResult(false, string.Empty, ["Username already exists."]);
        }

        // 2. تطبيق الفكرة البرو: فرض صلاحية "User" القياسية تلقائياً كخيار افتراضي محمي
        // وتجاهل أي رول يتم حقنه أو إرساله من الفرونت إند لأمان النظام
        var targetRole = ApplicationRoles.User;

        // 3. بناء كائن المستخدم الجديد وضخ البيانات الأساسية مع حقل الـ CreatedAt الثابت
        var user = new ApplicationUser
        {
            UserName = request.Username,
            Email = request.Username,
            FullName = request.FullName,
            DateOfBirth = request.DateOfBirth,
            Address = request.Address ?? "غير محدد",
            UserRole = targetRole,
            CreatedAt = DateTime.UtcNow // تسجيل وقت إنشاء الحساب داخل السيستم
        };

        // 4. الحفظ في الداتابيس عبر الـ Identity وتشفير الباسورد بأمان
        var result = await _userManager.CreateAsync(user, request.Password);
        if (!result.Succeeded)
        {
            return new AuthResult(false, string.Empty, result.Errors.Select(e => e.Description));
        }

        // 5. ربط الصلاحية القياسية رسمياً باليوزر في جداول الـ Identity المتقاطعة
        await _userManager.AddToRoleAsync(user, targetRole);

        // 6. توليد التوكن الفوري ليدخل المستخدم إلى التطبيق مباشرة بعد نجاح التسجيل
        var token = GenerateJwtToken(user);
        return new AuthResult(true, token);
    }

    private string GenerateJwtToken(ApplicationUser user)
    {
        var jwtSettings = _configuration.GetSection("Jwt");
        var key = jwtSettings.GetValue<string>("Key")!;
        
        // إضافة الـ Roles والـ Custom Claims للتوكن بشكل مودرن ليفهمها الفرونت إند مباشرة
        var claims = new List<Claim>
        {
            new Claim(JwtRegisteredClaimNames.Sub, user.Id),
            new Claim(ClaimTypes.NameIdentifier, user.Id),
            new Claim(ClaimTypes.Name, user.UserName!),
            new Claim("fullName", user.FullName),
            new Claim(ClaimTypes.Role, user.UserRole) // حقل الرول القياسي للـ API [Authorize(Roles = "...")]
        };

        var signingKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(key));
        var creds = new SigningCredentials(signingKey, SecurityAlgorithms.HmacSha256);

        var token = new JwtSecurityToken(
            jwtSettings.GetValue<string>("Issuer"),
            jwtSettings.GetValue<string>("Audience"),
            claims,
            expires: DateTime.UtcNow.AddDays(7),
            signingCredentials: creds);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}