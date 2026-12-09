// src/pages/Login.tsx
import { useState } from "react";
import { useLocation, Link } from "wouter";
import { motion } from "framer-motion";
import { MapPin, Lock, Mail, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { apiClient, type AppApiError } from "@/lib/apiClient";
import { useLanguage } from "@/lib/LanguageContext";
import { useSeo } from "@/hooks/useSeo";
import { SITE_NAME, buildTitle } from "@/lib/seo";

export default function Login() {
  const { t, direction } = useLanguage();
  useSeo({ title: buildTitle(t("تسجيل الدخول"), SITE_NAME), path: "/login", noindex: true });
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!email || !password) {
      toast({
        title: t("تنبيه"),
        description: t("الرجاء ملء جميع الحقول المطلوبة."),
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      // إرسال email و password ليتوافق تماماً مع LoginCommand في الباك إند
      await apiClient.post("/auth/login", {
        email,
        password,
      });

      const authenticatedUser = await login();
      if (!authenticatedUser) throw new Error(t("تم قبول بيانات الدخول لكن تعذر إنشاء جلسة آمنة. تحقق من إعدادات Cookies ثم حاول مجدداً."));
      toast({
        title: t("مرحباً بك مجدداً!"),
        description: t("تم تسجيل دخولك بنجاح لاستكشاف الخريطة."),
      });
      setLocation("/");
    } catch (error) {
      // apiClient rejects with AppApiError ({ status, title, detail, errors }).
      const apiError = error as AppApiError;
      toast({
        title: t("فشل تسجيل الدخول"),
        description: apiError?.detail || (error instanceof Error ? error.message : t("اسم المستخدم أو كلمة المرور غير صحيحة.")),
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div dir={direction} className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-muted/50 to-background px-4 py-12">
      <motion.main
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-md"
      >
        <div className="flex flex-col items-center mb-8 text-center">
          <motion.div
            whileHover={{ scale: 1.1, rotate: 10 }}
            className="p-3 bg-primary text-primary-foreground rounded-2xl shadow-lg shadow-primary/20 mb-3"
          >
            <MapPin className="h-8 w-8" />
          </motion.div>
          <h1 className="text-3xl font-bold tracking-tight">{t("Interactive Map")}</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {t("اكتشف روعة المعالم السورية خطوة بخطوة")}
          </p>
        </div>

        <div className="rounded-2xl border bg-card p-8 shadow-xl backdrop-blur-sm relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary/50 via-primary to-primary/50" />

          <h2 className="text-2xl font-semibold tracking-tight mb-1">
            {t("تسجيل الدخول")}
          </h2>
          <p className="text-sm text-muted-foreground mb-6">
            {t("أدخل بياناتك للوصول إلى لوحة التحكم والميزات المتقدمة.")}
          </p>

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none text-foreground flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" /> {t("البريد الإلكتروني")}
              </label>
              <Input
                type="email"
                placeholder="name@example.com"
                className="transition-all duration-200 focus-visible:ring-2"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium leading-none text-foreground flex items-center gap-2">
                <Lock className="h-4 w-4 text-muted-foreground" /> {t("كلمة المرور")}
              </label>
              <Input
                type="password"
                placeholder="••••••••"
                className="transition-all duration-200 focus-visible:ring-2"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
              />
            </div>

            <Button
              type="submit"
              className="w-full h-11 text-base font-medium shadow-md shadow-primary/10 mt-2"
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="h-5 w-5 animate-spin" /> {t("جاري تسجيل الدخول...")}
                </span>
              ) : (
                t("تسجيل الدخول")
              )}
            </Button>
          </form>

          <div className="mt-8 pt-6 border-t text-center text-sm text-muted-foreground">
            {t("ليس لديك حساب بعد؟")}{" "}
            <Link href="/register">
              <span className="font-semibold text-primary hover:underline cursor-pointer transition-all">
                {t("إنشاء حساب جديد")}
              </span>
            </Link>
          </div>
        </div>
      </motion.main>
    </div>
  );
}