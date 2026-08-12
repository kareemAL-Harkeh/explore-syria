// src/pages/Login.tsx
import { useState } from "react";
import { useLocation, Link } from "wouter";
import { motion } from "framer-motion";
import { MapPin, Lock, User, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";

export default function Login() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!username || !password) {
      toast({ title: "تنبيه", description: "الرجاء ملء جميع الحقول المطلوبة.", variant: "destructive" });
      return;
    }
    
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password }),
      });

      if (!response.ok) {
        const text = await response.text();
        toast({ title: "فشل تسجيل الدخول", description: text || "اسم المستخدم أو كلمة المرور غير صحيحة.", variant: "destructive" });
        return;
      }

      const data = await response.json();
      login(data.token);
      toast({ title: "مرحباً بك مجدداً!", description: "تم تسجيل دخولك بنجاح لاستكشاف الخريطة." });
      setLocation("/");
    } catch (error) {
      toast({ title: "خطأ في الاتصال", description: "عذراً، تعذر الاتصال بالسيرفر حالياً.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-muted/50 to-background px-4 py-12">
      <motion.main 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-md"
      >
        {/* شعار التطبيق العلوي */}
        <div className="flex flex-col items-center mb-8 text-center">
          <motion.div 
            whileHover={{ scale: 1.1, rotate: 10 }}
            className="p-3 bg-primary text-primary-foreground rounded-2xl shadow-lg shadow-primary/20 mb-3"
          >
            <MapPin className="h-8 w-8" />
          </motion.div>
          <h1 className="text-3xl font-bold tracking-tight">Interactive Map</h1>
          <p className="text-sm text-muted-foreground mt-1">اكتشف روعة المعالم السورية خطوة بخطوة</p>
        </div>

        {/* كرت النموذج المتحرك */}
        <div className="rounded-2xl border bg-card p-8 shadow-xl backdrop-blur-sm relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary/50 via-primary to-primary/50" />
          
          <h2 className="text-2xl font-semibold tracking-tight mb-1">تسجيل الدخول</h2>
          <p className="text-sm text-muted-foreground mb-6">أدخل بياناتك للوصول إلى لوحة التحكم والميزات المتقدمة.</p>

          <form className="space-y-5" onSubmit={handleSubmit}>
            <div className="space-y-2">
              <label className="text-sm font-medium leading-none text-foreground flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" /> اسم المستخدم
              </label>
              <Input 
                placeholder="admin أو بريدك الإلكتروني"
                className="transition-all duration-200 focus-visible:ring-2"
                value={username} 
                onChange={(e) => setUsername(e.target.value)} 
                disabled={loading}
              />
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium leading-none text-foreground flex items-center gap-2">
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

            <Button type="submit" className="w-full h-11 text-base font-medium shadow-md shadow-primary/10 mt-2" disabled={loading}>
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="h-5 w-5 animate-spin" /> جاري تسجيل الدخول...
                </span>
              ) : "تسجيل الدخول"}
            </Button>
          </form>

          {/* التحويل لصفحة الإنشاء */}
          <div className="mt-8 pt-6 border-t text-center text-sm text-muted-foreground">
            ليس لديك حساب بعد؟{" "}
            <Link href="/Register">
              <span className="font-semibold text-primary hover:underline cursor-pointer transition-all">إنشاء حساب جديد</span>
            </Link>
          </div>
        </div>
      </motion.main>
    </div>
  );
}