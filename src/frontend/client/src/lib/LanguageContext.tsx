import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Language = "ar" | "en";

const translations: Record<string, { ar: string; en: string }> = {
  "Home": { ar: "الرئيسية", en: "Home" },
  "About us": { ar: "من نحن", en: "About us" },
  "Places": { ar: "الأماكن", en: "Places" },
  "Stories": { ar: "القصص", en: "Stories" },
  "Dashboard": { ar: "لوحة التحكم", en: "Dashboard" },
  "My profile": { ar: "ملفي الشخصي", en: "My profile" },
  "Log in": { ar: "تسجيل الدخول", en: "Log in" },
  "Log out": { ar: "تسجيل الخروج", en: "Log out" },
  "Explore Syria": { ar: "استكشف سوريا", en: "Explore Syria" },
  "Open menu": { ar: "فتح القائمة", en: "Open menu" },
  "Welcome to Syria": { ar: "أهلاً بكم في سوريا", en: "Welcome to Syria" },
  "Cradle of civilizations": { ar: "مهد الحضارات", en: "Cradle of civilizations" },
  "awaits you": { ar: "بانتظاركم", en: "awaits you" },
  "From the columns of Palmyra to the alleys of Old Damascus, journey through thousands of years of castles, covered markets, and UNESCO World Heritage sites.": { ar: "من أعمدة تدمر إلى أزقة دمشق القديمة، رحلة عبر آلاف السنين من القلاع والأسواق المسقوفة والمواقع المدرجة على لائحة اليونسكو للتراث العالمي.", en: "From the columns of Palmyra to the alleys of Old Damascus, journey through thousands of years of castles, covered markets, and UNESCO World Heritage sites." },
  "Click any region to discover its treasures": { ar: "اضغطوا على أي منطقة لاكتشاف كنوزها", en: "Select any region to discover its treasures" },
  "Featured destinations": { ar: "وجهات مميزة", en: "Featured destinations" },
  "Where to go in summer": { ar: "وين تروح بالصيف", en: "Where to go in summer" },
  "Coastal and mountain escapes, from the beach to the cool mountain air.": { ar: "وجهات ساحلية وجبلية تهرب من الحر، من الشاطئ لهواء الجبل البارد.", en: "Coastal and mountain escapes, from the beach to the cool mountain air." },
  "Where to go in winter": { ar: "وين تروح بالشتاء", en: "Where to go in winter" },
  "Snowy landscapes and cozy traditions for those who love Syria in the colder season.": { ar: "ثلوج وأجواء دافئة تقليدية، لمن يحب سحر سوريا بموسم البرد.", en: "Snowy landscapes and cozy traditions for those who love Syria in the colder season." },
  "Ready to discover Syria?": { ar: "جاهزون لاكتشاف سوريا؟", en: "Ready to discover Syria?" },
  "Start your journey through centuries of history, breathtaking landscapes, and warm Levantine hospitality.": { ar: "ابدأوا رحلتكم عبر قرون من التاريخ والمناظر الخلابة وكرم الضيافة الشامية.", en: "Begin your journey through centuries of history, breathtaking landscapes, and warm Levantine hospitality." },
  "Start exploring": { ar: "ابدأوا الرحلة", en: "Start exploring" },
  "A community platform bringing Syria's tourism treasures together — from Palmyra's columns to the alleys of Old Damascus, from northern castles to the coast. Every corner of this country has a story worth telling.": { ar: "منصة مجتمعية بنجمع فيها كنوز سوريا السياحية بمكان واحد — من أعمدة تدمر لأزقة دمشق القديمة، ومن قلاع الشمال لشواطئ الساحل. هدفنا نخلّي كل زاوية بهالبلد قصة تستاهل تُروى.", en: "A community platform bringing Syria's tourism treasures together — from Palmyra's columns to the alleys of Old Damascus, from northern castles to the coast. Every corner of this country has a story worth telling." },
  "Quick links": { ar: "روابط سريعة", en: "Quick links" },
  "Suggested destinations": { ar: "وجهات مقترحة", en: "Suggested destinations" },
  "Follow us for the latest stories and discoveries": { ar: "تابعونا لآخر القصص والوجهات المكتشفة حديثًا", en: "Follow us for the latest stories and discoveries" },
  "Discover Syria — All rights reserved": { ar: "اكتشف سوريا — جميع الحقوق محفوظة", en: "Discover Syria — All rights reserved" },
  "Discover Syria's beauty and rich heritage": { ar: "استكشفوا جمال سوريا وتراثها العريق", en: "Discover Syria's beauty and rich heritage" },
  "Damascus": { ar: "دمشق", en: "Damascus" },
  "Aleppo": { ar: "حلب", en: "Aleppo" },
  "Palmyra": { ar: "تدمر", en: "Palmyra" },
  "Latakia": { ar: "اللاذقية", en: "Latakia" },
  "Krak des Chevaliers": { ar: "قلعة الحصن", en: "Krak des Chevaliers" },

  "الأماكن السياحية": { ar: "الأماكن السياحية", en: "Places to Explore" },
  "اكتشف المعالم والوجهات التي تستحق الزيارة في سوريا.": { ar: "اكتشف المعالم والوجهات التي تستحق الزيارة في سوريا.", en: "Discover landmarks and destinations worth visiting across Syria." },
  "ابحث باسم المكان أو الوصف...": { ar: "ابحث باسم المكان أو الوصف...", en: "Search by place name or description..." },
  "كل المحافظات": { ar: "كل المحافظات", en: "All governorates" },
  "كل المدن": { ar: "كل المدن", en: "All cities" },
  "كل التصنيفات": { ar: "كل التصنيفات", en: "All categories" },
  "البطاقات": { ar: "البطاقات", en: "Cards" },
  "الخريطة": { ar: "الخريطة", en: "Map" },
  "جاري تحميل الأماكن السياحية...": { ar: "جاري تحميل الأماكن السياحية...", en: "Loading places..." },
  "تعذر تحميل الأماكن": { ar: "تعذر تحميل الأماكن", en: "Could not load places" },
  "تحقق من اتصالك بالخادم وحاول مجدداً.": { ar: "تحقق من اتصالك بالخادم وحاول مجدداً.", en: "Check your connection to the server and try again." },
  "إعادة المحاولة": { ar: "إعادة المحاولة", en: "Try again" },
  "لا توجد نتائج مطابقة. جرّب تغيير كلمات البحث أو الفلاتر.": { ar: "لا توجد نتائج مطابقة. جرّب تغيير كلمات البحث أو الفلاتر.", en: "No matching results. Try changing your search or filters." },
  "الاسم: أ إلى ي": { ar: "الاسم: أ إلى ي", en: "Name: A to Z" },
  "الاسم: ي إلى أ": { ar: "الاسم: ي إلى أ", en: "Name: Z to A" },
  "التصنيف: تصاعدي": { ar: "التصنيف: تصاعدي", en: "Category: ascending" },
  "التصنيف: تنازلي": { ar: "التصنيف: تنازلي", en: "Category: descending" },
  "اكتشف المكان": { ar: "اكتشف المكان", en: "Explore place" },
  "الصفحة السابقة": { ar: "الصفحة السابقة", en: "Previous page" },
  "الصفحة التالية": { ar: "الصفحة التالية", en: "Next page" },
  "تسجيل الدخول": { ar: "تسجيل الدخول", en: "Log in" },
  "مرحباً بك مجدداً!": { ar: "مرحباً بك مجدداً!", en: "Welcome back!" },
  "تم تسجيل دخولك بنجاح لاستكشاف الخريطة.": { ar: "تم تسجيل دخولك بنجاح لاستكشاف الخريطة.", en: "You are now signed in and ready to explore." },
  "فشل تسجيل الدخول": { ar: "فشل تسجيل الدخول", en: "Sign-in failed" },
  "اسم المستخدم أو كلمة المرور غير صحيحة.": { ar: "اسم المستخدم أو كلمة المرور غير صحيحة.", en: "The username or password is incorrect." },
  "اكتشف روعة المعالم السورية خطوة بخطوة": { ar: "اكتشف روعة المعالم السورية خطوة بخطوة", en: "Discover Syria's remarkable landmarks, one step at a time" },
  "أدخل بياناتك للوصول إلى لوحة التحكم والميزات المتقدمة.": { ar: "أدخل بياناتك للوصول إلى لوحة التحكم والميزات المتقدمة.", en: "Enter your credentials to access your account and its features." },
  "البريد الإلكتروني": { ar: "البريد الإلكتروني", en: "Email address" },
  "كلمة المرور": { ar: "كلمة المرور", en: "Password" },
  "جاري تسجيل الدخول...": { ar: "جاري تسجيل الدخول...", en: "Signing in..." },
  "ليس لديك حساب بعد؟": { ar: "ليس لديك حساب بعد؟", en: "Don't have an account yet?" },
  "الانضمام للمستكشفين": { ar: "الانضمام للمستكشفين", en: "Join the explorers" },
  "ابدأ رحلتك التفاعلية معنا اليوم": { ar: "ابدأ رحلتك التفاعلية معنا اليوم", en: "Start your interactive journey with us today" },
  "إنشاء حساب جديد": { ar: "إنشاء حساب جديد", en: "Create an account" },
  "سجل حسابك الشخصي مجاناً للبدء بحفظ معالمك المفضلة.": { ar: "سجل حسابك الشخصي مجاناً للبدء بحفظ معالمك المفضلة.", en: "Create your free account and start saving your favorite landmarks." },
  "الاسم الكامل": { ar: "الاسم الكامل", en: "Full name" },
  "جاري إنشاء الحساب...": { ar: "جاري إنشاء الحساب...", en: "Creating account..." },
  "لديك حساب بالفعل؟": { ar: "لديك حساب بالفعل؟", en: "Already have an account?" },

  "تاريخي": { ar: "تاريخي", en: "Historical" },
  "أثري": { ar: "أثري", en: "Archaeological" },
  "طبيعة": { ar: "طبيعة", en: "Nature" },
  "ثقافي": { ar: "ثقافي", en: "Cultural" },
  "ديني": { ar: "ديني", en: "Religious" },
  "متحف": { ar: "متحف", en: "Museum" },
  "تنبيه": { ar: "تنبيه", en: "Notice" },
  "الرجاء ملء جميع الحقول المطلوبة.": { ar: "الرجاء ملء جميع الحقول المطلوبة.", en: "Please complete all required fields." },
  "حقول مفقودة": { ar: "حقول مفقودة", en: "Missing fields" },
  "تهانينا!": { ar: "تهانينا!", en: "Congratulations!" },
  "تم إنشاء حسابك بنجاح، يمكنك الآن تسجيل الدخول.": { ar: "تم إنشاء حسابك بنجاح، يمكنك الآن تسجيل الدخول.", en: "Your account was created successfully. You can now sign in." },
  "فشل إنشاء الحساب": { ar: "فشل إنشاء الحساب", en: "Account creation failed" },
  "فشلت عملية التسجيل.": { ar: "فشلت عملية التسجيل.", en: "Registration failed." },
  "البحث عن مكان سياحي": { ar: "البحث عن مكان سياحي", en: "Search tourist places" },
  "تصنيف": { ar: "تصنيف", en: "Category" },
  "كل المستخدمين": { ar: "كل المستخدمين", en: "All users" },
  "كل الفئات": { ar: "كل الفئات", en: "All categories" },

  "Our Story": { ar: "قصتنا", en: "Our Story" },
  "About Discover Syria": { ar: "عن اكتشف سوريا", en: "About Discover Syria" },
  "Discover Syria is a community-powered guide to the country's heritage, destinations, and living culture. We help travelers find meaningful places and learn the stories behind them.": { ar: "اكتشف سوريا دليل مجتمعي للتعرّف إلى تراث البلاد ووجهاتها وثقافتها الحيّة. نساعد الزوار على العثور على أماكن تستحق الزيارة واكتشاف الحكايات التي تقف خلفها.", en: "Discover Syria is a community-powered guide to the country's heritage, destinations, and living culture. We help travelers find meaningful places and learn the stories behind them." },
  "Our Mission": { ar: "رسالتنا", en: "Our Mission" },
  "Make it easier to explore Syria through clear destination information, useful travel resources, and stories shared by people who know these places best.": { ar: "تسهيل استكشاف سوريا عبر معلومات واضحة عن الوجهات وموارد سفر مفيدة وحكايات يشاركها أشخاص يعرفون هذه الأماكن جيداً.", en: "Make it easier to explore Syria through clear destination information, useful travel resources, and stories shared by people who know these places best." },
  "Our Vision": { ar: "رؤيتنا", en: "Our Vision" },
  "Become a trusted starting point for discovering Syria, connecting its historic landmarks, natural landscapes, local businesses, and communities.": { ar: "أن نكون نقطة انطلاق موثوقة لاكتشاف سوريا، تربط معالمها التاريخية وطبيعتها وأعمالها المحلية ومجتمعاتها.", en: "Become a trusted starting point for discovering Syria, connecting its historic landmarks, natural landscapes, local businesses, and communities." },
  "Global Heritage": { ar: "تراث عالمي", en: "Global Heritage" },
  "Present Syria's layered history and cultural landmarks with respect for their local context.": { ar: "نقدّم تاريخ سوريا المتنوع ومعالمها الثقافية مع احترام سياقها المحلي.", en: "Present Syria's layered history and cultural landmarks with respect for their local context." },
  "Community Driven": { ar: "بروح المجتمع", en: "Community Driven" },
  "Give local voices and travelers a place to share experiences, recommendations, and stories.": { ar: "نمنح أهل المكان والزوار مساحة لمشاركة التجارب والتوصيات والقصص.", en: "Give local voices and travelers a place to share experiences, recommendations, and stories." },
  "Authentic Information": { ar: "معلومات موثوقة", en: "Authentic Information" },
  "Organize practical destination details so visitors can make informed travel decisions.": { ar: "ننظم تفاصيل الوجهات العملية ليتمكن الزوار من اتخاذ قرارات سفر مدروسة.", en: "Organize practical destination details so visitors can make informed travel decisions." },

  "Interactive Map": { ar: "الخريطة التفاعلية", en: "Interactive Map" },
  "أنشئ حساباً جديداً": { ar: "أنشئ حساباً جديداً", en: "Create an account" },
  "كريم فراس الحارك": { ar: "كريم فراس الحارك", en: "Your full name" },
  "كريم_firas@example.com": { ar: "كريم_firas@example.com", en: "name@example.com" },

  "Our Core Values": { ar: "قيمنا الأساسية", en: "Our Core Values" },
  "The principles that guide our journey": { ar: "المبادئ التي ترشد رحلتنا", en: "The principles that guide our journey" },
  "Join Us in Revealing History": { ar: "انضم إلينا لاكتشاف التاريخ", en: "Join Us in Revealing History" },
  "Explore Syria with us and help share the stories, places, and traditions that make the country unique.": { ar: "استكشف سوريا معنا وساعدنا في مشاركة القصص والأماكن والتقاليد التي تمنح البلاد تفرّدها.", en: "Explore Syria with us and help share the stories, places, and traditions that make the country unique." },
  "Get In Touch": { ar: "تواصل معنا", en: "Get In Touch" },

  "متع ناظريك": { ar: "متع ناظريك", en: "A Feast for the Eyes" },
  "مأخوذ بعدسة الزوار": { ar: "مأخوذ بعدسة الزوار", en: "Captured through visitors' lenses" },
  "نشر قصة": { ar: "نشر قصة", en: "Share a story" },
  "تصفية القصص": { ar: "تصفية القصص", en: "Filter stories" },
  "المحافظة": { ar: "المحافظة", en: "Governorate" },
  "الناشر": { ar: "الناشر", en: "Author" },
  "الفئة": { ar: "الفئة", en: "Category" },
  "إعادة تعيين الفلاتر": { ar: "إعادة تعيين الفلاتر", en: "Reset filters" },
  "تعذر تحميل القصص والمنشورات": { ar: "تعذر تحميل القصص والمنشورات", en: "Could not load stories and posts" },
  "تحقق من اتصالك بالخادم ثم حاول مجدداً.": { ar: "تحقق من اتصالك بالخادم ثم حاول مجدداً.", en: "Check your connection to the server and try again." },
  "لا توجد قصص مطابقة للفلاتر المختارة.": { ar: "لا توجد قصص مطابقة للفلاتر المختارة.", en: "No stories match the selected filters." },
  "أضف تعليقك...": { ar: "أضف تعليقك...", en: "Add your comment..." },
  "تعديل المنشور": { ar: "تعديل المنشور", en: "Edit post" },
  "مشاركة مغامرة": { ar: "مشاركة مغامرة", en: "Share an adventure" },
  "عنوان جذاب للمنشور...": { ar: "عنوان جذاب للمنشور...", en: "A catchy post title..." },
  "أو ضع رابط صورة مباشر (اختياري)": { ar: "أو ضع رابط صورة مباشر (اختياري)", en: "Or add a direct image URL (optional)" },
  "اختر المحافظة (اختياري)": { ar: "اختر المحافظة (اختياري)", en: "Choose a governorate (optional)" },
  "اختر الفئة (اختياري)": { ar: "اختر الفئة (اختياري)", en: "Choose a category (optional)" },
  "حفظ التعديلات": { ar: "حفظ التعديلات", en: "Save changes" },
  "نشر الآن": { ar: "نشر الآن", en: "Publish now" },
  "تم قبول بيانات الدخول لكن تعذر إنشاء جلسة آمنة. تحقق من إعدادات Cookies ثم حاول مجدداً.": { ar: "تم قبول بيانات الدخول لكن تعذر إنشاء جلسة آمنة. تحقق من إعدادات Cookies ثم حاول مجدداً.", en: "Your credentials were accepted but a secure session could not be created. Check your cookie settings and try again." },
  "إنشاء الحساب وبدء الاستكشاف": { ar: "إنشاء الحساب وبدء الاستكشاف", en: "Create account and start exploring" },
  "دمشق، حيث يبدأ التاريخ": { ar: "دمشق، حيث يبدأ التاريخ", en: "Damascus, where history begins" },
  "أقدم عاصمة مأهولة في العالم، بأزقتها الحجرية وجامعها الأموي الذي يتوسط نبض المدينة القديمة منذ آلاف السنين.": { ar: "أقدم عاصمة مأهولة في العالم، بأزقتها الحجرية وجامعها الأموي الذي يتوسط نبض المدينة القديمة منذ آلاف السنين.", en: "The oldest continuously inhabited capital in the world, with its stone alleys and the Umayyad Mosque at the heart of the old city for thousands of years." },
  "تدمر، عروس الصحراء": { ar: "تدمر، عروس الصحراء", en: "Palmyra, bride of the desert" },
  "أعمدة رومانية شامخة وسط الصحراء، شاهدة على واحدة من أعظم الحضارات التي عرفها الشرق القديم على طريق الحرير.": { ar: "أعمدة رومانية شامخة وسط الصحراء، شاهدة على واحدة من أعظم الحضارات التي عرفها الشرق القديم على طريق الحرير.", en: "Towering Roman columns in the desert, bearing witness to one of the greatest civilizations of the ancient East on the Silk Road." },
  "الساحل السوري، حيث يلتقي الجبل بالبحر": { ar: "الساحل السوري، حيث يلتقي الجبل بالبحر", en: "The Syrian coast, where mountains meet the sea" },
  "من قلعة صلاح الدين المطلة على الغابات إلى شواطئ اللاذقية وطرطوس، طبيعة خضراء تلامس زرقة المتوسط.": { ar: "من قلعة صلاح الدين المطلة على الغابات إلى شواطئ اللاذقية وطرطوس، طبيعة خضراء تلامس زرقة المتوسط.", en: "From Saladin's Castle overlooking the forests to the beaches of Latakia and Tartus, green nature touching the blue of the Mediterranean." },
  "اللاذقية": { ar: "اللاذقية", en: "Latakia" },
  "شواطئ رملية وأجواء ساحلية منعشة تهرب من حر الصيف.": { ar: "شواطئ رملية وأجواء ساحلية منعشة تهرب من حر الصيف.", en: "Sandy beaches and a refreshing coastal atmosphere to escape the summer heat." },
  "صلنفة": { ar: "صلنفة", en: "Slunfeh" },
  "مصيف جبلي بين الغابات الكثيفة، مناخ معتدل طوال الصيف.": { ar: "مصيف جبلي بين الغابات الكثيفة، مناخ معتدل طوال الصيف.", en: "A mountain resort among dense forests with a mild climate all summer." },
  "كسب": { ar: "كسب", en: "Kessab" },
  "قرية حدودية جبلية بمناظر خضراء وهواء بارد نسبيًا.": { ar: "قرية حدودية جبلية بمناظر خضراء وهواء بارد نسبيًا.", en: "A mountain border village with green scenery and relatively cool air." },
  "أرواد": { ar: "أرواد", en: "Arwad" },
  "الجزيرة السورية الوحيدة المأهولة، نزهة بحرية قصيرة من طرطوس.": { ar: "الجزيرة السورية الوحيدة المأهولة، نزهة بحرية قصيرة من طرطوس.", en: "Syria's only inhabited island, a short boat trip from Tartus." },
  "بلودان والزبداني": { ar: "بلودان والزبداني", en: "Bloudan and Zabadani" },
  "تساقط ثلوج ومصايف شتوية قريبة من دمشق، أجواء بيت الجبل.": { ar: "تساقط ثلوج ومصايف شتوية قريبة من دمشق، أجواء بيت الجبل.", en: "Snowfall and winter resorts close to Damascus, with a cozy mountain-house feel." },
  "قلعة الحصن": { ar: "قلعة الحصن", en: "Krak des Chevaliers" },
  "إطلالة ضبابية شتوية على أشهر قلعة صليبية بالعالم.": { ar: "إطلالة ضبابية شتوية على أشهر قلعة صليبية بالعالم.", en: "A misty winter view of the most famous Crusader castle in the world." },
  "حمّامات دمشق التاريخية": { ar: "حمّامات دمشق التاريخية", en: "Historic Damascus bathhouses" },
  "تجربة دفء تقليدية بين الحجر القديم، مثالية بأيام البرد.": { ar: "تجربة دفء تقليدية بين الحجر القديم، مثالية بأيام البرد.", en: "A traditional warm experience among old stone, ideal for cold days." },
  "معلولا": { ar: "معلولا", en: "Maalula" },
  "قرية تتحدث الآرامية، أجواء هادئة بين الصخور المتساقطة عليها الثلج أحيانًا.": { ar: "قرية تتحدث الآرامية، أجواء هادئة بين الصخور المتساقطة عليها الثلج أحيانًا.", en: "An Aramaic-speaking village with a quiet atmosphere among rocks that are sometimes dusted with snow." },
  "ساحل": { ar: "ساحل", en: "Coast" },
  "جبال": { ar: "جبال", en: "Mountains" },
  "جزيرة": { ar: "جزيرة", en: "Island" },
  "ثلوج": { ar: "ثلوج", en: "Snow" },
  "تراث": { ar: "تراث", en: "Heritage" },
  "قرية": { ar: "قرية", en: "Village" },
  "تاريخية": { ar: "تاريخية", en: "Historical" },
  "أثرية": { ar: "أثرية", en: "Archaeological" },
  "طبيعية": { ar: "طبيعية", en: "Nature" },
  "دينية": { ar: "دينية", en: "Religious" },
  "قلاع": { ar: "قلاع", en: "Castles" },
  "تراثية": { ar: "تراثية", en: "Heritage" },
};

interface LanguageContextValue {
  language: Language;
  direction: "rtl" | "ltr";
  setLanguage: (language: Language) => void;
  toggleLanguage: () => void;
  t: (text: string) => string;
  /** Inline bilingual helper: tr("عربي", "English") */
  tr: (ar: string, en: string) => string;
}

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => {
    try {
      return localStorage.getItem("explore-syria-language") === "en" ? "en" : "ar";
    } catch {
      return "ar";
    }
  });

  const setLanguage = (next: Language) => {
    setLanguageState(next);
    try { localStorage.setItem("explore-syria-language", next); } catch { /* storage may be unavailable */ }
  };

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = language === "ar" ? "rtl" : "ltr";
    document.documentElement.dataset.language = language;
    document.title =
      language === "ar"
        ? "استكشف سوريا - اكتشف العجائب القديمة والتراث الثقافي"
        : "Explore Syria - Ancient Wonders & Cultural Heritage";
  }, [language]);

  const value = useMemo<LanguageContextValue>(() => ({
    language,
    direction: language === "ar" ? "rtl" : "ltr",
    setLanguage,
    toggleLanguage: () => setLanguage(language === "ar" ? "en" : "ar"),
    t: (text: string) => translations[text]?.[language] ?? text,
    tr: (ar: string, en: string) => (language === "ar" ? ar : en),
  }), [language]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used inside LanguageProvider");
  return context;
}
