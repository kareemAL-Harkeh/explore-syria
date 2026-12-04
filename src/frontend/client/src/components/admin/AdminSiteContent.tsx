import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/apiClient";
import { useLanguage } from "@/lib/LanguageContext";
import type { SiteContentDto } from "@/types/dtos";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2, Pencil, Plus, Trash2 } from "lucide-react";

type FormState = {
  contentType: "HeroStory" | "SeasonalRecommendation";
  title: string;
  description: string;
  tag: string;
  accent: string;
  imageUrl: string;
  season: "summer" | "winter" | "";
  regionId: string;
  sortOrder: number;
  isPublished: boolean;
};

const emptyForm: FormState = {
  contentType: "HeroStory", title: "", description: "", tag: "", accent: "#A6432E",
  imageUrl: "", season: "", regionId: "", sortOrder: 1, isPublished: true,
};

export function AdminSiteContent() {
  const { tr } = useLanguage();
  const queryClient = useQueryClient();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(emptyForm);
  const { data: items = [], isLoading, isError, refetch } = useQuery<SiteContentDto[]>({
    queryKey: ["api", "admin", "content"],
    queryFn: async () => (await apiClient.get("/admin/content")).data,
  });
  const saveMutation = useMutation({
    mutationFn: async () => {
      const payload = { ...form, season: form.contentType === "SeasonalRecommendation" ? form.season : null };
      if (editingId) await apiClient.put(`/admin/content/${editingId}`, payload);
      else await apiClient.post("/admin/content", payload);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["api", "admin", "content"] });
      void queryClient.invalidateQueries({ queryKey: ["api", "content"] });
      setEditingId(null); setForm(emptyForm);
    },
  });
  const deleteMutation = useMutation({
    mutationFn: (id: string) => apiClient.delete(`/admin/content/${id}`),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["api", "admin", "content"] });
      void queryClient.invalidateQueries({ queryKey: ["api", "content"] });
    },
  });

  const edit = (item: SiteContentDto) => {
    setEditingId(item.id);
    setForm({
      contentType: item.contentType, title: item.title, description: item.description,
      tag: item.tag || "", accent: item.accent || "#A6432E", imageUrl: item.imageUrl || "",
      season: item.season || "", regionId: item.regionId || "", sortOrder: item.sortOrder,
      isPublished: item.isPublished,
    });
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">{tr("محتوى الصفحة الرئيسية", "Home page content")}</h2>
          <Button variant="outline" size="sm" onClick={() => { setEditingId(null); setForm(emptyForm); }}><Plus className="me-1 h-4 w-4" /> {tr("عنصر جديد", "New item")}</Button>
        </div>
        {isLoading ? <Loader2 className="mx-auto my-16 h-8 w-8 animate-spin" /> : isError ? (
          <div className="rounded-xl border p-6 text-center"><p className="mb-3 text-sm text-muted-foreground">{tr("تعذر تحميل المحتوى.", "Could not load the content.")}</p><Button onClick={() => void refetch()}>{tr("إعادة المحاولة", "Try again")}</Button></div>
        ) : items.map((item) => (
          <Card key={item.id}>
            <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <strong>{item.title}</strong>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs">{item.contentType === "HeroStory" ? tr("قصة رئيسية", "Hero story") : item.season === "summer" ? tr("توصية صيفية", "Summer pick") : tr("توصية شتوية", "Winter pick")}</span>
                  <span className={`rounded-full px-2 py-0.5 text-xs ${item.isPublished ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>{item.isPublished ? tr("منشور", "Published") : tr("مسودة", "Draft")}</span>
                </div>
                <p className="line-clamp-2 text-sm text-muted-foreground">{item.description}</p>
              </div>
              <div className="flex shrink-0 gap-2">
                <Button size="icon" variant="outline" onClick={() => edit(item)} aria-label={tr("تعديل", "Edit")}><Pencil className="h-4 w-4" /></Button>
                <Button size="icon" variant="destructive" onClick={() => window.confirm(tr("حذف هذا العنصر؟", "Delete this item?")) && deleteMutation.mutate(item.id)} aria-label={tr("حذف", "Delete")}><Trash2 className="h-4 w-4" /></Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      <Card className="h-fit">
        <CardHeader><CardTitle>{editingId ? tr("تعديل المحتوى", "Edit content") : tr("إضافة محتوى", "Add content")}</CardTitle></CardHeader>
        <CardContent>
          <form className="space-y-3" onSubmit={(event) => { event.preventDefault(); saveMutation.mutate(); }}>
            <label className="block text-sm font-medium">{tr("نوع المحتوى", "Content type")}</label>
            <select className="w-full rounded-md border bg-background px-3 py-2 text-sm" value={form.contentType} onChange={(e) => setForm({ ...form, contentType: e.target.value as FormState["contentType"], season: e.target.value === "HeroStory" ? "" : "summer" })}>
              <option value="HeroStory">{tr("قصة الواجهة الرئيسية", "Home hero story")}</option>
              <option value="SeasonalRecommendation">{tr("توصية موسمية", "Seasonal pick")}</option>
            </select>
            {form.contentType === "SeasonalRecommendation" && <>
              <label className="block text-sm font-medium">{tr("الموسم", "Season")}</label>
              <select className="w-full rounded-md border bg-background px-3 py-2 text-sm" value={form.season} onChange={(e) => setForm({ ...form, season: e.target.value as FormState["season"] })}>
                <option value="summer">{tr("الصيف", "Summer")}</option><option value="winter">{tr("الشتاء", "Winter")}</option>
              </select>
            </>}
            <Input required placeholder={tr("العنوان / اسم الوجهة", "Title / destination name")} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <textarea required rows={4} placeholder={tr("الوصف", "Description")} className="w-full rounded-md border bg-background px-3 py-2 text-sm" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            {form.contentType === "SeasonalRecommendation" && <Input placeholder={tr("الوسم (ساحل، جبال...)", "Tag (coast, mountains...)")} value={form.tag} onChange={(e) => setForm({ ...form, tag: e.target.value })} />}
            {form.contentType === "HeroStory" && <Input placeholder={tr("لون التمييز مثل #A6432E", "Accent color e.g. #A6432E")} value={form.accent} onChange={(e) => setForm({ ...form, accent: e.target.value })} />}
            <Input placeholder={tr("رابط الصورة (اختياري)", "Image URL (optional)")} value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
            <Input placeholder={tr("معرّف المحافظة (اختياري)", "Governorate ID (optional)")} value={form.regionId} onChange={(e) => setForm({ ...form, regionId: e.target.value })} />
            <Input type="number" min={0} placeholder={tr("ترتيب العرض", "Display order")} value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })} />
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} /> {tr("نشر على الموقع", "Publish on the site")}</label>
            <div className="flex gap-2">
              <Button type="submit" disabled={saveMutation.isPending} className="flex-1">{saveMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : editingId ? tr("حفظ التعديلات", "Save changes") : tr("إضافة", "Add")}</Button>
              {editingId && <Button type="button" variant="outline" onClick={() => { setEditingId(null); setForm(emptyForm); }}>{tr("إلغاء", "Cancel")}</Button>}
            </div>
            {saveMutation.isError && <p role="alert" className="text-xs text-destructive">{tr("تعذر حفظ المحتوى. تحقق من البيانات وحاول مجدداً.", "Could not save the content. Check the data and try again.")}</p>}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
