import { Link } from "wouter";
import { AlertCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { useLanguage } from "@/lib/LanguageContext";
import { useSeo } from "@/hooks/useSeo";
import { SITE_NAME, buildTitle } from "@/lib/seo";

export default function NotFound() {
  const { tr } = useLanguage();
  useSeo({ title: buildTitle(tr("الصفحة غير موجودة", "Page not found"), SITE_NAME), path: "/404", noindex: true });
  return (
    <div className="min-h-[70vh] w-full flex items-center justify-center bg-[#F1E7D5] px-4">
      <Card className="w-full max-w-md">
        <CardContent className="pt-6">
          <div className="flex mb-4 gap-2 items-center">
            <AlertCircle className="h-8 w-8 text-[#A6432E]" />
            <h1 className="text-2xl font-bold text-[#2B1D14]">{tr("404 — الصفحة غير موجودة", "404 — Page not found")}</h1>
          </div>
          <p className="mt-4 text-sm text-[#2B1D14]/70">
            {tr("الصفحة التي تبحث عنها غير موجودة أو تم نقلها.", "The page you are looking for does not exist or has been moved.")}
          </p>
          <Link href="/" className="mt-6 inline-flex rounded-full bg-[#A6432E] px-5 py-2 text-sm font-semibold text-white hover:bg-[#873523]">
            {tr("العودة إلى الرئيسية", "Back to home")}
          </Link>
        </CardContent>
      </Card>
    </div>
  );
}
