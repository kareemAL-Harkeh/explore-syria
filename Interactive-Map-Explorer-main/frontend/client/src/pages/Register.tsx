// src/pages/Register.tsx
import { useState } from "react";
import { useLocation, Link } from "wouter";
import { motion } from "framer-motion";
import { MapPin, Lock, User, Home, FileText, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/hooks/use-toast";

export default function Register() {
  const [, setLocation] = useLocation();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [dateOfBirth, setDateOfBirth] = useState("");

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    // التحقق الأولي من الحقول الإلزامية قبل قذف الطلب للسيرفر
    if (!username || !password || !fullName) {
      toast({ title: "حقول مفقودة", description: "الرجاء ملء الحقول الأساسية: الاسم، اسم المستخدم، وكلمة المرور.", variant: "destructive" });
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          username, 
          password, 
          fullName, 
          address: address || "غير محدد", // حقل اختياري
          dateOfBirth: dateOfBirth ? new Date(dateOfBirth).toISOString() : null // تحويل التاريخ لصيغة ISO يفهمها الـ C#
        }),
      });

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        const errorMessage = data.errors ? Object.values(data.errors).flat().join(" ") : "فشلت عملية التسجيل.";
        toast({ title: "فشل إنشاء الحساب", description: errorMessage, variant: "destructive" });
        return;
      }

      toast({ title: "تهانينا!", description: "تم إنشاء حسابك بنجاح، يمكنك الآن تسجيل الدخول." });
      setLocation("/login"); // توجيه فوري لصفحة تسجيل الدخول الجديدة
    } catch (error) {
      toast({ title: "خطأ في النظام", description: "تعذر الاتصال بالسيرفر لإتمام التسجيل.", variant: "destructive" });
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
        {/* الشعار العلوي */}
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

        {/* كرت التسجيل المشنق */}
        <div className="rounded-2xl border bg-card p-8 shadow-xl backdrop-blur-sm relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 via-primary to-emerald-500" />
          
          <h2 className="text-2xl font-semibold tracking-tight mb-1">إنشاء حساب جديد</h2>
          <p className="text-sm text-muted-foreground mb-6">سجل حاسبك الشخصي مجاناً للبدء بحفظ معالمك المفضلة.</p>

          <form className="space-y-4" onSubmit={handleSubmit}>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground flex items-center gap-2">
                <FileText className="h-4 w-4 text-muted-foreground" /> الاسم الكامل
              </label>
              <Input 
                placeholder="كريم فراس الحارح"
                className="transition-all duration-200 focus-visible:ring-2"
                value={fullName} 
                onChange={(e) => setFullName(e.target.value)} 
                disabled={loading}
              />
            </div>
            
            <div className="space-y-1.5">
                <label className="text-sm font-medium text-foreground flex items-center gap-2">
                    <span className="text-muted-foreground">📅</span> تاريخ الميلاد
                </label>
                <Input 
                    type="date"
                    className="transition-all duration-200 focus-visible:ring-2"
                    value={dateOfBirth} 
                    onChange={(e) => setDateOfBirth(e.target.value)} 
                    disabled={loading}
                />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground flex items-center gap-2">
                <User className="h-4 w-4 text-muted-foreground" /> اسم المستخدم\ الايميل
              </label>
              <Input 
                placeholder="kareem_firas@example.com"
                className="transition-all duration-200 focus-visible:ring-2"
                value={username} 
                onChange={(e) => setUsername(e.target.value)} 
                disabled={loading}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground flex items-center gap-2">
                <Home className="h-4 w-4 text-muted-foreground" /> العنوان (اختياري)
              </label>
              <Input 
                placeholder="حلب، سوريا"
                className="transition-all duration-200 focus-visible:ring-2"
                value={address} 
                onChange={(e) => setAddress(e.target.value)} 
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

            <Button type="submit" className="w-full h-11 text-base font-medium shadow-md shadow-primary/10 mt-4" disabled={loading}>
              {loading ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="h-5 w-5 animate-spin" /> جاري إنشاء الحساب...
                </span>
              ) : "إنشاء الحساب وبدء الاستكشاف"}
            </Button>
          </form>

          {/* العودة لتسجيل الدخول */}
          <div className="mt-6 pt-5 border-t text-center text-sm text-muted-foreground">
            لديك حساب بالفعل؟{" "}
            <Link href="/login">
              <span className="font-semibold text-primary hover:underline cursor-pointer transition-all">تسجيل الدخول</span>
            </Link>
          </div>
        </div>
      </motion.main>
    </div>
  );
}