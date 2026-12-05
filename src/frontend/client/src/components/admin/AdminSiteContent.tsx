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
  title: string;
  description: string;
  tag: string;
  imageUrl: string;
  season: "summer" | "winter";
  regionId: string;
  sortOrder: number;
  isPublished: boolean;
};

const emptyForm: FormState = {
  title: "",
  description: "",
  tag: "",
  imageUrl: "",
  season: "summer",
  regionId: "",
  sortOrder: 1,
  isPublished: true,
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
      const payload = {
        ...form,
        regionId: form.regionId || null,
        tag: form.tag || null,
        imageUrl: form.imageUrl || null,
      };

      if (editingId) await apiClient.put(`/admin/content/${editingId}`, payload);
      else await apiClient.post("/admin/content", payload);
    },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: ["api", "admin", "content"] });
      void queryClient.invalidateQueries({ queryKey: ["api", "content"] });
      setEditingId(null);
      setForm(emptyForm);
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
      title: item.title,
      description: item.description,
      tag: item.tag || "",
      imageUrl: item.imageUrl || "",
      season: item.season,
      regionId: item.regionId || "",
      sortOrder: item.sortOrder,
      isPublished: item.isPublished,
    });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(emptyForm);
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-bold">{tr("التوصيات الموسمية", "Seasonal recommendations")}</h2>
          <Button variant="outline" size="sm" onClick={resetForm}>
            <Plus className="me-1 h-4 w-4" />
            {tr("عنصر جديد", "New item")}
          </Button>
        </div>

        {isLoading ? (
          <Loader2 className="mx-auto my-16 h-8 w-8 animate-spin" />
        ) : isError ? (
          <div className="rounded-xl border p-6 text-center">
            <p className="mb-3 text-sm text-muted-foreground">
              {tr("تعذر تحميل التوصيات.", "Could not load recommendations.")}
            </p>
            <Button onClick={() => void refetch()}>{tr("إعادة المحاولة", "Try again")}</Button>
          </div>
        ) : items.map((item) => (
          <Card key={item.id}>
            <CardContent className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="mb-1 flex flex-wrap items-center gap-2">
                  <strong>{item.title}</strong>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-xs">
                    {item.season === "summer" ? tr("توصية صيفية", "Summer pick") : tr("توصية شتوية", "Winter pick")}
                  </span>
                  <span className={`rounded-full px-2 py-0.5 text-xs ${item.isPublished ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                    {item.isPublished ? tr("منشور", "Published") : tr("مسودة", "Draft")}
                  </span>
                </div>
                <p className="line-clamp-2 text-sm text-muted-foreground">{item.description}</p>
              </div>

              <div className="flex shrink-0 gap-2">
                <Button size="icon" variant="outline" onClick={() => edit(item)} aria-label={tr("تعديل", "Edit")}>
                  <Pencil className="h-4 w-4" />
                </Button>
                <Button
                  size="icon"
                  variant="destructive"
                  onClick={() => window.confirm(tr("حذف هذه التوصية؟", "Delete this recommendation?")) && deleteMutation.mutate(item.id)}
                  aria-label={tr("حذف", "Delete")}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </section>

      <Card className="h-fit">
        <CardHeader>
          <CardTitle>{editingId ? tr("تعديل التوصية", "Edit recommendation") : tr("إضافة توصية", "Add recommendation")}</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            className="space-y-3"
            onSubmit={(event) => {
              event.preventDefault();
              saveMutation.mutate();
            }}
          >
            <label className="block text-sm font-medium">{tr("الموسم", "Season")}</label>
            <select
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              value={form.season}
              onChange={(event) => setForm({ ...form, season: event.target.value as FormState["season"] })}
            >
              <option value="summer">{tr("الصيف", "Summer")}</option>
              <option value="winter">{tr("الشتاء", "Winter")}</option>
            </select>

            <Input required placeholder={tr("اسم الوجهة", "Destination name")} value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} />
            <textarea required rows={4} placeholder={tr("الوصف", "Description")} className="w-full rounded-md border bg-background px-3 py-2 text-sm" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} />
            <Input placeholder={tr("الوسم (ساحل، جبال...)", "Tag (coast, mountains...)")} value={form.tag} onChange={(event) => setForm({ ...form, tag: event.target.value })} />
            <Input placeholder={tr("رابط الصورة (اختياري)", "Image URL (optional)")} value={form.imageUrl} onChange={(event) => setForm({ ...form, imageUrl: event.target.value })} />
            <Input placeholder={tr("معرّف المحافظة (اختياري)", "Governorate ID (optional)")} value={form.regionId} onChange={(event) => setForm({ ...form, regionId: event.target.value })} />
            <Input type="number" min={0} placeholder={tr("ترتيب العرض", "Display order")} value={form.sortOrder} onChange={(event) => setForm({ ...form, sortOrder: Number(event.target.value) })} />

            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={form.isPublished} onChange={(event) => setForm({ ...form, isPublished: event.target.checked })} />
              {tr("نشر على الموقع", "Publish on the site")}
            </label>

            <div className="flex gap-2">
              <Button type="submit" disabled={saveMutation.isPending} className="flex-1">
                {saveMutation.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : editingId ? tr("حفظ التعديلات", "Save changes") : tr("إضافة", "Add")}
              </Button>
              {editingId && <Button type="button" variant="outline" onClick={resetForm}>{tr("إلغاء", "Cancel")}</Button>}
            </div>

            {saveMutation.isError && (
              <p role="alert" className="text-xs text-destructive">
                {tr("تعذر حفظ التوصية. تحقق من البيانات وحاول مجدداً.", "Could not save the recommendation. Check the data and try again.")}
              </p>
            )}
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
