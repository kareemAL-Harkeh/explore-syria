import React, { useMemo, useState } from "react";
import { useRoute } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { jwtDecode } from "jwt-decode";
import { ArrowLeft, Edit3, Loader2, MapPin, MessageCircle, PlusCircle, Trash2, UserCircle2, X } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import { Link } from "wouter";

interface CommentDto {
  id: string;
  userId: string;
  userName: string;
  text: string;
  createdAt: string;
}

interface PostDto {
  id: string;
  title: string;
  content: string;
  imageUrl: string;
  authorId: string;
  authorName: string;
  regionName?: string;
  createdAt: string;
  likesCount: number;
  hasLiked: boolean;
  comments: CommentDto[];
}

interface ProfileUser {
  id: string;
  username: string;
  fullName: string;
  email: string;
  address: string;
  role: string;
  createdAt: string;
}

interface PostFormData {
  title: string;
  content: string;
  imageUrl: string;
  regionName: string;
}

interface ProfileFormData {
  fullName: string;
  address: string;
  email: string;
}

export default function InfluencerProfile() {
  const [match, params] = useRoute("/profile/:id");
  const profileId = params?.id;
  const { token, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  const decoded: any = token ? jwtDecode(token) : null;
  const currentUserId = decoded?.["http://schemas.microsoft.com/ws/2008/06/identity/claims/nameidentifier"] || decoded?.sub;
  const userRole = decoded?.["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] || decoded?.role;

  const [showModal, setShowModal] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<PostFormData>({ title: "", content: "", imageUrl: "", regionName: "" });
  const [profileForm, setProfileForm] = useState<ProfileFormData>({ fullName: "", address: "", email: "" });

  const { data: profileUser, isLoading: profileLoading } = useQuery<ProfileUser>({
    queryKey: ["api", "users", profileId],
    queryFn: async () => {
      const res = await apiRequest("GET", `/api/users/${profileId}`);
      return res.json();
    },
    enabled: Boolean(profileId),
  });

  const { data: posts = [], isLoading: postsLoading } = useQuery<PostDto[]>({
    queryKey: ["api", "posts"],
    queryFn: async () => {
      const res = await apiRequest("GET", "/api/posts");
      return res.json();
    },
  });

  const updateProfileMutation = useMutation({
    mutationFn: async () => {
      await apiRequest("PATCH", `api/users/${profileId}`, profileForm);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["api", "users", profileId] });
      setShowProfileModal(false);
    },
  });

  const resolvedProfileId = profileUser?.id ?? profileId;
  const profilePosts = useMemo(() => posts.filter((post) => post.authorId === resolvedProfileId), [posts, resolvedProfileId]);
  const isOwner = currentUserId === resolvedProfileId || userRole === "Admin";
  const canManage = isOwner || userRole === "Influencer";

  const submitPostMutation = useMutation({
    mutationFn: async () => {
      const method = isEditing ? "PUT" : "POST";
      const url = isEditing ? `api/posts/${editingId}` : "api/posts";
      await apiRequest(method, url, formData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["api", "posts"] });
      closeModal();
    }
  });

  const deletePostMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `api/posts/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["api", "posts"] });
    },
  });

  const openModal = (post?: PostDto) => {
    if (post) {
      setIsEditing(true);
      setEditingId(post.id);
      setFormData({ title: post.title, content: post.content, imageUrl: post.imageUrl, regionName: post.regionName || "" });
    } else {
      setIsEditing(false);
      setFormData({ title: "", content: "", imageUrl: "", regionName: "" });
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
    return <div className="min-h-screen flex items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  const isInfluencerProfile = profileUser?.role === "Influencer" || userRole === "Influencer";

  return (
    <div className="min-h-screen bg-slate-50/60 dark:bg-zinc-950/50 py-10 px-4" dir="rtl">
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="rounded-[2rem] border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
                <UserCircle2 className="h-10 w-10" />
              </div>
              <div>
                <h1 className="text-2xl font-black text-slate-900 dark:text-white">{profileUser?.fullName || profileUser?.username || "Influencer Profile"}</h1>
                <p className="text-sm text-muted-foreground">{profileUser?.email || "This profile belongs to an influencer"}</p>
                <div className="mt-2 inline-flex items-center rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold uppercase tracking-wide text-primary">{profileUser?.role || "Influencer"}</div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
              <p><strong>الموقع:</strong> {profileUser?.address || "غير محدد"}</p>
              <p><strong>تاريخ الانضمام:</strong> {profileUser ? new Date(profileUser.createdAt).toLocaleDateString("ar-SY") : "-"}</p>
              {isOwner && (
                <button onClick={openProfileModal} className="mt-3 inline-flex items-center gap-2 rounded-xl bg-primary px-3 py-2 text-xs font-semibold text-white">
                  <Edit3 className="h-3 w-3" /> تعديل المعلومات
                </button>
              )}
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-6 dark:border-slate-800">
            <div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-white">القصص المنشورة</h2>
              <p className="text-sm text-muted-foreground">عرض جميع المنشورات الخاصة بهذا المستخدم</p>
            </div>
            {(canManage || isInfluencerProfile) && (
              <button onClick={() => openModal()} className="inline-flex items-center gap-2 rounded-2xl bg-primary px-4 py-2 font-semibold text-white shadow-lg shadow-primary/20">
                <PlusCircle className="h-4 w-4" /> نشر منشور
              </button>
            )}
          </div>
        </div>

        <div className="space-y-6">
          {profilePosts.length === 0 ? (
            <div className="rounded-[2rem] border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500 dark:border-slate-800 dark:bg-slate-900">
              لا يوجد منشورات حالياً لهذا البروفايل.
            </div>
          ) : profilePosts.map((post) => (
            <article key={post.id} className="overflow-hidden rounded-[2rem] border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between p-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">{post.authorName[0]}</div>
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white">{post.authorName}</h3>
                    <p className="text-xs text-slate-400">{new Date(post.createdAt).toLocaleDateString("ar-SY")}</p>
                  </div>
                </div>
                {isOwner && (
                  <div className="flex gap-2">
                    <button onClick={() => openModal(post)} className="rounded-full p-2 text-slate-400 hover:text-primary"><Edit3 className="h-4 w-4" /></button>
                    <button onClick={() => { if (window.confirm("حذف المنشور؟")) deletePostMutation.mutate(post.id); }} className="rounded-full p-2 text-slate-400 hover:text-rose-500"><Trash2 className="h-4 w-4" /></button>
                  </div>
                )}
              </div>
              <div className="px-6 pb-4">
                <h2 className="text-xl font-black text-slate-900 dark:text-white">{post.title}</h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{post.content}</p>
                {post.regionName && <div className="mt-3 inline-flex items-center gap-1 rounded-full bg-primary/5 px-3 py-1 text-xs font-semibold text-primary"><MapPin className="h-3 w-3" /> {post.regionName}</div>}
              </div>
              <div className="aspect-[16/10] overflow-hidden bg-slate-100 dark:bg-slate-800">
                <img src={post.imageUrl} alt={post.title} className="h-full w-full object-cover" />
              </div>
              <div className="flex items-center gap-6 border-t border-slate-100 p-6 text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400">
                <div className="flex items-center gap-2"><MessageCircle className="h-4 w-4" /> {post.comments.length}</div>
              </div>
            </article>
          ))}
        </div>
      </div>

      {showProfileModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-[2rem] bg-white p-8 shadow-2xl dark:bg-slate-900">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-black text-slate-900 dark:text-white">تعديل الملف الشخصي</h2>
              <button onClick={() => setShowProfileModal(false)} className="rounded-full p-2 text-slate-400 hover:text-slate-900"><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-4">
              <input placeholder="الاسم الكامل" className="w-full rounded-2xl bg-slate-50 px-4 py-3 text-sm" value={profileForm.fullName} onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })} />
              <input placeholder="العنوان" className="w-full rounded-2xl bg-slate-50 px-4 py-3 text-sm" value={profileForm.address} onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })} />
              <input placeholder="البريد الإلكتروني" className="w-full rounded-2xl bg-slate-50 px-4 py-3 text-sm" value={profileForm.email} onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })} />
              <button onClick={() => updateProfileMutation.mutate()} disabled={updateProfileMutation.isPending} className="flex w-full items-center justify-center rounded-2xl bg-primary px-4 py-3 font-semibold text-white">
                {updateProfileMutation.isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : "حفظ التغييرات"}
              </button>
            </div>
          </div>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-sm">
          <div className="w-full max-w-lg rounded-[2rem] bg-white p-8 shadow-2xl dark:bg-slate-900">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-2xl font-black text-slate-900 dark:text-white">{isEditing ? "تعديل المنشور" : "نشر منشور جديد"}</h2>
              <button onClick={closeModal} className="rounded-full p-2 text-slate-400 hover:text-slate-900"><X className="h-5 w-5" /></button>
            </div>
            <form onSubmit={(e) => { e.preventDefault(); submitPostMutation.mutate(); }} className="space-y-4">
              <input required placeholder="عنوان المنشور" className="w-full rounded-2xl bg-slate-50 px-4 py-3 text-sm" value={formData.title} onChange={(e) => setFormData({ ...formData, title: e.target.value })} />
              <input required placeholder="رابط الصورة" className="w-full rounded-2xl bg-slate-50 px-4 py-3 text-sm" value={formData.imageUrl} onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })} />
              <input placeholder="اسم المنطقة" className="w-full rounded-2xl bg-slate-50 px-4 py-3 text-sm" value={formData.regionName} onChange={(e) => setFormData({ ...formData, regionName: e.target.value })} />
              <textarea required rows={4} placeholder="محتوى المنشور" className="w-full resize-none rounded-2xl bg-slate-50 px-4 py-3 text-sm" value={formData.content} onChange={(e) => setFormData({ ...formData, content: e.target.value })} />
              <button type="submit" disabled={submitPostMutation.isPending} className="flex w-full items-center justify-center rounded-2xl bg-primary px-4 py-3 font-semibold text-white">
                {submitPostMutation.isPending ? <Loader2 className="h-5 w-5 animate-spin" /> : (isEditing ? "حفظ التعديلات" : "نشر الآن")}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
