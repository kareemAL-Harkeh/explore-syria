// src/pages/InfluencerProfile.tsx
import React, { useMemo, useState } from "react";
import { useRoute, Link } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  ArrowLeft,
  Edit3,
  Loader2,
  MapPin,
  MessageCircle,
  PlusCircle,
  Trash2,
  UserCircle2,
  X,
  Heart,
  Calendar,
  Mail,
  Compass,
  UserPlus,
  UserCheck,
} from "lucide-react";
import { refreshAuth, useAuth } from "@/lib/auth";
import { apiClient } from "@/lib/apiClient";
import { useLanguage } from "@/lib/LanguageContext";
import { regionName as localRegionName } from "@/lib/localize";
import { PostImageUploader } from "@/components/PostImageUploader";
import { OrnamentalMotif, MotifDivider } from "@/components/OrnamentalMotif";
import { Button } from "@/components/ui/button";
import type {
  UserProfileDto,
  PostDto,
  UpdateProfileRequest,
  CreatePostRequest,
  UpdatePostRequest,
} from "@/types/dtos";
import { useSeo } from "@/hooks/useSeo";
import { SITE_NAME, buildTitle } from "@/lib/seo";

interface PostFormData {
  title: string;
  content: string;
  imageUrl: string;
  regionId: string;
  category: string;
}

interface ProfileFormData {
  fullName: string;
  address: string;
  email: string;
}

const POST_CATEGORIES = ["تاريخية", "أثرية", "طبيعية", "دينية", "قلاع", "تراثية"] as const;

export default function InfluencerProfile() {
  const { t, tr, language } = useLanguage();
  useSeo({ title: buildTitle(tr("صانع محتوى", "Content creator"), SITE_NAME), path: window.location.pathname });
  const { data: regionList = [] } = useQuery<{ id: string; name: string; nameArabic: string }[]>({
    queryKey: ["api", "regions"],
    queryFn: async () => (await apiClient.get("/regions")).data,
  });
  const regionLabelFor = (id?: string | null, fallback?: string | null) => {
    const match = id ? regionList.find((r) => r.id === id) : undefined;
    return match ? localRegionName(match, language) : fallback ?? "";
  };
  const [match, params] = useRoute("/profile/:id");
  const profileId = params?.id;
  
  // Custom Hook المحدث والآمن
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const currentUserId = user?.id;
  const userRole = user?.role;

  const [showModal, setShowModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState<PostFormData>({
    title: "",
    content: "",
    imageUrl: "",
    regionId: "",
    category: "",
  });

  const [profileForm, setProfileForm] = useState<ProfileFormData>({
    fullName: "",
    address: "",
    email: "",
  });

  // Fetching target profile info
  const { data: profileUser, isLoading: profileLoading } =
    useQuery<UserProfileDto>({
      queryKey: ["api", "users", profileId],
      queryFn: async () => {
        const res = await apiClient.get<UserProfileDto>(
          `/users/${profileId}`
        );
        return res.data;
      },
      enabled: Boolean(profileId),
    });

  const { data: followStatus, refetch: refetchFollowStatus } = useQuery({
    queryKey: ["api", "users", profileId, "follow"],
    queryFn: async () => (await apiClient.get(`/users/${profileId}/follow`)).data as { isFollowing: boolean; followers: number; following: number },
    enabled: Boolean(profileId && currentUserId),
  });

  const followMutation = useMutation({
    mutationFn: async () => {
      if (!profileId) return;
      if (followStatus?.isFollowing) await apiClient.delete(`/users/${profileId}/follow`);
      else await apiClient.post(`/users/${profileId}/follow`);
    },
    onSuccess: () => { void refetchFollowStatus(); },
  });

  // Fetching all posts
  const { data: posts = [], isLoading: postsLoading } = useQuery<PostDto[]>({
    queryKey: ["api", "posts"],
    queryFn: async () => {
      const res = await apiClient.get<PostDto[]>("/posts");
      return res.data;
    },
  });

  // Mutation: Update User Profile
  const updateProfileMutation = useMutation({
    mutationFn: async (payload: UpdateProfileRequest) => {
      await apiClient.patch(`/users/${profileId}`, payload);
      if (profileId === currentUserId || profileId === "me") await refreshAuth();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["api", "users", profileId] });
      setShowProfileModal(false);
    },
  });

  const resolvedProfileId = profileUser?.id ?? profileId;
  const profilePosts = useMemo(
    () => posts.filter((post) => post.authorId === resolvedProfileId),
    [posts, resolvedProfileId]
  );

  // Dynamic Authorization Policy Matrix
  const isOwner = currentUserId === resolvedProfileId || userRole === "Admin";
  const canManage = isOwner || userRole === "Influencer";

  // Mutation: Create / Update Post
  const submitPostMutation = useMutation({
    mutationFn: async () => {
      if (isEditing && editingId) {
        const payload: UpdatePostRequest = {
          title: formData.title,
          content: formData.content,
          imageUrl: formData.imageUrl,
          regionId: formData.regionId || null,
          category: formData.category || null,
        };
        await apiClient.put(`/posts/${editingId}`, payload);
      } else {
        const payload: CreatePostRequest = {
          title: formData.title,
          content: formData.content,
          imageUrl: formData.imageUrl,
          regionId: formData.regionId || null,
          category: formData.category || null,
        };
        await apiClient.post("/posts", payload);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["api", "posts"] });
      closeModal();
    },
  });

  // Mutation: Delete Post
  const deletePostMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiClient.delete(`/posts/${id}`);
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
      setEditingId(null);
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

  const openProfileModal = () => {
    setProfileForm({
      fullName: profileUser?.fullName || "",
      address: profileUser?.address || "",
      email: profileUser?.email || "",
    });
    setShowProfileModal(true);
  };

  if (!match) return null;

  if (profileLoading || postsLoading) {
    return (
      <div className="min-h-screen bg-[#F1E7D5] flex items-center justify-center">
        <Loader2 className="h-10 w-10 animate-spin text-[#A6432E]" />
      </div>
    );
  }

  const isInfluencerProfile =
    profileUser?.userRole === "Influencer" || userRole === "Influencer";

  return (
    <div className="min-h-screen bg-[#F1E7D5] text-[#2B1D14] py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-5xl space-y-8">
        
        {/* Navigation */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#A6432E] hover:underline"
        >
          <ArrowLeft className="h-4 w-4 rtl:rotate-180" /> {tr("العودة للرئيسية", "Back to home")}
        </Link>

        {/* Profile Card Header */}
        <div className="relative overflow-hidden rounded-[2rem] border border-[#2B1D14]/10 bg-white/70 backdrop-blur-md p-8 shadow-[0_12px_40px_rgba(43,29,20,0.05)]">
          <div className="absolute -top-12 -left-12 opacity-10 text-[#C79A3E] pointer-events-none">
            <OrnamentalMotif size={240} />
          </div>

          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between relative z-10">
            <div className="flex items-center gap-5">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-[#A6432E]/10 text-[#A6432E] border-2 border-[#A6432E]/20 shadow-inner">
                <UserCircle2 className="h-12 w-12" />
              </div>
              <div>
                <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#2B1D14]">
                  {profileUser?.fullName || profileUser?.username || tr("صانع محتوى", "Content creator")}
                </h1>
                <p className="text-sm text-[#2B1D14]/70 font-sans flex items-center gap-1.5 mt-1">
                  <Mail className="h-3.5 w-3.5 text-[#C79A3E]" />
                  {profileUser?.email || tr("صانع محتوى في منصة استكشف سوريا", "Content creator on Explore Syria")}
                </p>
                <div className="mt-2 inline-flex items-center rounded-full bg-[#C79A3E]/15 border border-[#C79A3E]/30 px-3 py-0.5 text-xs font-semibold text-[#8C6212]">
                  {profileUser?.userRole || "Influencer"}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-[#2B1D14]/10 bg-[#F1E7D5]/50 p-4 text-sm text-[#2B1D14]/80 space-y-1.5 font-sans">
              <p className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-[#A6432E]" />
                <strong>{tr("الموقع:", "Location:")}</strong> {profileUser?.address || tr("غير محدد", "Not specified")}
              </p>
              <p className="flex items-center gap-2">
                <UserCheck className="h-4 w-4 text-[#A6432E]" />
                <strong>{tr("المتابعون:", "Followers:")}</strong> {followStatus?.followers ?? 0} · <strong>{tr("يتابع:", "Following:")}</strong> {followStatus?.following ?? 0}
              </p>
              <p className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-[#A6432E]" />
                <strong>{tr("تاريخ الانضمام:", "Joined:")}</strong>{" "}
                {profileUser ? new Date(profileUser.createdAt).toLocaleDateString(language === "ar" ? "ar-SY" : "en-GB") : "-"}
              </p>
              {currentUserId && resolvedProfileId && currentUserId !== resolvedProfileId && (
                <div className="mt-3 space-y-1">
                  <Button onClick={() => followMutation.mutate()} disabled={followMutation.isPending} size="sm" className="w-full bg-[#0F6E68] text-white hover:bg-[#0F6E68]/90">
                    {followStatus?.isFollowing ? <UserCheck className="h-3.5 w-3.5 ml-1.5" /> : <UserPlus className="h-3.5 w-3.5 ml-1.5" />}
                    {followStatus?.isFollowing ? tr("إلغاء المتابعة", "Unfollow") : tr("متابعة", "Follow")}
                  </Button>
                </div>
              )}
              {isOwner && (
                <Button
                  onClick={openProfileModal}
                  size="sm"
                  className="mt-3 w-full bg-[#A6432E] text-white hover:bg-[#A6432E]/90 text-xs font-semibold"
                >
                  <Edit3 className="h-3.5 w-3.5 me-1.5" /> {tr("تعديل الملف الشخصي", "Edit profile")}
                </Button>
              )}
            </div>
          </div>

          <div className="mt-8 flex items-center justify-between border-t border-[#2B1D14]/10 pt-6">
            <div>
              <h2 className="font-heading text-xl font-bold text-[#2B1D14]">
                {tr("القصص والمنشورات", "Stories and posts")}
              </h2>
              <p className="text-xs text-[#2B1D14]/60 font-sans">
                {tr("مستكشفات وقصص من حكايا المكان", "Discoveries and stories of the place")}
              </p>
            </div>
            {(canManage || isInfluencerProfile) && (
              <Button
                onClick={() => openModal()}
                className="bg-[#C79A3E] text-[#2B1D14] hover:bg-[#C79A3E]/90 font-bold shadow-md"
              >
                <PlusCircle className="h-4 w-4 me-1.5" /> {tr("نشر قصة جديدة", "Publish a new story")}
              </Button>
            )}
          </div>
        </div>

        <MotifDivider count={10} size={16} className="text-[#2B1D14]/15" />

        {/* Posts List */}
        <div className="space-y-8">
          {profilePosts.length === 0 ? (
            <div className="rounded-[2rem] border border-dashed border-[#2B1D14]/20 bg-white/40 p-12 text-center text-[#2B1D14]/60 font-sans">
              {tr("لا توجد قصص أو منشورات حالياً في هذا الملف.", "There are no stories or posts on this profile yet.")}
            </div>
          ) : (
            profilePosts.map((post) => (
              <article
                key={post.id}
                className="overflow-hidden rounded-[2rem] border border-[#2B1D14]/10 bg-white/80 shadow-[0_10px_30px_rgba(43,29,20,0.03)] backdrop-blur-sm"
              >
                <div className="flex items-center justify-between p-6 pb-4">
                  <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-[#A6432E]/10 text-[#A6432E] font-bold">
                      {post.authorName ? post.authorName[0] : "S"}
                    </div>
                    <div>
                      <h3 className="font-heading font-bold text-[#2B1D14]">
                        {post.authorName}
                      </h3>
                      <p className="text-xs text-[#2B1D14]/50">
                        {new Date(post.createdAt).toLocaleDateString(language === "ar" ? "ar-SY" : "en-GB")}
                      </p>
                    </div>
                  </div>
                  {isOwner && (
                    <div className="flex gap-1">
                      <button
                        onClick={() => openModal(post)}
                        className="rounded-full p-2 text-[#2B1D14]/60 hover:bg-[#2B1D14]/5 hover:text-[#2B1D14]"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        onClick={() => {
                          if (window.confirm(tr("هل أنت متأكد من حذف المنشور؟", "Are you sure you want to delete this post?"))) {
                            deletePostMutation.mutate(post.id);
                          }
                        }}
                        className="rounded-full p-2 text-[#2B1D14]/60 hover:bg-rose-50 hover:text-rose-600"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  )}
                </div>

                <div className="px-6 pb-4">
                  <h2 className="font-heading text-xl font-bold text-[#2B1D14]">
                    {post.title}
                  </h2>
                  <p className="mt-2 text-sm leading-7 text-[#2B1D14]/80 font-sans">
                    {post.content}
                  </p>
                  {(post.regionName || post.category) && (
                    <div className="mt-3 flex flex-wrap gap-2">
                      {post.regionName && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#C79A3E]/15 px-3 py-1 text-xs font-semibold text-[#8C6212]">
                          <MapPin className="h-3 w-3" /> {regionLabelFor(post.regionId, post.regionName)}
                        </span>
                      )}
                      {post.category && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#A6432E]/10 px-3 py-1 text-xs font-semibold text-[#A6432E]">
                          <Compass className="h-3 w-3" /> {post.category}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                {post.imageUrl && (
                  <div className="aspect-[16/9] w-full overflow-hidden bg-[#2B1D14]/5">
                    <img
                      src={post.imageUrl}
                      alt={post.title}
                      className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
                    />
                  </div>
                )}

                <div className="flex items-center justify-between border-t border-[#2B1D14]/10 p-5 text-sm text-[#2B1D14]/70 font-sans">
                  <div className="flex items-center gap-6">
                    <div className="flex items-center gap-1.5 text-rose-600">
                      <Heart className="h-4 w-4 fill-rose-600/20" />
                      <span>{post.likesCount || 0}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <MessageCircle className="h-4 w-4 text-[#C79A3E]" />
                      <span>{post.comments?.length || 0} {tr("تعليقات", "comments")}</span>
                    </div>
                  </div>
                </div>
              </article>
            ))
          )}
        </div>
      </div>

      {/* Modal: Edit User Profile */}
      {showProfileModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B1D14]/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-[2rem] border border-[#2B1D14]/10 bg-[#F1E7D5] p-6 sm:p-8 shadow-2xl">
            <div className="mb-6 flex items-center justify-between border-b border-[#2B1D14]/10 pb-4">
              <h2 className="font-heading text-xl font-bold text-[#2B1D14]">
                {tr("تعديل الملف الشخصي", "Edit profile")}
              </h2>
              <button
                onClick={() => setShowProfileModal(false)}
                className="rounded-full p-1 text-[#2B1D14]/60 hover:text-[#2B1D14]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-[#2B1D14]/70 mb-1">{tr("الاسم الكامل", "Full name")}</label>
                <input
                  placeholder={tr("الاسم الكامل", "Full name")}
                  className="w-full rounded-xl border border-[#2B1D14]/20 bg-white/80 px-4 py-2.5 text-sm text-[#2B1D14] focus:outline-none focus:ring-2 focus:ring-[#A6432E]"
                  value={profileForm.fullName}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, fullName: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#2B1D14]/70 mb-1">{tr("العنوان", "Address")}</label>
                <input
                  placeholder={tr("العنوان", "Address")}
                  className="w-full rounded-xl border border-[#2B1D14]/20 bg-white/80 px-4 py-2.5 text-sm text-[#2B1D14] focus:outline-none focus:ring-2 focus:ring-[#A6432E]"
                  value={profileForm.address}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, address: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#2B1D14]/70 mb-1">{tr("البريد الإلكتروني", "Email address")}</label>
                <input
                  placeholder={tr("البريد الإلكتروني", "Email address")}
                  className="w-full rounded-xl border border-[#2B1D14]/20 bg-white/80 px-4 py-2.5 text-sm text-[#2B1D14] focus:outline-none focus:ring-2 focus:ring-[#A6432E]"
                  value={profileForm.email}
                  onChange={(e) =>
                    setProfileForm({ ...profileForm, email: e.target.value })
                  }
                />
              </div>
              <Button
                onClick={() => updateProfileMutation.mutate(profileForm)}
                disabled={updateProfileMutation.isPending}
                className="w-full bg-[#A6432E] text-white hover:bg-[#A6432E]/90 mt-2"
              >
                {updateProfileMutation.isPending ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  tr("حفظ التغييرات", "Save changes")
                )}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Create/Edit Post */}
      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#2B1D14]/60 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-[2rem] border border-[#2B1D14]/10 bg-[#F1E7D5] p-6 sm:p-8 shadow-2xl">
            <div className="mb-6 flex items-center justify-between border-b border-[#2B1D14]/10 pb-4">
              <h2 className="font-heading text-xl font-bold text-[#2B1D14]">
                {isEditing ? t("تعديل المنشور") : tr("نشر قصة جديدة", "Publish a new story")}
              </h2>
              <button
                onClick={closeModal}
                className="rounded-full p-1 text-[#2B1D14]/60 hover:text-[#2B1D14]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                submitPostMutation.mutate();
              }}
              className="space-y-4"
            >
              <input
                required
                placeholder={tr("عنوان المنشور", "Post title")}
                className="w-full rounded-xl border border-[#2B1D14]/20 bg-white/80 px-4 py-2.5 text-sm text-[#2B1D14] focus:outline-none focus:ring-2 focus:ring-[#A6432E]"
                value={formData.title}
                onChange={(e) =>
                  setFormData({ ...formData, title: e.target.value })
                }
              />
              <PostImageUploader value={formData.imageUrl} onChange={(imageUrl) => setFormData({ ...formData, imageUrl })} />
              <input
                type="url"
                placeholder={t("أو ضع رابط صورة مباشر (اختياري)")}
                className="w-full rounded-xl border border-[#2B1D14]/20 bg-white/80 px-4 py-2.5 text-sm text-[#2B1D14]"
                value={formData.imageUrl.startsWith("/uploads/") ? "" : formData.imageUrl}
                onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  className="w-full rounded-xl border border-[#2B1D14]/20 bg-white/80 px-4 py-2.5 text-sm text-[#2B1D14] focus:outline-none focus:ring-2 focus:ring-[#A6432E]"
                  value={formData.regionId}
                  onChange={(e) =>
                    setFormData({ ...formData, regionId: e.target.value })
                  }
                >
                  <option value="">{t("اختر المحافظة (اختياري)")}</option>
                  {regionList.map((region) => (
                    <option key={region.id} value={region.id}>{localRegionName(region, language)}</option>
                  ))}
                </select>
                <select
                  className="w-full rounded-xl border border-[#2B1D14]/20 bg-white/80 px-4 py-2.5 text-sm text-[#2B1D14] focus:outline-none focus:ring-2 focus:ring-[#A6432E]"
                  value={formData.category}
                  onChange={(e) =>
                    setFormData({ ...formData, category: e.target.value })
                  }
                >
                  <option value="">{t("اختر الفئة (اختياري)")}</option>
                  {POST_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>{t(cat)}</option>
                  ))}
                </select>
              </div>
              <textarea
                required
                rows={4}
                placeholder={tr("محتوى القصة أو المنشور...", "Story or post content...")}
                className="w-full resize-none rounded-xl border border-[#2B1D14]/20 bg-white/80 px-4 py-2.5 text-sm text-[#2B1D14] focus:outline-none focus:ring-2 focus:ring-[#A6432E]"
                value={formData.content}
                onChange={(e) =>
                  setFormData({ ...formData, content: e.target.value })
                }
              />
              <Button
                type="submit"
                disabled={submitPostMutation.isPending}
                className="w-full bg-[#C79A3E] text-[#2B1D14] hover:bg-[#C79A3E]/90 font-bold"
              >
                {submitPostMutation.isPending ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : isEditing ? (
                  t("حفظ التعديلات")
                ) : (
                  tr("نشر القصة الآن", "Publish story now")
                )}
              </Button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

