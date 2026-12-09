// The API returns some validation / status messages in Arabic. When the interface is in
// English we translate the known ones here so users never see a mixed-language UI.
export function currentLanguage(): "ar" | "en" {
  try {
    return localStorage.getItem("explore-syria-language") === "en" ? "en" : "ar";
  } catch {
    return "ar";
  }
}

const serverMessages: Record<string, string> = {
  "البريد الإلكتروني مطلوب.": "Email is required.",
  "كلمة المرور مطلوبة.": "Password is required.",
  "اسم المستخدم أو كلمة المرور غير صحيحة.": "The username or password is incorrect.",
  "تم قفل الحساب مؤقتاً بسبب محاولات تسجيل دخول فاشلة كثيرة. حاول لاحقاً.": "The account is temporarily locked after too many failed sign-in attempts. Try again later.",
  "صيغة البريد الإلكتروني غير صحيحة.": "The email format is invalid.",
  "البريد الإلكتروني طويل جداً.": "The email is too long.",
  "كلمة المرور يجب ألا تقل عن 8 أحرف.": "The password must be at least 8 characters.",
  "كلمة المرور طويلة جداً.": "The password is too long.",
  "الاسم الكامل مطلوب.": "Full name is required.",
  "الاسم الكامل يجب ألا يتجاوز 150 حرفاً.": "Full name must not exceed 150 characters.",
  "العنوان يجب ألا يتجاوز 250 حرفاً.": "Address must not exceed 250 characters.",
  "البريد الإلكتروني مستخدم مسبقاً.": "This email is already in use.",
  "نص التعليق مطلوب.": "Comment text is required.",
  "التعليق يجب ألا يتجاوز 1000 حرف.": "A comment must not exceed 1000 characters.",
  "المنشور غير موجود.": "The post was not found.",
  "التعليق غير موجود.": "The comment was not found.",
  "المنشور غير موجود بالفعل.": "The post no longer exists.",
  "ليس لديك صلاحية لحذف هذا المنشور.": "You do not have permission to delete this post.",
  "ليس لديك صلاحية لتعديل هذا المنشور.": "You do not have permission to edit this post.",
  "عنوان المنشور مطلوب.": "Post title is required.",
  "العنوان يجب ألا يتجاوز 200 حرف.": "The title must not exceed 200 characters.",
  "محتوى المنشور مطلوب.": "Post content is required.",
  "محتوى المنشور يجب ألا يتجاوز 10000 حرف.": "Post content must not exceed 10,000 characters.",
  "رابط الصورة غير صالح.": "The image link is invalid.",
  "رابط الصورة يجب ألا يتجاوز 500 حرف.": "The image link must not exceed 500 characters.",
  "يجب أن يكون رابط الصورة HTTPS أو مساراً محلياً آمناً.": "The image link must be HTTPS or a safe local path.",
  "التصنيف يجب ألا يتجاوز 50 حرفاً.": "The category must not exceed 50 characters.",
  "لا يمكنك تغيير دورك بنفسك.": "You cannot change your own role.",
  "لا يمكن إزالة آخر مسؤول في النظام.": "The last administrator cannot be removed.",
  "لا يمكن حذف آخر مسؤول في النظام.": "The last administrator cannot be deleted.",
  "تم نشر موضوعك بنجاح!": "Your post was published successfully!",
  "تم تحديث المنشور بنجاح.": "The post was updated successfully.",
  "تم حذف المنشور وتصفية تعليقاته بنجاح.": "The post and its comments were deleted.",
  "تم إضافة تعليقك بنجاح!": "Your comment was added successfully!",
  "تم تحديث حالة الإعجاب بنجاح.": "Like status updated.",
  "تم حذف التعليق بنجاح.": "The comment was deleted.",
  "تم إرسال البلاغ إلى فريق الإدارة للمراجعة.": "Your report was sent to the moderation team for review.",
  "البيانات المرسلة غير صالحة.": "The submitted data is invalid.",
  "تعذّر تنفيذ العملية بسبب تعارض، أعد المحاولة.": "The operation could not be completed because of a conflict. Please try again.",
  "حدث خطأ غير متوقع في الخادم.": "An unexpected server error occurred.",
};

// Messages of the newer features are written in English by the API; Arabic users get these translations.
const englishMessages: Record<string, string> = {
  "Choose an image first.": "اختر صورة أولاً.",
  "Image size must not exceed 5 MB.": "حجم الصورة يجب ألا يتجاوز 5 ميغابايت.",
  "Only valid JPEG, PNG, and WebP images are accepted.": "يُقبل فقط ملفات JPEG أو PNG أو WebP صالحة.",
  "Unsupported upload kind.": "نوع الرفع غير مدعوم.",
  "Unsupported target type.": "نوع العنصر غير مدعوم.",
  "The item was not found.": "العنصر غير موجود.",
  "Rating must be between 1 and 5.": "التقييم يجب أن يكون بين 1 و5.",
  "Review photos must be uploaded through the site.": "يجب رفع صور التقييم عبر الموقع.",
  "You have already reviewed this item. Reload the page and try again.": "لقد قيّمت هذا العنصر مسبقاً. أعد تحميل الصفحة وحاول مرة أخرى.",
  "Trip title is required.": "اسم الرحلة مطلوب.",
  "You can keep at most 50 trips.": "يمكنك الاحتفاظ بـ 50 رحلة كحد أقصى.",
  "One of the places no longer exists.": "أحد الأماكن لم يعد موجوداً.",
  "Every stop needs a place.": "يجب أن يكون لكل محطة مكان.",
  "The place was not found.": "المكان غير موجود.",
  "This place is already on that day.": "هذا المكان موجود مسبقاً في هذا اليوم.",
  "Unsupported search type.": "نوع البحث غير مدعوم.",
};

/** Translate a known server message to the interface language; otherwise return it unchanged. */
export function localizeServerMessage(message: string): string {
  if (!message) return message;
  if (currentLanguage() !== "en") {
    const exact = englishMessages[message.trim()];
    if (exact) return exact;
    // Messages that embed a number (limits) are matched by their fixed prefix.
    if (/^A trip can have at most \d+ stops\.$/.test(message.trim())) return message.replace(/^A trip can have at most (\d+) stops\.$/, "يمكن أن تحتوي الرحلة على $1 محطة كحد أقصى.");
    if (/^Days must be between 1 and \d+\.$/.test(message.trim())) return message.replace(/^Days must be between 1 and (\d+)\.$/, "الأيام يجب أن تكون بين 1 و$1.");
    if (/^A review can include at most \d+ photos\.$/.test(message.trim())) return message.replace(/^A review can include at most (\d+) photos\.$/, "يمكن أن يحتوي التقييم على $1 صور كحد أقصى.");
    return message;
  }
  const trimmed = message.trim();
  if (serverMessages[trimmed]) return serverMessages[trimmed];
  // Several messages can be joined with a space: translate each known one.
  let out = message;
  for (const [ar, en] of Object.entries(serverMessages)) {
    if (out.includes(ar)) out = out.replace(ar, en);
  }
  return out;
}
