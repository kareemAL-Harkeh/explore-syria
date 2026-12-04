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

/** Translate a known server message when the UI is in English; otherwise return it unchanged. */
export function localizeServerMessage(message: string): string {
  if (currentLanguage() !== "en" || !message) return message;
  const trimmed = message.trim();
  if (serverMessages[trimmed]) return serverMessages[trimmed];
  // Several messages can be joined with a space: translate each known one.
  let out = message;
  for (const [ar, en] of Object.entries(serverMessages)) {
    if (out.includes(ar)) out = out.replace(ar, en);
  }
  return out;
}
