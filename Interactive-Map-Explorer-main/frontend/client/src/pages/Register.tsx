// src/pages/Register.tsx
import { useState } from "react";
import { useLocation, Link } from "wouter";
import { motion } from "framer-motion";
import { MapPin, Lock, Mail, FileText, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/hooks/use-toast";
import { apiClient } from "@/lib/apiClient";

export default function Register() {
  const [, setLocation] = useLocation();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    if (!email || !password || !fullName) {
      toast({
        title: "حقول مفقودة",
        description: "الرجاء ملء جميع الحقول المطلوبة.",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      // المطابقة التامة مع RegisterCommand: email, password, fullName, userRole
      await apiClient.post("/auth/register", {
        email,
        password,
        fullName,
        userRole: "User", // القيمة الافتراضية للـ Role
      });

      toast({
        title: "تهانينا!",
        description: "تم إنشاء حسابك بنجاح، يمكنك الآن تسجيل الدخول.",
      });
      setLocation("/login");
    } catch (error: any) {
      let errorMessage = "فشلت عملية التسجيل.";
      
      if (error.response?.data?.errors) {
        const errors = error.response.data.errors;
        errorMessage = Array.isArray(errors) ? errors.join(" ") : String(errors);
      } else if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      }

      toast({
        title: "فشل إنشاء الحساب",
        description: errorMessage,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-muted/50 to-background px-4 py-12" dir="rtl">
      <motion.main
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-md"
      >
        <div className="flex flex-col items-center mb-6 text-center">
          <motion.div
            whileHover={{ scale: 1.1, rotate: -10 }}
            className="p-3 bg-primary text-primary-foreground rounded-2xl shadow-lg shadow-primary/20 mb-3"
          >
            <MapPin className="h-8 w-8" />
          </motion.div>
          <h1 className="text-3xl font-bold tracking-tight">الانضمام للمستكشفين</h1>
          <p className="text-sm text-muted-foreground mt-1">ابدأ رحلتك التفاعلية معنا اليوم</p>
        </div>

        <div className="rounded-2xl border bg-card p-8 shadow-xl backdrop-blur-sm relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 via-primary to-emerald-500" />

          <h2 className="text-2xl font-semibold tracking-tight mb-1">إنشاء حساب جديد</h2>
          <p className="text-sm text-muted-foreground mb-6">
            سجل حسابك الشخصي مجاناً للبدء بحفظ معالمك المفضلة.
          </p>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground flex items-center gap-2">
                <FileText className="h-4 w-4 text-muted-foreground" /> الاسم الكامل
              </label>
              <Input
                placeholder="كريم فراس الحارك"
                className="transition-all duration-200 focus-visible:ring-2"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                disabled={loading}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground flex items-center gap-2">
                <Mail className="h-4 w-4 text-muted-foreground" /> البريد الإلكتروني
              </label>
              <Input
                type="email"
                placeholder="kareem_firas@example.com"
                className="transition-all duration-200 focus-visible:ring-2"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground flex items-center gap-2">
                <Lock className="h-4 w-4 text-muted-foreground" /> كلمة المرور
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
              className="w-full h-11 text-base font-medium shadow-md shadow-primary/10 mt-4"
              disabled={loading}
            >
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="h-5 w-5 animate-spin" /> جاري إنشاء الحساب...
                </span>
              ) : (
                "إنشاء الحساب وبدء الاستكشاف"
              )}
            </Button>
          </form>

          <div className="mt-6 pt-5 border-t text-center text-sm text-muted-foreground">
            لديك حساب بالفعل؟{" "}
            <Link href="/login">
              <span className="font-semibold text-primary hover:underline cursor-pointer transition-all">
                تسجيل الدخول
              </span>
            </Link>
          </div>
        </div>
      </motion.main>
    </div>
  );
}