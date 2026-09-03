// src/pages/Posts.tsx
import React, { useMemo, useState } from "react";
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
} from "lucide-react";
import { useAuth } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient"; // استيراد دالة الطلبات المركزية تبعك
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { jwtDecode } from "jwt-decode";
import { OrnamentalMotif } from "@/components/OrnamentalMotif";

// --- 1. تعريف الـ Types ---
interface CommentDto {
  id: string;
  userId: string;
  userName: string;
  text: string;
  createdAt: string;
}

// فئات المحتوى — نفس الفئات المستخدمة بفلتر البحث تحت
const POST_CATEGORIES = [
  "تاريخية",
  "أثرية",
  "طبيعية",
  "دينية",
  "قلاع",
  "تراثية",
] as const;
type PostCategory = (typeof POST_CATEGORIES)[number];

// شكل المنطقة كما يرجعه api/regions (نفس RegionDto تبع الباك)
interface RegionDto {
  id: string;
  name: string;
  nameArabic: string;
}

interface PostDto {
  id: string;
  title: string;
  content: string;
  imageUrl: string;
  authorId: string;
  authorName: string;
  regionId?: string;
  regionName?: string; // اسم محلول من الباك (Region.NameArabic) — عرض فقط
  category?: PostCategory | string;
  createdAt: string;
  likesCount: number;
  hasLiked: boolean;
  comments: CommentDto[];
}

interface PostFormData {
  title: string;
  content: string;
  imageUrl: string;
  regionId: string; // 🌟 لازم يطابق Id حقيقي من جدول Regions
  category: string;
}

export default function Posts() {
  const { token, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  // استخراج معلومات المستخدم الحالي من التوكن بأمان
  const decoded: any = token ? jwtDecode(token) : null;
  const currentUserId =
    decoded?.[
      "http://schemas.microsoft.com/ws/2008/06/identity/claims/nameidentifier"
    ] || decoded?.sub;
  const userRole =
    decoded?.["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] ||
    decoded?.role;

  // States الخاصة بالـ UI فقط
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
  const [commentInputs, setCommentInputs] = useState<{ [key: string]: string }>(
    {},
  );

  // States الفلترة
  const [showFilters, setShowFilters] = useState(false);
  const [cityFilter, setCityFilter] = useState("");
  const [authorFilter, setAuthorFilter] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");

  // 🌟 2. جلب البيانات بالاعتماد الكلي على الـ queryFn الافتراضي لملفك
  const { data: posts = [], isLoading: postsLoading } = useQuery<PostDto[]>({
    queryKey: ["api", "posts"],
  });

  // 🌟 قائمة المناطق الحقيقية من الباك — تُستخدم بالسيلكت (المودال) وبفلتر المدينة معًا
  const { data: regions = [] } = useQuery<RegionDto[]>({
    queryKey: ["api", "regions"],
  });

  // فلتر المدينة يشتغل على regionId (القيمة)، وبيعرض nameArabic (التسمية)
  const cityOptions = regions;
  const authorOptions = useMemo(
    () => Array.from(new Set(posts.map((p) => p.authorName).filter(Boolean))),
    [posts],
  );

  const filteredPosts = useMemo(() => {
    return posts.filter((p) => {
      if (cityFilter && p.regionId !== cityFilter) return false;
      if (authorFilter && p.authorName !== authorFilter) return false;
      if (categoryFilter && p.category !== categoryFilter) return false;
      return true;
    });
  }, [posts, cityFilter, authorFilter, categoryFilter]);

  const activeFilterCount = [cityFilter, authorFilter, categoryFilter].filter(
    Boolean,
  ).length;

  const resetFilters = () => {
    setCityFilter("");
    setAuthorFilter("");
    setCategoryFilter("");
  };

  // --- 3. العمليات (Mutations) باستخدام الـ apiRequest المركزي تبعك ---

  // أ) تفاعل الإعجاب (Toggle Like)
  const likeMutation = useMutation({
    mutationFn: async (postId: string) => {
      await apiRequest("POST", `api/posts/${postId}/like`);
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
            : p,
        ),
      );
      return { previousPosts };
    },
    onError: (err, postId, context) => {
      if (context?.previousPosts) {
        queryClient.setQueryData(["api", "posts"], context.previousPosts);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["api", "posts"] });
    },
  });

  // ب) إنشاء أو تعديل منشور
  const submitPostMutation = useMutation({
    mutationFn: async () => {
      const method = isEditing ? "PUT" : "POST";
      const url = isEditing ? `api/posts/${editingId}` : "api/posts";
      await apiRequest(method, url, formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["api", "posts"] });
      closeModal();
    },
  });

  // ج) حذف منشور
  const deletePostMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `api/posts/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["api", "posts"] });
    },
  });

  // د) إضافة تعليق
  const commentMutation = useMutation({
    mutationFn: async ({ postId, text }: { postId: string; text: string }) => {
      await apiRequest("POST", `api/posts/${postId}/comments`, { text });
    },
    onSuccess: (_, variables) => {
      setCommentInputs((prev) => ({ ...prev, [variables.postId]: "" }));
      queryClient.invalidateQueries({ queryKey: ["api", "posts"] });
    },
  });

  // هـ) حذف تعليق
  const deleteCommentMutation = useMutation({
    mutationFn: async ({
      postId,
      commentId,
    }: {
      postId: string;
      commentId: string;
    }) => {
      await apiRequest("DELETE", `api/posts/${postId}/comments/${commentId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["api", "posts"] });
    },
  });

  // --- 4. اختصارات الـ UI والمودال ---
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
    <div className="min-h-screen bg-[#F1E7D5] py-12 px-4" dir="rtl">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-end mb-8">
          <div>
            <h1 className="text-4xl font-bold text-[#2B1D14] mb-2 font-[Reem_Kufi]">
              متع ناظريك
            </h1>
            <p className="text-[#2B1D14]/60 font-medium font-[El_Messiri]">
              مأخوذ بعدسة الزوار
            </p>
          </div>

          {(userRole === "Admin" || userRole === "Influencer") && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => openModal()}
              className="bg-[#A6432E] text-[#F1E7D5] px-6 py-3 rounded-2xl font-bold shadow-lg shadow-[#A6432E]/20 flex items-center gap-2 shrink-0"
            >
              <PlusCircle size={20} />
              <span>نشر قصة</span>
            </motion.button>
          )}
        </div>

        {/* ---------- شريط الفلترة ---------- */}
        <div className="mb-10 bg-white rounded-2xl border-2 border-[#2B1D14]/10 shadow-sm overflow-hidden">
          <button
            onClick={() => setShowFilters((v) => !v)}
            className="w-full flex items-center justify-between px-5 py-4"
          >
            <div className="flex items-center gap-2 text-[#2B1D14] font-bold font-[Reem_Kufi]">
              <SlidersHorizontal size={18} className="text-[#0F6E68]" />
              تصفية القصص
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
                  {/* المدينة / المنطقة */}
                  <div>
                    <label className="text-xs font-semibold text-[#2B1D14]/60 mb-1 block">
                      المدينة
                    </label>
                    <select
                      value={cityFilter}
                      onChange={(e) => setCityFilter(e.target.value)}
                      className="w-full bg-[#F1E7D5]/60 border border-[#2B1D14]/10 rounded-xl px-3 py-2 text-sm text-[#2B1D14] focus:ring-2 focus:ring-[#0F6E68]/30 focus:outline-none"
                    >
                      <option value="">كل المدن</option>
                      {cityOptions.map((region) => (
                        <option key={region.id} value={region.id}>
                          {region.nameArabic}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* اسم المستخدم */}
                  <div>
                    <label className="text-xs font-semibold text-[#2B1D14]/60 mb-1 block">
                      الناشر
                    </label>
                    <select
                      value={authorFilter}
                      onChange={(e) => setAuthorFilter(e.target.value)}
                      className="w-full bg-[#F1E7D5]/60 border border-[#2B1D14]/10 rounded-xl px-3 py-2 text-sm text-[#2B1D14] focus:ring-2 focus:ring-[#0F6E68]/30 focus:outline-none"
                    >
                      <option value="">كل المستخدمين</option>
                      {authorOptions.map((author) => (
                        <option key={author} value={author}>
                          {author}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* الفئة */}
                  <div>
                    <label className="text-xs font-semibold text-[#2B1D14]/60 mb-1 block">
                      الفئة
                    </label>
                    <select
                      value={categoryFilter}
                      onChange={(e) => setCategoryFilter(e.target.value)}
                      className="w-full bg-[#F1E7D5]/60 border border-[#2B1D14]/10 rounded-xl px-3 py-2 text-sm text-[#2B1D14] focus:ring-2 focus:ring-[#0F6E68]/30 focus:outline-none"
                    >
                      <option value="">كل الفئات</option>
                      {POST_CATEGORIES.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {activeFilterCount > 0 && (
                  <div className="px-5 pb-4 flex justify-end">
                    <button
                      onClick={resetFilters}
                      className="flex items-center gap-1.5 text-xs font-semibold text-[#A6432E] hover:opacity-70 transition-opacity"
                    >
                      <RotateCcw size={13} />
                      إعادة تعيين الفلاتر
                    </button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Posts Area */}
        {postsLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="animate-spin text-[#A6432E] w-10 h-10" />
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-2xl border-2 border-dashed border-[#2B1D14]/15">
            <Search className="mx-auto mb-3 text-[#2B1D14]/30" size={32} />
            <p className="text-[#2B1D14]/60 font-[El_Messiri]">
              ما في قصص مطابقة للفلاتر المختارة.
            </p>
          </div>
        ) : (
          <div className="space-y-10">
            <AnimatePresence>
              {filteredPosts.map((post) => (
                <motion.article
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-white rounded-[2rem] border-2 border-[#2B1D14]/10 shadow-sm overflow-hidden relative"
                >
                  {/* زاوية زخرفية هادئة — نفس موتيف الهوية */}
                  <div className="absolute top-4 left-4 opacity-10 pointer-events-none">
                    <OrnamentalMotif size={26} color="#A6432E" />
                  </div>

                  {/* Header البوست */}
                  <div className="p-6 flex justify-between items-center">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-[#0F6E68]/10 flex items-center justify-center font-bold text-[#0F6E68] border-2 border-white shadow-sm font-[Reem_Kufi]">
                        {post.authorName[0]}
                      </div>
                      <div>
                        <h3 className="font-bold text-[#2B1D14] leading-none font-[El_Messiri]">
                          {post.authorName}
                        </h3>
                        <span className="text-[11px] text-[#2B1D14]/40 font-medium uppercase tracking-wider">
                          {new Date(post.createdAt).toLocaleDateString("ar-SY")}
                        </span>
                      </div>
                    </div>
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
                            if (window.confirm("حذف المنشور؟"))
                              deletePostMutation.mutate(post.id);
                          }}
                          className="p-2 text-[#2B1D14]/30 hover:text-[#A6432E] transition-colors"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* تفاصيل النص */}
                  <div className="px-6 pb-4">
                    <h2 className="text-2xl font-bold text-[#2B1D14] mb-3 font-[Reem_Kufi]">
                      {post.title}
                    </h2>
                    <p className="text-[#2B1D14]/70 leading-relaxed text-sm">
                      {post.content}
                    </p>
                    <div className="flex flex-wrap items-center gap-2 mt-4">
                      {post.regionName && (
                        <div className="flex items-center gap-1.5 text-[#0F6E68] text-xs font-bold bg-[#0F6E68]/8 w-fit px-3 py-1 rounded-full">
                          <MapPin size={12} /> {post.regionName}
                        </div>
                      )}
                      {post.category && (
                        <div className="flex items-center gap-1.5 text-[#C79A3E] text-xs font-bold bg-[#C79A3E]/10 w-fit px-3 py-1 rounded-full">
                          {post.category}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* الصورة المعروضة */}
                  <div className="aspect-[16/10] overflow-hidden bg-[#F1E7D5]">
                    <img
                      src={post.imageUrl}
                      alt={post.title}
                      className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                    />
                  </div>

                  {/* التفاعلات */}
                  <div className="p-6 border-t border-[#2B1D14]/5 flex items-center gap-8">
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
                      <span>{post.comments.length}</span>
                    </div>
                  </div>

                  {/* شجرة التعليقات */}
                  <div className="bg-[#F1E7D5]/40 p-6 space-y-4">
                    {post.comments.map((c) => (
                      <div key={c.id} className="flex gap-3 items-start group">
                        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-[10px] font-bold shadow-sm shrink-0 mt-1 text-[#0F6E68]">
                          {c.userName[0]}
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
                          placeholder="أضف بصمتك هنا..."
                          value={commentInputs[post.id] || ""}
                          onChange={(e) =>
                            setCommentInputs((prev) => ({
                              ...prev,
                              [post.id]: e.target.value,
                            }))
                          }
                          onKeyDown={(e) =>
                            e.key === "Enter" &&
                            commentMutation.mutate({
                              postId: post.id,
                              text: commentInputs[post.id],
                            })
                          }
                          className="flex-1 bg-white border border-[#2B1D14]/10 rounded-xl px-4 py-2 text-xs focus:ring-2 focus:ring-[#0F6E68]/20 focus:outline-none text-[#2B1D14]"
                        />
                        <button
                          onClick={() =>
                            commentMutation.mutate({
                              postId: post.id,
                              text: commentInputs[post.id],
                            })
                          }
                          className="bg-[#0F6E68] text-white p-2 rounded-xl shadow-lg shadow-[#0F6E68]/20"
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

        {/* المودال */}
        <AnimatePresence>
          {showModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md bg-[#1C2430]/50">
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
                <h2 className="text-2xl font-bold text-[#2B1D14] mb-8 font-[Reem_Kufi]">
                  {isEditing ? "تعديل المنشور" : "مشاركة مغامرة"}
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
                    placeholder="عنوان جذاب للمنشور..."
                    className="w-full bg-white border border-[#2B1D14]/10 rounded-2xl px-5 py-3 text-sm focus:ring-2 focus:ring-[#0F6E68]/20 focus:outline-none text-[#2B1D14]"
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <input
                      required
                      placeholder="رابط الصورة..."
                      className="w-full bg-white border border-[#2B1D14]/10 rounded-2xl px-5 py-3 text-sm focus:ring-2 focus:ring-[#0F6E68]/20 focus:outline-none text-[#2B1D14]"
                      value={formData.imageUrl}
                      onChange={(e) =>
                        setFormData({ ...formData, imageUrl: e.target.value })
                      }
                    />
                    <select
                      className="w-full bg-white border border-[#2B1D14]/10 rounded-2xl px-5 py-3 text-sm focus:ring-2 focus:ring-[#0F6E68]/20 focus:outline-none text-[#2B1D14]"
                      value={formData.regionId}
                      onChange={(e) =>
                        setFormData({ ...formData, regionId: e.target.value })
                      }
                    >
                      <option value="">اختر المحافظة (اختياري)</option>
                      {regions.map((region) => (
                        <option key={region.id} value={region.id}>
                          {region.nameArabic}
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
                    <option value="">اختر الفئة (اختياري)</option>
                    {POST_CATEGORIES.map((cat) => (
                      <option key={cat} value={cat}>
                        {cat}
                      </option>
                    ))}
                  </select>
                  <textarea
                    required
                    rows={4}
                    placeholder="احكي لنا التفاصيل..."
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
                      "حفظ التعديلات"
                    ) : (
                      "نشر الآن"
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
