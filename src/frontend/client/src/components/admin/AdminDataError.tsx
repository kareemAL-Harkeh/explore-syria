import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/LanguageContext";

interface AdminDataErrorProps {
  onRetry: () => void;
}

export function AdminDataError({ onRetry }: AdminDataErrorProps) {
  const { tr } = useLanguage();
  return (
    <div role="alert" className="mb-6 flex flex-col gap-3 rounded-xl border border-destructive/25 bg-destructive/5 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-start gap-3">
        <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
        <div>
          <p className="font-semibold text-destructive">{tr("تعذر تحميل جزء من بيانات لوحة الإدارة", "Part of the admin data could not be loaded")}</p>
          <p className="mt-1 text-sm text-muted-foreground">{tr("قد تكون بعض القوائم غير مكتملة. أعد المحاولة قبل إجراء تعديلات تعتمد على البيانات الناقصة.", "Some lists may be incomplete. Try again before making changes that depend on missing data.")}</p>
        </div>
      </div>
      <Button variant="outline" onClick={onRetry} className="shrink-0">
        <RefreshCw className="me-2 h-4 w-4" /> {tr("إعادة تحميل البيانات", "Reload data")}
      </Button>
    </div>
  );
}
