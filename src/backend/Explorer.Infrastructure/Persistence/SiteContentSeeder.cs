using Explorer.Domain.Content.Entities;
using Explorer.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;

namespace Explorer.Infrastructure.Persistence;

public static class SiteContentSeeder
{
    public static async Task SeedAsync(ExplorerDbContext db, CancellationToken cancellationToken = default)
    {
        // Hero Stories were retired. Remove legacy rows from existing databases once this
        // application version starts, while preserving all seasonal recommendation records.
        var retiredHeroStories = await db.SiteContents
            .Where(x => x.ContentType == "HeroStory")
            .ToListAsync(cancellationToken);

        if (retiredHeroStories.Count > 0)
        {
            db.SiteContents.RemoveRange(retiredHeroStories);
            await db.SaveChangesAsync(cancellationToken);
        }

        // Do not overwrite or reseed admin-managed seasonal content.
        if (await db.SiteContents.AnyAsync(cancellationToken)) return;

        var items = new[]
        {
            new SiteContent("اللاذقية", "شواطئ رملية وأجواء ساحلية منعشة تهرب من حر الصيف.", "ساحل", null, "summer", "latakia", 1, true),
            new SiteContent("صلنفة", "مصيف جبلي بين الغابات الكثيفة، مناخ معتدل طوال الصيف.", "جبال", null, "summer", "latakia", 2, true),
            new SiteContent("كسب", "قرية حدودية جبلية بمناظر خضراء وهواء بارد نسبيًا.", "طبيعة", null, "summer", "latakia", 3, true),
            new SiteContent("أرواد", "الجزيرة السورية الوحيدة المأهولة، نزهة بحرية قصيرة من طرطوس.", "جزيرة", null, "summer", "tartus", 4, true),
            new SiteContent("بلودان والزبداني", "تساقط ثلوج ومصايف شتوية قريبة من دمشق، أجواء بيت الجبل.", "ثلوج", null, "winter", "rif-dimashq", 1, true),
            new SiteContent("قلعة الحصن", "إطلالة ضبابية شتوية على أشهر قلعة صليبية بالعالم.", "أثري", null, "winter", "homs", 2, true),
            new SiteContent("حمّامات دمشق التاريخية", "تجربة دفء تقليدية بين الحجر القديم، مثالية بأيام البرد.", "تراث", null, "winter", "damascus", 3, true),
            new SiteContent("معلولا", "قرية تتحدث الآرامية، أجواء هادئة بين الصخور المتساقطة عليها الثلج أحيانًا.", "قرية", null, "winter", "rif-dimashq", 4, true)
        };

        db.SiteContents.AddRange(items);
        await db.SaveChangesAsync(cancellationToken);
    }
}
