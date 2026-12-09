import { useRef, useState } from "react";
import { Link } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ImagePlus, Loader2, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { StarInput, StarRating } from "@/components/StarRating";
import { apiClient } from "@/lib/apiClient";
import { useAuth } from "@/lib/auth";
import { useLanguage } from "@/lib/LanguageContext";
import { toast } from "@/hooks/use-toast";
import type { FavoriteKind, ReviewDto, ReviewsResponse, SaveReviewRequest } from "@/types/dtos";

const PAGE_SIZE = 5;
const MAX_PHOTOS = 4;
const MAX_COMMENT = 2000;

interface ReviewsSectionProps {
  kind: FavoriteKind;
  targetId: string;
}

export function ReviewsSection({ kind, targetId }: ReviewsSectionProps) {
  const { language, tr } = useLanguage();
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(1);
  const isAdmin = user?.role?.toUpperCase() === "ADMIN";
  const queryKey = ["reviews", kind, targetId.toLowerCase()] as const;

  const { data, isLoading, isError, refetch } = useQuery<ReviewsResponse>({
    queryKey: [...queryKey, page],
    queryFn: async () =>
      (await apiClient.get<ReviewsResponse>("/reviews", { params: { targetType: kind, targetId, page, pageSize: PAGE_SIZE } })).data,
    placeholderData: (previous) => previous,
  });

  const remove = useMutation({
    mutationFn: async (id: string) => { await apiClient.delete(`/reviews/${id}`); },
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey });
      toast({ title: tr("تم حذف التقييم", "Review deleted") });
    },
    onError: (error) => toast({ title: tr("تعذر حذف التقييم", "Could not delete the review"), description: (error as { detail?: string })?.detail, variant: "destructive" }),
  });

  const summary = data?.summary;
  const dateFormat = new Intl.DateTimeFormat(language === "ar" ? "ar" : "en-US", { year: "numeric", month: "long", day: "numeric" });

  return (
    <section aria-labelledby={`reviews-${targetId}`} className="space-y-6">
      <h2 id={`reviews-${targetId}`} className="font-heading text-2xl font-bold text-[#2B1D14]">{tr("التقييمات والمراجعات", "Ratings & reviews")}</h2>

      {isLoading && <p className="text-sm text-[#2B1D14]/60" role="status">{tr("جاري تحميل التقييمات...", "Loading reviews...")}</p>}
      {isError && (
        <div className="rounded-xl border border-[#A6432E]/20 bg-white/60 p-4 text-sm">
          <p>{tr("تعذر تحميل التقييمات.", "Could not load the reviews.")}</p>
          <button onClick={() => refetch()} className="mt-2 font-semibold text-[#A6432E] hover:underline">{tr("إعادة المحاولة", "Try again")}</button>
        </div>
      )}

      {summary && (
        <div className="grid gap-6 rounded-2xl border border-[#2B1D14]/10 bg-white/60 p-5 sm:grid-cols-[auto_1fr]">
          <div className="text-center sm:min-w-32">
            <p className="font-heading text-5xl font-bold text-[#2B1D14]">{summary.count ? summary.average.toFixed(1) : "–"}</p>
            <StarRating value={summary.average} size={18} className="mt-1" />
            <p className="mt-1 text-xs text-[#2B1D14]/60">
              {summary.count === 0 ? tr("لا توجد تقييمات بعد", "No reviews yet") : tr(`${summary.count} تقييم`, `${summary.count} review${summary.count === 1 ? "" : "s"}`)}
            </p>
          </div>
          <ul className="space-y-1.5" aria-label={tr("توزيع التقييمات", "Rating distribution")}>
            {[5, 4, 3, 2, 1].map((star) => {
              const count = summary.distribution[star - 1] ?? 0;
              const percent = summary.count ? Math.round((count / summary.count) * 100) : 0;
              return (
                <li key={star} className="flex items-center gap-3 text-xs text-[#2B1D14]/70">
                  <span className="w-6 text-end" dir="ltr">{star} ★</span>
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-[#2B1D14]/10"><span className="block h-full rounded-full bg-[#C79A3E]" style={{ width: `${percent}%` }} /></span>
                  <span className="w-8 text-start">{count}</span>
                </li>
              );
            })}
          </ul>
        </div>
      )}

      {isAuthenticated ? (
        <ReviewForm key={data?.myReview?.id ?? "new"} kind={kind} targetId={targetId} existing={data?.myReview ?? null} onSaved={() => { setPage(1); void queryClient.invalidateQueries({ queryKey }); }} />
      ) : (
        <p className="rounded-xl border border-dashed border-[#2B1D14]/20 p-4 text-sm text-[#2B1D14]/70">
          <Link href="/login" className="font-semibold text-[#A6432E] hover:underline">{tr("سجّل الدخول", "Log in")}</Link> {tr("لتكتب تقييمك وتشارك صورك.", "to write a review and share your photos.")}
        </p>
      )}

      {data && data.items.length > 0 && (
        <ul className="space-y-4">
          {data.items.map((review) => (
            <ReviewItem
              key={review.id}
              review={review}
              dateText={dateFormat.format(new Date(review.createdAt))}
              canDelete={isAdmin || review.userId === user?.id}
              onDelete={() => { if (window.confirm(tr("حذف هذا التقييم نهائياً؟", "Delete this review permanently?"))) remove.mutate(review.id); }}
            />
          ))}
        </ul>
      )}

      {data && data.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 text-sm">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>{tr("السابق", "Previous")}</Button>
          <span className="text-[#2B1D14]/70">{page} / {data.totalPages}</span>
          <Button variant="outline" size="sm" disabled={page >= data.totalPages} onClick={() => setPage((p) => p + 1)}>{tr("التالي", "Next")}</Button>
        </div>
      )}
    </section>
  );
}

function ReviewItem({ review, dateText, canDelete, onDelete }: { review: ReviewDto; dateText: string; canDelete: boolean; onDelete: () => void }) {
  const { tr } = useLanguage();

  return (
    <li className="rounded-2xl border border-[#2B1D14]/10 bg-white/60 p-4">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="font-semibold text-[#2B1D14]">{review.userName}</p>
          <div className="mt-1 flex items-center gap-2 text-xs text-[#2B1D14]/55">
            <StarRating value={review.rating} size={14} />
            <time dateTime={review.createdAt}>{dateText}</time>
          </div>
        </div>
        {canDelete && (
          <button type="button" onClick={onDelete} className="rounded-full p-2 text-[#2B1D14]/50 hover:bg-[#A6432E]/10 hover:text-[#A6432E]" aria-label={tr("حذف التقييم", "Delete review")}>
            <Trash2 className="h-4 w-4" />
          </button>
        )}
      </div>
      {review.comment && <p className="mt-3 whitespace-pre-line text-sm leading-7 text-[#2B1D14]/80">{review.comment}</p>}
      {review.imageUrls.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {review.imageUrls.map((url) => (
            <a key={url} href={url} target="_blank" rel="noopener noreferrer" className="block overflow-hidden rounded-lg border border-[#2B1D14]/10">
              <img src={url} alt={tr("صورة من التقييم", "Review photo")} loading="lazy" className="h-24 w-24 object-cover transition hover:scale-105" />
            </a>
          ))}
        </div>
      )}
    </li>
  );
}

function ReviewForm({ kind, targetId, existing, onSaved }: { kind: FavoriteKind; targetId: string; existing: ReviewDto | null; onSaved: () => void }) {
  const { tr } = useLanguage();
  const inputRef = useRef<HTMLInputElement>(null);
  const [rating, setRating] = useState(existing?.rating ?? 0);
  const [comment, setComment] = useState(existing?.comment ?? "");
  const [photos, setPhotos] = useState<string[]>(existing?.imageUrls ?? []);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const save = useMutation({
    mutationFn: async () => {
      const body: SaveReviewRequest = { targetType: kind, targetId, rating, comment: comment.trim() || null, imageUrls: photos };
      await apiClient.post("/reviews", body);
    },
    onSuccess: () => {
      toast({ title: existing ? tr("تم تحديث تقييمك", "Your review was updated") : tr("شكراً على تقييمك!", "Thanks for your review!") });
      if (!existing) { setRating(0); setComment(""); setPhotos([]); }
      onSaved();
    },
    onError: (saveError) => setError((saveError as { detail?: string })?.detail || tr("تعذر حفظ التقييم. حاول مرة أخرى.", "Could not save the review. Please try again.")),
  });

  const uploadPhotos = async (files: FileList | null) => {
    if (!files?.length) return;
    setError(null);
    setUploading(true);
    try {
      const uploaded: string[] = [];
      for (const file of Array.from(files).slice(0, MAX_PHOTOS - photos.length)) {
        if (!file.type.startsWith("image/") || file.size > 5 * 1024 * 1024) {
          setError(tr("اختر صوراً بصيغة JPEG أو PNG أو WebP لا يزيد حجمها عن 5 ميغابايت.", "Choose JPEG, PNG or WebP images up to 5 MB."));
          continue;
        }
        const body = new FormData();
        body.append("file", file);
        const response = await apiClient.post<{ imageUrl: string }>("/uploads/review-image", body, { headers: { "Content-Type": "multipart/form-data" } });
        uploaded.push(response.data.imageUrl);
      }
      setPhotos((current) => [...current, ...uploaded].slice(0, MAX_PHOTOS));
    } catch (uploadError) {
      setError((uploadError as { detail?: string })?.detail || tr("تعذر رفع الصورة.", "Could not upload the photo."));
    } finally {
      setUploading(false);
    }
  };

  const submit = () => {
    setError(null);
    if (rating < 1) { setError(tr("اختر عدد النجوم أولاً.", "Choose a star rating first.")); return; }
    save.mutate();
  };

  return (
    <div className="space-y-4 rounded-2xl border border-[#C79A3E]/40 bg-[#F1E7D5]/60 p-5">
      <h3 className="font-heading text-lg font-bold text-[#2B1D14]">{existing ? tr("تعديل تقييمك", "Edit your review") : tr("اكتب تقييمك", "Write a review")}</h3>
      <StarInput value={rating} onChange={setRating} label={tr("تقييمك بالنجوم", "Your star rating")} disabled={save.isPending} />
      <div>
        <Textarea value={comment} onChange={(event) => setComment(event.target.value.slice(0, MAX_COMMENT))} rows={4} placeholder={tr("شاركنا تجربتك (اختياري)...", "Share your experience (optional)...")} aria-label={tr("نص التقييم", "Review text")} />
        <p className="mt-1 text-end text-xs text-[#2B1D14]/50">{comment.length} / {MAX_COMMENT}</p>
      </div>

      <div className="space-y-2">
        <div className="flex flex-wrap gap-2">
          {photos.map((url) => (
            <div key={url} className="relative">
              <img src={url} alt={tr("صورة مرفقة", "Attached photo")} className="h-20 w-20 rounded-lg object-cover" />
              <button type="button" onClick={() => setPhotos((current) => current.filter((item) => item !== url))} className="absolute -end-1.5 -top-1.5 rounded-full bg-black/70 p-1 text-white" aria-label={tr("إزالة الصورة", "Remove photo")}>
                <X className="h-3 w-3" />
              </button>
            </div>
          ))}
          {photos.length < MAX_PHOTOS && (
            <button type="button" disabled={uploading} onClick={() => inputRef.current?.click()} className="flex h-20 w-20 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-[#2B1D14]/30 bg-white/60 text-xs text-[#2B1D14]/60 hover:bg-white disabled:opacity-50">
              {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}
              {tr("أضف صورة", "Add photo")}
            </button>
          )}
        </div>
        <input ref={inputRef} type="file" multiple accept="image/jpeg,image/png,image/webp" className="hidden" onChange={(event) => { void uploadPhotos(event.target.files); event.currentTarget.value = ""; }} />
        <p className="text-xs text-[#2B1D14]/50">{tr(`حتى ${MAX_PHOTOS} صور، بحد أقصى 5 MB للصورة.`, `Up to ${MAX_PHOTOS} photos, 5 MB each.`)}</p>
      </div>

      {error && <p role="alert" className="text-sm text-red-600">{error}</p>}
      <Button onClick={submit} disabled={save.isPending || uploading} className="bg-[#A6432E] hover:bg-[#873523]">
        {save.isPending && <Loader2 className="me-2 h-4 w-4 animate-spin" />}
        {existing ? tr("حفظ التعديلات", "Save changes") : tr("نشر التقييم", "Post review")}
      </Button>
    </div>
  );
}
