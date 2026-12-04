import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/apiClient";
import { useLanguage } from "@/lib/LanguageContext";
import type { PostReportDto } from "@/types/dtos";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, Flag } from "lucide-react";

export function AdminReportsPanel() {
  const { tr, language } = useLanguage();
  const [status, setStatus] = useState("Pending");
  const queryClient = useQueryClient();
  const { data: reports = [], isLoading, isError, refetch } = useQuery<PostReportDto[]>({
    queryKey: ["api", "admin", "reports", status],
    queryFn: async () => (await apiClient.get(`/admin/reports?status=${status}`)).data,
  });
  const reviewMutation = useMutation({
    mutationFn: ({ id, nextStatus }: { id: string; nextStatus: "Reviewed" | "Dismissed" }) => apiClient.patch(`/admin/reports/${id}`, { status: nextStatus }),
    onSuccess: () => void queryClient.invalidateQueries({ queryKey: ["api", "admin", "reports"] }),
  });

  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div><h2 className="text-xl font-bold">{tr("بلاغات المنشورات", "Post reports")}</h2><p className="text-sm text-muted-foreground">{tr("راجع البلاغات واتخذ الإجراء المناسب.", "Review the reports and take the appropriate action.")}</p></div>
        <select className="rounded-md border bg-background px-3 py-2 text-sm" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="Pending">{tr("قيد المراجعة", "Pending")}</option><option value="Reviewed">{tr("تمت المراجعة", "Reviewed")}</option><option value="Dismissed">{tr("مرفوضة", "Dismissed")}</option><option value="All">{tr("كل البلاغات", "All reports")}</option>
        </select>
      </div>
      {isLoading ? <Loader2 className="mx-auto my-16 h-8 w-8 animate-spin" /> : isError ? <div className="rounded-xl border p-6 text-center"><p className="mb-3 text-sm">{tr("تعذر تحميل البلاغات.", "Could not load the reports.")}</p><Button onClick={() => void refetch()}>{tr("إعادة المحاولة", "Try again")}</Button></div> : reports.length === 0 ? <div className="rounded-xl border border-dashed p-12 text-center text-muted-foreground">{tr("لا توجد بلاغات ضمن هذا التصنيف.", "There are no reports in this category.")}</div> : reports.map((report) => (
        <Card key={report.id}><CardContent className="space-y-3 p-5">
          <div className="flex flex-wrap items-center justify-between gap-2"><div className="flex items-center gap-2 font-bold"><Flag className="h-4 w-4 text-amber-600" />{report.postTitle}</div><span className="rounded-full bg-muted px-3 py-1 text-xs">{report.status}</span></div>
          <div className="grid gap-1 text-sm text-muted-foreground sm:grid-cols-2"><p>{tr("صاحب المنشور:", "Post author:")} {report.postAuthor}</p><p>{tr("مقدم البلاغ:", "Reported by:")} {report.reporterName}</p><p>{tr("السبب:", "Reason:")} {report.reason}</p><p>{tr("التاريخ:", "Date:")} {new Date(report.createdAt).toLocaleString(language === "ar" ? "ar-SY" : "en-GB")}</p></div>
          {report.details && <p className="rounded-lg bg-muted/50 p-3 text-sm">{report.details}</p>}
          {report.status === "Pending" && <div className="flex flex-wrap gap-2"><Button size="sm" onClick={() => reviewMutation.mutate({ id: report.id, nextStatus: "Reviewed" })} disabled={reviewMutation.isPending}>{tr("تمت المراجعة", "Mark reviewed")}</Button><Button size="sm" variant="outline" onClick={() => reviewMutation.mutate({ id: report.id, nextStatus: "Dismissed" })} disabled={reviewMutation.isPending}>{tr("رفض البلاغ", "Dismiss report")}</Button></div>}
        </CardContent></Card>
      ))}
    </section>
  );
}
