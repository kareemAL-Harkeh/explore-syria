// src/pages/Posts.tsx
import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { motion, AnimatePresence } from "framer-motion";
import {
  Heart,
  MessageCircle,
  Trash2,
  Edit3,
  Send,
  PlusCircle,
  X,
  MapPin,
  Loader2,
  SlidersHorizontal,
  Search,
  RotateCcw,
  Flag,
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { apiClient } from "@/lib/apiClient";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { OrnamentalMotif } from "@/components/OrnamentalMotif";
import { resolveImage } from "@/data/localImages";
import { PostImageUploader } from "@/components/PostImageUploader";
import { toast } from "@/hooks/use-toast";
import type {
  PostDto,
  RegionDto,
  CreatePostRequest,
  UpdatePostRequest,
  AddCommentRequest,
} from "@/types/dtos";
import { useLanguage } from "@/lib/LanguageContext";
import { regionName as localRegionName } from "@/lib/localize";
import { useSeo } from "@/hooks/useSeo";
import { SITE_NAME } from "@/lib/seo";

const POST_CATEGORIES = [
  "تاريخية",
  "أثرية",
  "طبيعية",
  "دينية",
  "قلاع",
  "تراثية",
] as const;

interface PostFormData {
  title: string;
  content: string;
  imageUrl: string;
  regionId: string;
  category: string;
}

export default function Posts() {
  const { t, tr, direction, language } = useLanguage();
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const currentUserId = user?.id;
  const userRole = user?.role;

  // UI States
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<PostFormData>({
    title: "",
    content: "",
    imageUrl: "",
    regionId: "",
    category: "",
  });
  const [commentInputs, setCommentInputs] = useState<{ [key: string]: string }>({});

  // Filter States
  const [showFilters, setShowFilters] = useState(false);
  const [regionFilter, setRegionFilter] = useState("");
  const [authorFilter, setAuthorFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  // 1. Fetch Posts via apiClient
  const { data: posts = [], isLoading: postsLoading, isError: postsError, error: postsErrorDetails, refetch: refetchPosts } = useQuery<PostDto[]>({
    queryKey: ["api", "posts"],
    queryFn: async () => {
      const res = await apiClient.get<PostDto[]>("/posts");
      return res.data;
    },
  });

  // 2. Fetch Regions via apiClient
  const { data: regions = [] } = useQuery<RegionDto[]>({
    queryKey: ["api", "regions"],
    queryFn: async () => {
      const res = await apiClient.get<RegionDto[]>("/regions");
      return res.data;
    },
  });

  useSeo({
    title: `${tr("قصص السفر من سوريا", "Travel stories from Syria")} | ${SITE_NAME}`,
    description: tr(
      "اقرأ قصص السفر والنصائح والاكتشافات التي يشاركها مجتمع المستكشفين وصنّاع المحتوى في سوريا.",
      "Read travel stories, tips and discoveries shared by our community of explorers and content creators in Syria.",
    ),
    path: "/posts",
  });

  // Notifications link here as /posts?post=<id>: scroll to that story and highlight it for a moment.
  const [highlightedPostId, setHighlightedPostId] = useState<string | null>(null);
  useEffect(() => {
    const target = new URLSearchParams(window.location.search).get("post");
    if (!target || posts.length === 0 || !posts.some((post) => post.id === target)) return;

    setHighlightedPostId(target);
    const scrollTimer = window.setTimeout(() => document.getElementById(`post-${target}`)?.scrollIntoView({ behavior: "smooth", block: "center" }), 150);
    const clearTimer = window.setTimeout(() => setHighlightedPostId(null), 4000);
    return () => { window.clearTimeout(scrollTimer); window.clearTimeout(clearTimer); };
  }, [posts]);

  const authorOptions = useMemo(
    () => Array.from(new Set(posts.map((p) => p.authorName).filter(Boolean))),
    [posts],
  );

  const filteredPosts = useMemo(() => {
    return posts.filter((p) => {
      if (regionFilter && p.regionId !== regionFilter) return false;
      if (authorFilter && p.authorName !== authorFilter) return false;
      if (categoryFilter && p.category !== categoryFilter) return false;
      return true;
    });
  }, [posts, regionFilter, authorFilter, categoryFilter]);

  const activeFilterCount = [regionFilter, authorFilter, categoryFilter].filter(
    Boolean,
  ).length;

  const postRegionLabel = (post: PostDto) => {
    const match = post.regionId ? regions.find((r) => r.id === post.regionId) : undefined;
    return match ? localRegionName(match, language) : post.regionName ?? "";
  };

  const resetFilters = () => {
    setRegionFilter("");
    setAuthorFilter("");
    setCategoryFilter("");
  };

  // --- Mutations using apiClient ---

  // Like / Unlike Toggle
  const likeMutation = useMutation({
    mutationFn: async (postId: string) => {
      await apiClient.post(`/posts/${postId}/like`);
    },
    onMutate: async (postId) => {
      await queryClient.cancelQueries({ queryKey: ["api", "posts"] });
      const previousPosts = queryClient.getQueryData<PostDto[]>([
        "api",
        "posts",
      ]);

      queryClient.setQueryData<PostDto[]>(["api", "posts"], (old) =>
        old?.map((p) =>
          p.id === postId
            ? {
                ...p,
                hasLiked: !p.hasLiked,
                likesCount: p.hasLiked ? p.likesCount - 1 : p.likesCount + 1,
              }
            : p
        )
      );
      return { previousPosts };
    },
    onError: (_err, _postId, context) => {
      if (context?.previousPosts) {
        queryClient.setQueryData(["api", "posts"], context.previousPosts);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["api", "posts"] });
    },
  });

  // Create / Edit Post
  const submitPostMutation = useMutation({
    mutationFn: async () => {
      const payload: CreatePostRequest | UpdatePostRequest = {
        title: formData.title,
        content: formData.content,
        imageUrl: formData.imageUrl,
        regionId: formData.regionId || null,
        category: formData.category || null,
      };

      if (isEditing && editingId) {
        await apiClient.put(`/posts/${editingId}`, payload);
      } else {
        await apiClient.post("/posts", payload);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["api", "posts"] });
      closeModal();
    },
  });

  // Report a post. One report per user/post is enforced by the API and database.
  const reportMutation = useMutation({
    mutationFn: async ({ postId, reason, details }: { postId: string; reason: string; details?: string }) => {
      await apiClient.post(`/posts/${postId}/reports`, { reason, details });
    },
    onSuccess: () => toast({ title: tr("تم إرسال البلاغ", "Report sent"), description: tr("سيقوم فريق الإدارة بمراجعته.", "Our team will review it.") }),
    onError: (error) => toast({ title: tr("تعذر إرسال البلاغ", "Could not send the report"), description: (error as { detail?: string })?.detail || tr("حاول مرة أخرى لاحقاً.", "Please try again later."), variant: "destructive" }),
  });

  // Delete Post
  const deletePostMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/posts/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["api", "posts"] });
    },
  });

  // Add Comment
  const commentMutation = useMutation({
    mutationFn: async ({ postId, text }: { postId: string; text: string }) => {
      const payload: AddCommentRequest = { text };
      await apiClient.post(`/posts/${postId}/comments`, payload);
    },
    onSuccess: (_, variables) => {
      setCommentInputs((prev) => ({ ...prev, [variables.postId]: "" }));
      queryClient.invalidateQueries({ queryKey: ["api", "posts"] });
    },
  });

  // Delete Comment
  const deleteCommentMutation = useMutation({
    mutationFn: async ({ postId, commentId }: { postId: string; commentId: string }) => {
      await apiClient.delete(`/posts/${postId}/comments/${commentId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["api", "posts"] });
    },
  });

  const openModal = (post?: PostDto) => {
    if (post) {
      setIsEditing(true);
      setEditingId(post.id);
      setFormData({
        title: post.title,
        content: post.content,
        imageUrl: post.imageUrl,
        regionId: post.regionId || "",
        category: post.category || "",
      });
    } else {
      setIsEditing(false);
      setFormData({
        title: "",
        content: "",
        imageUrl: "",
        regionId: "",
        category: "",
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingId(null);
  };

  return (
    <div dir={direction} className="min-h-screen bg-[#F1E7D5] py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-end mb-8">
          <div>
            <h1 className="text-4xl font-bold text-[#2B1D14] mb-2 font-heading">
              {t("متع ناظريك")}
            </h1>
            <p className="text-[#2B1D14]/60 font-medium font-sans">
              {t("مأخوذ بعدسة الزوار")}
            </p>
          </div>

          {(userRole === "Admin" || userRole === "Influencer") && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => openModal()}
              className="bg-[#A6432E] text-[#F1E7D5] px-6 py-3 rounded-2xl font-bold shadow-lg shadow-[#A6432E]/20 flex items-center gap-2 shrink-0 font-sans"
            >
              <PlusCircle size={20} />
              <span>{t("نشر قصة")}</span>
            </motion.button>
          )}
        </div>

        {/* Filters */}
        <div className="mb-10 bg-white rounded-2xl border-2 border-[#2B1D14]/10 shadow-sm overflow-hidden">
          <button
            onClick={() => setShowFilters((v) => !v)}
            className="w-full flex items-center justify-between px-5 py-4"
          >
            <div className="flex items-center gap-2 text-[#2B1D14] font-bold font-heading">
              <SlidersHorizontal size={18} className="text-[#0F6E68]" />
              {t("تصفية القصص")}
              {activeFilterCount > 0 && (
                <span className="bg-[#C79A3E] text-[#2B1D14] text-[11px] font-bold rounded-full w-5 h-5 flex items-center justify-center">
                  {activeFilterCount}
                </span>
              )}
            </div>
            <OrnamentalMotif
              size={18}
              color="#C79A3E"
              className={`transition-transform duration-300 ${showFilters ? "rotate-45" : ""}`}
            />
          </button>

          <AnimatePresence initial={false}>
            {showFilters && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25 }}
                className="overflow-hidden"
              >
                <div className="px-5 pb-5 pt-1 border-t border-[#2B1D14]/10 grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-xs font-semibold text-[#2B1D14]/60 mb-1 block font-sans">
                      {t("المحافظة")}
                    </label>
                    <select
                      value={regionFilter}
                      onChange={(e) => setRegionFilter(e.target.value)}
                      className="w-full bg-[#F1E7D5]/60 border border-[#2B1D14]/10 rounded-xl px-3 py-2 text-sm text-[#2B1D14] focus:ring-2 focus:ring-[#0F6E68]/30 focus:outline-none font-sans"
                    >
                      <option value="">{t("كل المحافظات")}</option>
                      {regions.map((region) => (
                        <option key={region.id} value={region.id}>
                          {localRegionName(region, language)}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-[#2B1D14]/60 mb-1 block font-sans">
                      {t("الناشر")}
                    </label>
                    <select
                      value={authorFilter}
                      onChange={(e) => setAuthorFilter(e.target.value)}
                      className="w-full bg-[#F1E7D5]/60 border border-[#2B1D14]/10 rounded-xl px-3 py-2 text-sm text-[#2B1D14] focus:ring-2 focus:ring-[#0F6E68]/30 focus:outline-none font-sans"
                    >
                      <option value="">{t("كل المستخدمين")}</option>
                      {authorOptions.map((author) => (
                        <option key={author} value={author}>
                          {author}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-[#2B1D14]/60 mb-1 block font-sans">
                      {t("الفئة")}
                    </label>
                    <select
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      className="w-full bg-[#F1E7D5]/60 border border-[#2B1D14]/10 rounded-xl px-3 py-2 text-sm text-[#2B1D14] focus:ring-2 focus:ring-[#0F6E68]/30 focus:outline-none font-sans"
                    >
                      <option value="">{t("كل الفئات")}</option>
                      {POST_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {t(cat)}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {activeFilterCount > 0 && (
                  <div className="px-5 pb-4 flex justify-end">
                    <button
                      onClick={resetFilters}
                      className="flex items-center gap-1.5 text-xs font-semibold text-[#A6432E] hover:opacity-70 transition-opacity font-sans"
                    >
                      <RotateCcw size={13} />
                      {t("إعادة تعيين الفلاتر")}
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Posts List */}
        {postsLoading ? (
          <div className="flex justify-center py-20" role="status">
            <Loader2 className="animate-spin text-[#A6432E] w-10 h-10" />
          </div>
        ) : postsError ? (
          <div role="alert" className="rounded-2xl border border-[#A6432E]/20 bg-white p-8 text-center">
            <p className="font-bold text-[#A6432E]">{t("تعذر تحميل القصص والمنشورات")}</p>
            <p className="mt-2 text-sm text-[#2B1D14]/65">{(postsErrorDetails as { detail?: string; message?: string })?.detail || (postsErrorDetails as { message?: string })?.message || t("تحقق من اتصالك بالخادم ثم حاول مجدداً.")}</p>
            <button onClick={() => refetchPosts()} className="mt-4 rounded-full bg-[#A6432E] px-5 py-2.5 text-sm font-semibold text-white">{t("إعادة المحاولة")}</button>
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border-2 border-dashed border-[#2B1D14]/15">
            <Search className="mx-auto mb-3 text-[#2B1D14]/30" size={32} />
            <p className="text-[#2B1D14]/60 font-sans">
              {t("لا توجد قصص مطابقة للفلاتر المختارة.")}
            </p>
          </div>
        ) : (
          <div className="space-y-10">
            <AnimatePresence>
              {filteredPosts.map((post) => (
                <motion.article
                  key={post.id}
                  id={`post-${post.id}`}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className={`bg-white rounded-[2rem] border-2 shadow-sm overflow-hidden relative transition-colors duration-700 ${highlightedPostId === post.id ? "border-[#C79A3E] ring-4 ring-[#C79A3E]/40" : "border-[#2B1D14]/10"}`}
                >
                  <div className="absolute top-4 left-4 opacity-10 pointer-events-none">
                    <OrnamentalMotif size={26} color="#A6432E" />
                  </div>

                  {/* Author Header */}
                  <div className="p-6 flex justify-between items-center">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-[#0F6E68]/10 flex items-center justify-center font-bold text-[#0F6E68] border-2 border-white shadow-sm font-heading">
                        {post.authorName?.[0] || "?"}
                      </div>
                      <div>
                        <h3 className="font-bold text-[#2B1D14] leading-none font-sans">
                          {post.authorName}
                        </h3>
                        <span className="text-[11px] text-[#2B1D14]/40 font-medium uppercase tracking-wider font-sans">
                          {new Date(post.createdAt).toLocaleDateString(language === "ar" ? "ar-SY" : "en-GB")}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-1">
                    {isAuthenticated && post.authorId !== currentUserId && (
                      <button
                        title={tr("الإبلاغ عن المنشور", "Report this post")}
                        onClick={() => {
                          const selected = window.prompt(tr("اختر سبب البلاغ برقم:\n1- إعلانات مزعجة أو Spam\n2- إساءة أو تحرش\n3- معلومات مضللة\n4- محتوى غير مناسب\n5- انتهاك حقوق ملكية\n6- أخرى", "Choose a reason by number:\n1- Spam or unwanted ads\n2- Abuse or harassment\n3- Misleading information\n4- Inappropriate content\n5- Copyright violation\n6- Other"), "6");
                          if (!selected) return;
                          const reasonByChoice: Record<string, string> = { "1": "Spam", "2": "Harassment", "3": "FalseInformation", "4": "InappropriateContent", "5": "Copyright", "6": "Other" };
                          const reason = reasonByChoice[selected.trim()];
                          if (!reason) { toast({ title: tr("اختيار غير صالح", "Invalid choice"), description: tr("اختر رقماً من 1 إلى 6.", "Choose a number from 1 to 6."), variant: "destructive" }); return; }
                          const details = window.prompt(tr("تفاصيل إضافية (اختياري)", "Additional details (optional)")) || undefined;
                          reportMutation.mutate({ postId: post.id, reason, details });
                        }}
                        className="p-2 text-[#2B1D14]/30 hover:text-[#A6432E] transition-colors"
                      ><Flag size={17} /></button>
                    )}
                    {(post.authorId === currentUserId ||
                      userRole === "Admin") && (
                      <div className="flex gap-1">
                        <button
                          onClick={() => openModal(post)}
                          className="p-2 text-[#2B1D14]/30 hover:text-[#0F6E68] transition-colors"
                        >
                          <Edit3 size={18} />
                        </button>
                        <button
                          onClick={() => {
                            if (window.confirm(tr("حذف المنشور؟", "Delete this post?")))
                              deletePostMutation.mutate(post.id);
                          }}
                          className="p-2 text-[#2B1D14]/30 hover:text-[#A6432E] transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    )}
                    </div>
                  </div>

                  {/* Content */}
                  <div className="px-6 pb-4">
                    <h2 className="text-2xl font-bold text-[#2B1D14] mb-3 font-heading">
                      {post.title}
                    </h2>
                    <p className="text-[#2B1D14]/70 leading-relaxed text-sm font-sans">
                      {post.content}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 mt-4 font-sans">
                      {post.regionName && (
                        post.regionId ? (
                          <Link href={`/regions/${encodeURIComponent(post.regionId)}`} className="flex items-center gap-1.5 text-[#0F6E68] text-xs font-bold bg-[#0F6E68]/8 w-fit px-3 py-1 rounded-full hover:bg-[#0F6E68]/15">
                            <MapPin size={12} /> {postRegionLabel(post)} · {tr("استكشف المحافظة", "Explore the governorate")}
                          </Link>
                        ) : (
                          <div className="flex items-center gap-1.5 text-[#0F6E68] text-xs font-bold bg-[#0F6E68]/8 w-fit px-3 py-1 rounded-full">
                            <MapPin size={12} /> {postRegionLabel(post)}
                          </div>
                        )
                      )}
                      {post.category && (
                        <div className="flex items-center gap-1.5 text-[#C79A3E] text-xs font-bold bg-[#C79A3E]/10 w-fit px-3 py-1 rounded-full">
                          {t(post.category)}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Image */}
                  <div className="aspect-[16/10] overflow-hidden bg-[#F1E7D5]">
                    {resolveImage(post.imageUrl, {}, post.id) ? (
                      <img
                        src={resolveImage(post.imageUrl, {}, post.id)}
                        alt={post.title}
                        loading="lazy"
                        className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center bg-[#2B1D14]">
                        <OrnamentalMotif size={64} color="#C79A3E" />
                      </div>
                    )}
                  </div>

                  {/* Action Bar */}
                  <div className="p-6 border-t border-[#2B1D14]/5 flex items-center gap-8 font-sans">
                    <button
                      onClick={() => {
                        if (isAuthenticated) likeMutation.mutate(post.id);
                      }}
                      className={`flex items-center gap-2 font-bold transition-all ${
                        post.hasLiked
                          ? "text-[#A6432E] scale-105"
                          : "text-[#2B1D14]/30 hover:text-[#A6432E]"
                      }`}
                    >
                      <Heart
                        size={22}
                        fill={post.hasLiked ? "currentColor" : "none"}
                      />
                      <span>{post.likesCount}</span>
                    </button>
                    <div className="flex items-center gap-2 text-[#2B1D14]/30 font-bold">
                      <MessageCircle size={22} />
                      <span>{post.comments?.length ?? 0}</span>
                    </div>
                  </div>

                  {/* Comments */}
                  <div className="bg-[#F1E7D5]/40 p-6 space-y-4 font-sans">
                    {post.comments?.map((c) => (
                      <div key={c.id} className="flex gap-3 items-start group">
                        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-[10px] font-bold shadow-sm shrink-0 mt-1 text-[#0F6E68] font-heading">
                          {c.userName?.[0] || "?"}
                        </div>
                        <div className="bg-white rounded-2xl rounded-tr-none p-3 shadow-sm flex-1 relative">
                          <h4 className="text-[10px] font-bold text-[#A6432E] mb-1">
                            {c.userName}
                          </h4>
                          <p className="text-xs text-[#2B1D14]/70 leading-snug">
                            {c.text}
                          </p>
                          {(c.userId === currentUserId ||
                            post.authorId === currentUserId ||
                            userRole === "Admin") && (
                            <button
                              onClick={() =>
                                deleteCommentMutation.mutate({
                                  postId: post.id,
                                  commentId: c.id,
                                })
                              }
                              className="absolute -left-6 top-2 opacity-0 group-hover:opacity-100 text-[#2B1D14]/20 hover:text-[#A6432E] transition-all"
                            >
                              <Trash2 size={12} />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}

                    {isAuthenticated && (
                      <div className="flex gap-3 pt-4">
                        <input
                          type="text"
                          placeholder={t("أضف تعليقك...")}
                          value={commentInputs[post.id] || ""}
                          onChange={(e) => setCommentInputs((prev) => ({ ...prev, [post.id]: e.target.value }))}
                          onKeyDown={(e) => e.key === "Enter" && commentInputs[post.id]?.trim() && commentMutation.mutate({ postId: post.id, text: commentInputs[post.id] })}
                          className="flex-1 bg-white border border-[#2B1D14]/10 rounded-xl px-4 py-2 text-xs focus:ring-2 focus:ring-[#0F6E68]/20 focus:outline-none text-[#2B1D14]"
                        />
                        <button
                          onClick={() => commentInputs[post.id]?.trim() && commentMutation.mutate({ postId: post.id, text: commentInputs[post.id] })}
                          className="bg-[#0F6E68] text-white p-2 rounded-xl shadow-lg shadow-[#0F6E68]/20 hover:opacity-90 transition-opacity"
                        >
                          <Send size={18} className="rotate-180" />
                        </button>
                      </div>
                    )}
                  </div>
                </motion.article>
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* Create/Edit Modal */}
        <AnimatePresence>
          {showModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md bg-[#1C2430]/50 font-sans">
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="bg-[#F1E7D5] w-full max-w-lg rounded-[2rem] p-8 shadow-2xl relative border-2 border-[#C79A3E]/30"
              >
                <button
                  onClick={closeModal}
                  className="absolute top-6 left-6 text-[#2B1D14]/40 hover:text-[#2B1D14]"
                >
                  <X size={24} />
                </button>
                <h2 className="text-2xl font-bold text-[#2B1D14] mb-8 font-heading">
                  {isEditing ? t("تعديل المنشور") : t("مشاركة مغامرة")}
                </h2>

                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    submitPostMutation.mutate();
                  }}
                  className="space-y-5"
                >
                  <input
                    required
                    placeholder={t("عنوان جذاب للمنشور...")}
                    className="w-full bg-white border border-[#2B1D14]/10 rounded-2xl px-5 py-3 text-sm focus:ring-2 focus:ring-[#0F6E68]/20 focus:outline-none text-[#2B1D14]"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <PostImageUploader value={formData.imageUrl} onChange={(imageUrl) => setFormData({ ...formData, imageUrl })} />
                      <input type="url" placeholder={t("أو ضع رابط صورة مباشر (اختياري)")} className="w-full bg-white border border-[#2B1D14]/10 rounded-2xl px-5 py-3 text-sm text-[#2B1D14]" value={formData.imageUrl.startsWith("/uploads/") ? "" : formData.imageUrl} onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })} />
                    </div>
                    <select
                      className="w-full bg-white border border-[#2B1D14]/10 rounded-2xl px-5 py-3 text-sm focus:ring-2 focus:ring-[#0F6E68]/20 focus:outline-none text-[#2B1D14]"
                      value={formData.regionId}
                      onChange={(e) =>
                        setFormData({ ...formData, regionId: e.target.value })
                      }
                    >
                      <option value="">{t("اختر المحافظة (اختياري)")}</option>
                      {regions.map((region) => (
                        <option key={region.id} value={region.id}>
                          {localRegionName(region, language)}
                        </option>
                      ))}
                    </select>
                  </div>
                  <select
                    className="w-full bg-white border border-[#2B1D14]/10 rounded-2xl px-5 py-3 text-sm focus:ring-2 focus:ring-[#0F6E68]/20 focus:outline-none text-[#2B1D14]"
                    value={formData.category}
                    onChange={(e) =>
                      setFormData({ ...formData, category: e.target.value })
                    }
                  >
                    <option value="">{t("اختر الفئة (اختياري)")}</option>
                    {POST_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {t(cat)}
                      </option>
                    ))}
                  </select>
                  <textarea
                    required
                    rows={4}
                    placeholder={tr("احكي لنا التفاصيل...", "Tell us the details...")}
                    className="w-full bg-white border border-[#2B1D14]/10 rounded-2xl px-5 py-3 text-sm focus:ring-2 focus:ring-[#0F6E68]/20 focus:outline-none resize-none text-[#2B1D14]"
                    value={formData.content}
                    onChange={(e) =>
                      setFormData({ ...formData, content: e.target.value })
                    }
                  />

                  <button
                    type="submit"
                    disabled={submitPostMutation.isPending}
                    className="w-full bg-[#A6432E] text-white font-bold py-4 rounded-2xl shadow-xl shadow-[#A6432E]/20 hover:opacity-90 transition-opacity flex justify-center items-center"
                  >
                    {submitPostMutation.isPending ? (
                      <Loader2 className="animate-spin w-5 h-5" />
                    ) : isEditing ? (
                      t("حفظ التعديلات")
                    ) : (
                      t("نشر الآن")
                    )}
                  </button>
                </form>
              </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

