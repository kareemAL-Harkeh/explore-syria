using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

#pragma warning disable CA1814 // Prefer jagged arrays over multidimensional

namespace Explorer.Infrastructure.Migrations
{
    /// <inheritdoc />
    public partial class AddCityRelationships : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.UpdateData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "roles-admin-guid-001",
                column: "ConcurrencyStamp",
                value: "a587548f-35fd-4257-b3aa-d5c4be2d7667");

            migrationBuilder.UpdateData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "roles-influencer-guid-003",
                column: "ConcurrencyStamp",
                value: "00ac38c4-0e93-4ef4-8301-375ff791a829");

            migrationBuilder.UpdateData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "roles-user-guid-002",
                column: "ConcurrencyStamp",
                value: "0e3c432f-e7b2-4625-8e3f-7468b1169641");

            migrationBuilder.UpdateData(
                table: "AspNetUsers",
                keyColumn: "Id",
                keyValue: "user-admin-001",
                column: "PasswordHash",
                value: "AQAAAAIAAYagAAAAEMax75jHyh6MERiojSUszGik1F7WgrJH16OIJ2BIDNh+Sbk6f4TTqmGotgQJODNB6g==");

            migrationBuilder.UpdateData(
                table: "AspNetUsers",
                keyColumn: "Id",
                keyValue: "user-influencer-003",
                column: "PasswordHash",
                value: "AQAAAAIAAYagAAAAEBaOmw9iTIsigU1hDF4VPp1f3qS0lvAK5PvoWamTWbGSKtw0jdEIetseD8MKKxq1ng==");

            migrationBuilder.UpdateData(
                table: "AspNetUsers",
                keyColumn: "Id",
                keyValue: "user-standard-002",
                column: "PasswordHash",
                value: "AQAAAAIAAYagAAAAEF5MT0iois4WQC0MML1RtS/cwNVsMh2+A/IkKo1rTfErBX/QYtTP0jee/t8LsrAsYA==");

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "aleppo-city",
                column: "Description",
                value: "Aleppo is a major historic city known for its citadel and ancient souks.");

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "damascus-city",
                column: "Description",
                value: "Damascus is the capital and one of the oldest continuously inhabited cities in the world.");

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "daraa-city",
                column: "Description",
                value: "Daraa is a southern Syrian city with a strategic and historical role.");

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "deir-ez-zor-city",
                column: "Description",
                value: "Deir ez-Zor is a major Euphrates city with a long trading and cultural heritage.");

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "hama-city",
                column: "Description",
                value: "Hama is famous for its historic norias and riverfront monuments.");

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "hasakah-city",
                column: "Description",
                value: "Hasakah is a northeastern city with strong Mesopotamian and local heritage.");

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "homs-city",
                column: "Description",
                value: "Homs is a central Syrian city with an important strategic and cultural heritage.");

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "idlib-city",
                column: "Description",
                value: "Idlib is a northwest Syrian city with strong historical and rural significance.");

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "latakia-city",
                column: "Description",
                value: "Latakia is the main Syrian coastal city and the province's commercial hub.");

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "quneitra-city",
                column: "Description",
                value: "Quneitra is a frontier city in the Golan region with exceptional scenery.");

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "raqqa-city",
                column: "Description",
                value: "Raqqa is an ancient Euphrates city with deep historical layers.");

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "suwayda-city",
                column: "Description",
                value: "As-Suwayda is a mountain city known for its heritage and local identity.");

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "tartus-city",
                column: "Description",
                value: "Tartus is a historic coastal city and an important harbor on the Mediterranean.");

            migrationBuilder.InsertData(
                table: "Cities",
                columns: new[] { "Id", "Description", "ImageUrl", "Name", "NameArabic", "RegionId" },
                values: new object[,]
                {
                    { "aleppo-afrin", "Afrin is a city in the northwestern countryside of Aleppo, celebrated for olive cultivation.", "/assets/111.jfif", "Afrin", "عفرين", "aleppo" },
                    { "aleppo-ain-al-arab", "Ain al-Arab is a northern city near the Turkish frontier, often called Kobani.", "/assets/33.jfif", "Ain al-Arab", "عين العرب", "aleppo" },
                    { "aleppo-al-bab", "Al-Bab is an important city northeast of Aleppo.", "/assets/22.jfif", "Al-Bab", "الباب", "aleppo" },
                    { "aleppo-as-safira", "As-Safira is a city southeast of Aleppo with industrial importance.", "/assets/111.jfif", "As-Safira", "السفيرة", "aleppo" },
                    { "aleppo-azaz", "Azaz is a major northern city near the Turkish border.", "/assets/33.jfif", "Azaz", "أعزاز", "aleppo" },
                    { "aleppo-jarablus", "Jarablus is located on the Euphrates near the Turkish border.", "/assets/22.jfif", "Jarablus", "جرابلس", "aleppo" },
                    { "aleppo-manbij", "Manbij is a large northern Syrian city near the Euphrates region.", "/assets/111.jfif", "Manbij", "منبج", "aleppo" },
                    { "as-suwayda-al-qurya", "Al-Qurya is a southwestern town of significant local historical value.", "/assets/33.jfif", "Al-Qurya", "القريا", "as-suwayda" },
                    { "as-suwayda-arman", "Arman is a known town in the As-Suwayda countryside.", "/assets/111.jfif", "Arman", "عرمان", "as-suwayda" },
                    { "as-suwayda-salkhad", "Salkhad is a southern city known for its castle and local heritage.", "/assets/22.jfif", "Salkhad", "صلخد", "as-suwayda" },
                    { "as-suwayda-shahba", "Shahba is a historic city north of As-Suwayda with Roman heritage.", "/assets/111.jfif", "Shahba", "شهبا", "as-suwayda" },
                    { "daraa-al-harak", "Al-Harak lies east of Daraa and is a notable settlement in the region.", "/assets/33.jfif", "Al-Harak", "الحراك", "daraa" },
                    { "daraa-alsnmin", "Al-Sanamin is a northern city in Daraa province.", "/assets/22.jfif", "Al-Sanamin", "الصنمين", "daraa" },
                    { "daraa-busra-al-sham", "Busra al-Sham is a historic city with important Roman and Byzantine heritage.", "/assets/111.jfif", "Busra al-Sham", "بصرى الشام", "daraa" },
                    { "daraa-inkhel", "Inkhil is a northern city in Daraa province.", "/assets/111.jfif", "Inkhil", "إنخل", "daraa" },
                    { "daraa-jassem", "Jassem is a city in the northwest of the province.", "/assets/111.jfif", "Jassem", "جاسم", "daraa" },
                    { "daraa-nawa", "Nawa is a major city in the western part of Daraa province.", "/assets/33.jfif", "Nawa", "نوى", "daraa" },
                    { "daraa-tafas", "Tafas is a western city in Daraa province.", "/assets/22.jfif", "Tafas", "طفس", "daraa" },
                    { "deir-ez-zor-al-asharah", "Al-Asharah lies on the Euphrates between Mayadin and Al-Bukamal.", "/assets/111.jfif", "Al-Asharah", "العشارة", "deir-ez-zor" },
                    { "deir-ez-zor-al-bukamal", "Al-Bukamal is an eastern city on the Euphrates near the Iraqi border.", "/assets/22.jfif", "Al-Bukamal", "البوكمال", "deir-ez-zor" },
                    { "deir-ez-zor-al-mayadin", "Al-Mayadin is a large city on the southern bank of the Euphrates.", "/assets/111.jfif", "Al-Mayadin", "الميادين", "deir-ez-zor" },
                    { "deir-ez-zor-muhasan", "Muhasan is a town on the Euphrates east of Deir ez-Zor.", "/assets/33.jfif", "Muhasan", "موحسن", "deir-ez-zor" },
                    { "hama-maharda", "Maharda is a city north of Hama on the Euphrates riverbank.", "/assets/33.jfif", "Maharda", "محردة", "hama" },
                    { "hama-misyaf", "Masyaf is a mountain city renowned for its castle and heritage.", "/assets/22.jfif", "Masyaf", "مصياف", "hama" },
                    { "hama-salamiyah", "Salamiyah is an eastern city in Hama province with a long historical legacy.", "/assets/111.jfif", "Salamiyah", "السلمية", "hama" },
                    { "hama-suran", "Suran is a northern city in Hama province.", "/assets/111.jfif", "Suran", "صوران", "hama" },
                    { "hama-tybat-al-imam", "A notable northern city in the Hama region.", "/assets/22.jfif", "Taybat al-Imam", "طيبة الإمام", "hama" },
                    { "hasakah-al-darbasiyah", "Al-Darbasiyah is a border town north of Hasakah.", "/assets/111.jfif", "Al-Darbasiyah", "الدرباسية", "al-hasakah" },
                    { "hasakah-al-malikiyah", "Al-Malikiyah lies in the far northeast near the Iraqi and Turkish borders.", "/assets/22.jfif", "Al-Malikiyah", "المالكية", "al-hasakah" },
                    { "hasakah-al-qamishli", "Qamishli is one of the largest and most important cities in northeastern Syria.", "/assets/111.jfif", "Qamishli", "القامشلي", "al-hasakah" },
                    { "hasakah-al-shaddadi", "Al-Shaddadi is a city south of Hasakah toward the steppe.", "/assets/33.jfif", "Al-Shaddadi", "الشدادي", "al-hasakah" },
                    { "hasakah-amuda", "Amuda is a city northwest of Qamishli.", "/assets/33.jfif", "Amuda", "عامودا", "al-hasakah" },
                    { "hasakah-ras-al-ain", "Ras al-Ain is a border city on the Syrian-Turkish frontier.", "/assets/22.jfif", "Ras al-Ain", "رأس العين", "al-hasakah" },
                    { "homs-al-hawlah", "Al-Hawlah is a known local settlement in the Homs countryside.", "/assets/33.jfif", "Al-Hawlah", "الحولة", "homs" },
                    { "homs-al-qusayr", "Al-Qusayr is a city southwest of Homs near the Lebanese border.", "/assets/22.jfif", "Al-Qusayr", "القصير", "homs" },
                    { "homs-ar-rastan", "Ar-Rastan is a city north of Homs on the Euphrates tributary area.", "/assets/111.jfif", "Ar-Rastan", "الرستن", "homs" },
                    { "homs-palmyra", "Palmyra is a famous oasis and archaeological city in the Syrian desert.", "/assets/111.jfif", "Palmyra", "تدمر", "homs" },
                    { "homs-talkalakh", "Talkalakh is a well-known settlement in the rural Homs area.", "/assets/22.jfif", "Talkalakh", "تلكلخ", "homs" },
                    { "homs-tall-kalakh", "Tall Kalakh is a city west of Homs near the Lebanese frontier.", "/assets/33.jfif", "Tall Kalakh", "تل كلخ", "homs" },
                    { "idlib-ar-reeha", "Ar-Raiha is a southern city of Idlib known for its agriculture and geography.", "/assets/22.jfif", "Ar-Raiha", "أريحا", "idlib" },
                    { "idlib-dana", "Dana is an important town in the north of the province.", "/assets/22.jfif", "Dana", "الدانا", "idlib" },
                    { "idlib-jisr-al-shughur", "Jisr al-Shughur is a city west of Idlib near the Euphrates and Turkish border.", "/assets/111.jfif", "Jisr al-Shughur", "جسر الشغور", "idlib" },
                    { "idlib-maarat-al-numan", "Maarat al-Numan is a historic city in southern Idlib with a strong cultural reputation.", "/assets/33.jfif", "Maarat al-Numan", "معرة النعمان", "idlib" },
                    { "idlib-saraqib", "Saraqib is an eastern city of Idlib with strategic importance.", "/assets/111.jfif", "Saraqib", "سراقب", "idlib" },
                    { "idlib-sarmada", "Sarmada is a notable town in northern Idlib.", "/assets/33.jfif", "Sarmada", "سرمدا", "idlib" },
                    { "latakia-al-haffa", "Al-Haffa is a mountain city east of Latakia near Saladin's castle.", "/assets/22.jfif", "Al-Haffa", "الحفة", "latakia" },
                    { "latakia-al-qardaha", "Al-Qardaha is a mountainous region city in the Latakia countryside.", "/assets/33.jfif", "Al-Qardaha", "القرداحة", "latakia" },
                    { "latakia-jableh", "Jableh is a coastal city south of Latakia with a rich maritime history.", "/assets/111.jfif", "Jableh", "جبلة", "latakia" },
                    { "latakia-salnfa", "Salnfa is a scenic mountain town known for its climate and nature.", "/assets/111.jfif", "Salnfa", "صلنفة", "latakia" },
                    { "quneitra-al-hadhr", "Al-Hadhr is a village located north of Quneitra near the mountain slopes.", "/assets/33.jfif", "Al-Hadhr", "الحضر", "quneitra" },
                    { "quneitra-jabata-al-khashab", "Jabata al-Khashab is a town in the northern Quneitra countryside.", "/assets/22.jfif", "Jabata al-Khashab", "جباتا الخشب", "quneitra" },
                    { "quneitra-khan-arnabah", "Khan Arnabah is an important population center in the Syrian-controlled part of Quneitra.", "/assets/111.jfif", "Khan Arnabah", "خان أرنبة", "quneitra" },
                    { "raqqa-ain-issa", "Ain Issa is a town north of Raqqa with local administrative significance.", "/assets/33.jfif", "Ain Issa", "عين عيسى", "ar-raqqah" },
                    { "raqqa-al-sabkhah", "Al-Sabkhah is a town east of Raqqa on the Euphrates.", "/assets/111.jfif", "Al-Sabkhah", "السبخة", "ar-raqqah" },
                    { "raqqa-al-Tabqa", "Al-Tabqa is an important Euphrates city near the Tabaqa dam.", "/assets/111.jfif", "Al-Tabqa", "الطبقة", "ar-raqqah" },
                    { "raqqa-tall-abyad", "Tall Abyad is a northern city of Raqqa province on the Turkish border.", "/assets/22.jfif", "Tall Abyad", "تل أبيض", "ar-raqqah" },
                    { "rif-dimashq-anbik", "A city in the Qalamoun area north of Damascus.", "/assets/111.jfif", "Al-Nabk", "النبك", "rif-dimashq" },
                    { "rif-dimashq-dariya", "Dariya is a prominent city southwest of Damascus with historical depth.", "/assets/33.jfif", "Dariya", "داريا", "rif-dimashq" },
                    { "rif-dimashq-douma", "A major city in the eastern Ghouta region near Damascus.", "/assets/111.jfif", "Douma", "دوما", "rif-dimashq" },
                    { "rif-dimashq-jaramana", "A large urban area adjacent to Damascus and known for its dense population.", "/assets/22.jfif", "Jaramana", "جرمانا", "rif-dimashq" },
                    { "rif-dimashq-qatana", "Qatana lies southwest of Damascus and is close to the Lebanese border.", "/assets/111.jfif", "Qatana", "قطنا", "rif-dimashq" },
                    { "rif-dimashq-sahnaya", "An important urban settlement in the Damascus countryside.", "/assets/22.jfif", "Sahnaya", "صحنايا", "rif-dimashq" },
                    { "rif-dimashq-yabrud", "A key city in the Qalamoun mountains, known for its mountainous setting.", "/assets/22.jfif", "Yabrud", "يبرود", "rif-dimashq" },
                    { "rif-dimashq-zabadani", "A mountainous city in the northwest of Damascus famed for its climate and nature.", "/assets/33.jfif", "Zabadani", "الزبداني", "rif-dimashq" },
                    { "tartus-al-qadmus", "Al-Qadmus is a historic mountainous town in the Tartus countryside.", "/assets/22.jfif", "Al-Qadmus", "القدموس", "tartus" },
                    { "tartus-baniyas", "Baniyas is a coastal city north of Tartus with important industrial facilities.", "/assets/111.jfif", "Baniyas", "بانياس", "tartus" },
                    { "tartus-dreikish", "Dreikish is a mountain town famous for its springs and landscape.", "/assets/33.jfif", "Dreikish", "الدريكيش", "tartus" },
                    { "tartus-safita", "Safita is a mountainous city noted for its fortress and heritage.", "/assets/22.jfif", "Safita", "صافيتا", "tartus" },
                    { "tartus-sheikh-badr", "A mountain town in the western countryside of Tartus.", "/assets/111.jfif", "Sheikh Badr", "الشيخ بدر", "tartus" }
                });
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "aleppo-afrin");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "aleppo-ain-al-arab");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "aleppo-al-bab");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "aleppo-as-safira");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "aleppo-azaz");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "aleppo-jarablus");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "aleppo-manbij");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "as-suwayda-al-qurya");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "as-suwayda-arman");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "as-suwayda-salkhad");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "as-suwayda-shahba");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "daraa-al-harak");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "daraa-alsnmin");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "daraa-busra-al-sham");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "daraa-inkhel");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "daraa-jassem");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "daraa-nawa");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "daraa-tafas");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "deir-ez-zor-al-asharah");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "deir-ez-zor-al-bukamal");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "deir-ez-zor-al-mayadin");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "deir-ez-zor-muhasan");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "hama-maharda");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "hama-misyaf");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "hama-salamiyah");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "hama-suran");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "hama-tybat-al-imam");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "hasakah-al-darbasiyah");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "hasakah-al-malikiyah");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "hasakah-al-qamishli");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "hasakah-al-shaddadi");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "hasakah-amuda");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "hasakah-ras-al-ain");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "homs-al-hawlah");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "homs-al-qusayr");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "homs-ar-rastan");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "homs-palmyra");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "homs-talkalakh");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "homs-tall-kalakh");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "idlib-ar-reeha");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "idlib-dana");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "idlib-jisr-al-shughur");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "idlib-maarat-al-numan");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "idlib-saraqib");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "idlib-sarmada");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "latakia-al-haffa");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "latakia-al-qardaha");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "latakia-jableh");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "latakia-salnfa");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "quneitra-al-hadhr");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "quneitra-jabata-al-khashab");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "quneitra-khan-arnabah");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "raqqa-ain-issa");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "raqqa-al-sabkhah");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "raqqa-al-Tabqa");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "raqqa-tall-abyad");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "rif-dimashq-anbik");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "rif-dimashq-dariya");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "rif-dimashq-douma");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "rif-dimashq-jaramana");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "rif-dimashq-qatana");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "rif-dimashq-sahnaya");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "rif-dimashq-yabrud");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "rif-dimashq-zabadani");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "tartus-al-qadmus");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "tartus-baniyas");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "tartus-dreikish");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "tartus-safita");

            migrationBuilder.DeleteData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "tartus-sheikh-badr");

            migrationBuilder.UpdateData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "roles-admin-guid-001",
                column: "ConcurrencyStamp",
                value: "a954a906-8f81-4182-9efe-2518fd4cae3b");

            migrationBuilder.UpdateData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "roles-influencer-guid-003",
                column: "ConcurrencyStamp",
                value: "a30c6575-f465-4ec8-84b4-f7898aaf1e74");

            migrationBuilder.UpdateData(
                table: "AspNetRoles",
                keyColumn: "Id",
                keyValue: "roles-user-guid-002",
                column: "ConcurrencyStamp",
                value: "b490e37d-a660-4f83-916b-19b91dd642b9");

            migrationBuilder.UpdateData(
                table: "AspNetUsers",
                keyColumn: "Id",
                keyValue: "user-admin-001",
                column: "PasswordHash",
                value: "AQAAAAIAAYagAAAAEIMG8sgoIlVdmlgjqh0YyoHMRsHyUAeKIQFgU9WIsqabJwxxFncHPLS/CMPrSwj9FA==");

            migrationBuilder.UpdateData(
                table: "AspNetUsers",
                keyColumn: "Id",
                keyValue: "user-influencer-003",
                column: "PasswordHash",
                value: "AQAAAAIAAYagAAAAEItMoDORmKaBx36/8CJotLdBbVO1nsTifcwFxYIgjpL76OFhgEdHXGlJUojybrtISw==");

            migrationBuilder.UpdateData(
                table: "AspNetUsers",
                keyColumn: "Id",
                keyValue: "user-standard-002",
                column: "PasswordHash",
                value: "AQAAAAIAAYagAAAAEEnQEsQCoGnLtp5aBGUw8Fb9+wpg2KidT9HtlwfTRQOOQi3qiQ7hOokv9rI6sXb/7Q==");

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "aleppo-city",
                column: "Description",
                value: "Historic city known for its bustling souks and citadel.");

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "damascus-city",
                column: "Description",
                value: "Syrian capital and one of the oldest cities in the world.");

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "daraa-city",
                column: "Description",
                value: "Southern city near the historical trade and Roman routes.");

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "deir-ez-zor-city",
                column: "Description",
                value: "Desert city shaped by the Euphrates and trade routes.");

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "hama-city",
                column: "Description",
                value: "City of the famous norias and riverfront heritage.");

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "hasakah-city",
                column: "Description",
                value: "Northeastern city with deep Mesopotamian and Assyrian heritage.");

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "homs-city",
                column: "Description",
                value: "A central Syrian city with an important strategic and cultural legacy.");

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "idlib-city",
                column: "Description",
                value: "Northwest city famous for its heritage and countryside.");

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "latakia-city",
                column: "Description",
                value: "Coastal city on the Mediterranean with a deep harbor history.");

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "quneitra-city",
                column: "Description",
                value: "Frontier city with striking views over the Golan landscape.");

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "raqqa-city",
                column: "Description",
                value: "Ancient city along the Euphrates with rich historic layers.");

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "suwayda-city",
                column: "Description",
                value: "Mountain city with a strong local identity and heritage.");

            migrationBuilder.UpdateData(
                table: "Cities",
                keyColumn: "Id",
                keyValue: "tartus-city",
                column: "Description",
                value: "Historic coastal city with strong maritime heritage.");
        }
    }
}
