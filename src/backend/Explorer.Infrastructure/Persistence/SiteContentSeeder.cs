using Explorer.Domain.Content.Entities;
using Explorer.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Explorer.Infrastructure.Persistence;

public static class SiteContentSeeder
{
    public static async Task SeedAsync(ExplorerDbContext db, CancellationToken cancellationToken = default)
    {
        if (await db.SiteContents.AnyAsync(cancellationToken)) return;

        var items = new[]
        {
            new SiteContent("HeroStory", "دمشق، حيث يبدأ التاريخ", "أقدم عاصمة مأهولة في العالم، بأزقتها الحجرية وجامعها الأموي الذي يتوسط نبض المدينة القديمة منذ آلاف السنين.", null, "#A6432E", "/assets/maps/1.webp", null, "damascus", 1, true),
            new SiteContent("HeroStory", "تدمر، عروس الصحراء", "أعمدة رومانية شامخة وسط الصحراء، شاهدة على واحدة من أعظم الحضارات التي عرفها الشرق القديم على طريق الحرير.", null, "#C79A3E", "/assets/maps/2.webp", null, "homs", 2, true),
            new SiteContent("HeroStory", "الساحل السوري، حيث يلتقي الجبل بالبحر", "من قلعة صلاح الدين المطلة على الغابات إلى شواطئ اللاذقية وطرطوس، طبيعة خضراء تلامس زرقة المتوسط.", null, "#0F6E68", "/assets/maps/3.webp", null, "latakia", 3, true),

            new SiteContent("SeasonalRecommendation", "اللاذقية", "شواطئ رملية وأجواء ساحلية منعشة تهرب من حر الصيف.", "ساحل", "#0F6E68", null, "summer", "latakia", 1, true),
            new SiteContent("SeasonalRecommendation", "صلنفة", "مصيف جبلي بين الغابات الكثيفة، مناخ معتدل طوال الصيف.", "جبال", "#0F6E68", null, "summer", "latakia", 2, true),
            new SiteContent("SeasonalRecommendation", "كسب", "قرية حدودية جبلية بمناظر خضراء وهواء بارد نسبيًا.", "طبيعة", "#0F6E68", null, "summer", "latakia", 3, true),
            new SiteContent("SeasonalRecommendation", "أرواد", "الجزيرة السورية الوحيدة المأهولة، نزهة بحرية قصيرة من طرطوس.", "جزيرة", "#0F6E68", null, "summer", "tartus", 4, true),
            new SiteContent("SeasonalRecommendation", "بلودان والزبداني", "تساقط ثلوج ومصايف شتوية قريبة من دمشق، أجواء بيت الجبل.", "ثلوج", "#1C2430", null, "winter", "rif-dimashq", 1, true),
            new SiteContent("SeasonalRecommendation", "قلعة الحصن", "إطلالة ضبابية شتوية على أشهر قلعة صليبية بالعالم.", "أثري", "#1C2430", null, "winter", "homs", 2, true),
            new SiteContent("SeasonalRecommendation", "حمّامات دمشق التاريخية", "تجربة دفء تقليدية بين الحجر القديم، مثالية بأيام البرد.", "تراث", "#1C2430", null, "winter", "damascus", 3, true),
            new SiteContent("SeasonalRecommendation", "معلولا", "قرية تتحدث الآرامية، أجواء هادئة بين الصخور المتساقطة عليها الثلج أحيانًا.", "قرية", "#1C2430", null, "winter", "rif-dimashq", 4, true)
        };

        db.SiteContents.AddRange(items);
        await db.SaveChangesAsync(cancellationToken);
    }
}
