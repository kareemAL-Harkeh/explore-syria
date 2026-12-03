import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiClient } from "@/lib/apiClient";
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
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]" dir="rtl">
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">محتوى الصفحة الرئيسية</h2>
          <Button variant="outline" size="sm" onClick={() => { setEditingId(null); setForm(emptyForm); }}><Plus className="ml-1 h-4 w-4" /> عنصر جديد</Button>
        </div>
        {isLoading ? <Loader2 className="mx-auto my-16 h-8 w-8 animate-spin" /> : isError ? (
          <div className="rounded-xl border p-6 text-center"><p className="mb-3 text-sm text-muted-foreground">تعذر تحميل المحتوى.</p><Button onClick={() => void refetch()}>إعادة المحاولة</Button></div>
        ) : items.map((item) => (
          <Card key={item.id}>
            <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <strong>{item.title}</strong>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs">{item.contentType === "HeroStory" ? "قصة رئيسية" : `توصية ${item.season === "summer" ? "صيفية" : "شتوية"}`}</span>
                  <span className={`rounded-full px-2 py-0.5 text-xs ${item.isPublished ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>{item.isPublished ? "منشور" : "مسودة"}</span>
                </div>
                <p className="line-clamp-2 text-sm text-muted-foreground">{item.description}</p>
              </div>
              <div className="flex shrink-0 gap-2">
                <Button size="icon" variant="outline" onClick={() => edit(item)} aria-label="تعديل"><Pencil className="h-4 w-4" /></Button>
                <Button size="icon" variant="destructive" onClick={() => window.confirm("حذف هذا العنصر؟") && deleteMutation.mutate(item.id)} aria-label="حذف"><Trash2 className="h-4 w-4" /></Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      <Card className="h-fit">
        <CardHeader><CardTitle>{editingId ? "تعديل المحتوى" : "إضافة محتوى"}</CardTitle></CardHeader>
        <CardContent>
          <form className="space-y-3" onSubmit={(event) => { event.preventDefault(); saveMutation.mutate(); }}>
            <label className="block text-sm font-medium">نوع المحتوى</label>
            <select className="w-full rounded-md border bg-background px-3 py-2 text-sm" value={form.contentType} onChange={(e) => setForm({ ...form, contentType: e.target.value as FormState["contentType"], season: e.target.value === "HeroStory" ? "" : "summer" })}>
              <option value="HeroStory">قصة الواجهة الرئيسية</option>
              <option value="SeasonalRecommendation">توصية موسمية</option>
            </select>
            {form.contentType === "SeasonalRecommendation" && <>
              <label className="block text-sm font-medium">الموسم</label>
              <select className="w-full rounded-md border bg-background px-3 py-2 text-sm" value={form.season} onChange={(e) => setForm({ ...form, season: e.target.value as FormState["season"] })}>
                <option value="summer">الصيف</option><option value="winter">الشتاء</option>
              </select>
            </>}
            <Input required placeholder="العنوان / اسم الوجهة" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <textarea required rows={4} placeholder="الوصف" className="w-full rounded-md border bg-background px-3 py-2 text-sm" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
            {form.contentType === "SeasonalRecommendation" && <Input placeholder="الوسم (ساحل، جبال...)" value={form.tag} onChange={(e) => setForm({ ...form, tag: e.target.value })} />}
            {form.contentType === "HeroStory" && <Input placeholder="لون التمييز مثل #A6432E" value={form.accent} onChange={(e) => setForm({ ...form, accent: e.target.value })} />}
            <Input placeholder="رابط الصورة (اختياري)" value={form.imageUrl} onChange={(e) => setForm({ ...form, imageUrl: e.target.value })} />
            <Input placeholder="معرّف المحافظة (اختياري)" value={form.regionId} onChange={(e) => setForm({ ...form, regionId: e.target.value })} />
            <Input type="number" min={0} placeholder="ترتيب العرض" value={form.sortOrder} onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })} />
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isPublished} onChange={(e) => setForm({ ...form, isPublished: e.target.checked })} /> نشر على الموقع</label>
            <div className="flex gap-2">
              <Button type="submit" disabled={saveMutation.isPending} className="flex-1">{saveMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : editingId ? "حفظ التعديلات" : "إضافة"}</Button>
              {editingId && <Button type="button" variant="outline" onClick={() => { setEditingId(null); setForm(emptyForm); }}>إلغاء</Button>}
            </div>
            {saveMutation.isError && <p role="alert" className="text-xs text-destructive">تعذر حفظ المحتوى. تحقق من البيانات وحاول مجدداً.</p>}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
