import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Heart, MessageCircle, Trash2, Edit3, Send, PlusCircle, X, MapPin, Loader2 } from "lucide-react";
import { useAuth } from "@/lib/auth"; 
import { apiRequest } from "@/lib/queryClient"; // استيراد دالة الطلبات المركزية تبعك
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { jwtDecode } from "jwt-decode";

// --- 1. تعريف الـ Types ---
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

interface PostFormData {
  title: string;
  content: string;
  imageUrl: string;
  regionName: string;
}

export default function Posts() {
  const { token, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();

  // استخراج معلومات المستخدم الحالي من التوكن بأمان
  const decoded: any = token ? jwtDecode(token) : null;
  const currentUserId = decoded?.["http://schemas.microsoft.com/ws/2008/06/identity/claims/nameidentifier"] || decoded?.sub;
  const userRole = decoded?.["http://schemas.microsoft.com/ws/2008/06/identity/claims/role"] || decoded?.role;

  // States الخاصة بالـ UI فقط
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState<PostFormData>({ title: "", content: "", imageUrl: "", regionName: "" });
  const [commentInputs, setCommentInputs] = useState<{ [key: string]: string }>({});

  // 🌟 2. جلب البيانات بالاعتماد الكلي على الـ queryFn الافتراضي لملفك
  // المصفوفة تتحول تلقائياً داخل ملفك إلى "api/posts"
  const { data: posts = [], isLoading: postsLoading } = useQuery<PostDto[]>({
    queryKey: ["api", "posts"], 
  });

  // --- 3. العمليات (Mutations) باستخدام الـ apiRequest المركزي تبعك ---

  // أ) تفاعل الإعجاب (Toggle Like)
  const likeMutation = useMutation({
    mutationFn: async (postId: string) => {
      await apiRequest("POST", `api/posts/${postId}/like`);
    },
    // تحديث ذكي فوري لكاش الـ React Query (Optimistic UI)
    onMutate: async (postId) => {
      await queryClient.cancelQueries({ queryKey: ["api", "posts"] });
      const previousPosts = queryClient.getQueryData<PostDto[]>(["api", "posts"]);

      queryClient.setQueryData<PostDto[]>(["api", "posts"], (old) =>
        old?.map(p => p.id === postId ? {
          ...p,
          hasLiked: !p.hasLiked,
          likesCount: p.hasLiked ? p.likesCount - 1 : p.likesCount + 1
        } : p)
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
    }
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
    }
  });

  // ج) حذف منشور
  const deletePostMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `api/posts/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["api", "posts"] });
    }
  });

  // د) إضافة تعليق
  const commentMutation = useMutation({
    mutationFn: async ({ postId, text }: { postId: string, text: string }) => {
      await apiRequest("POST", `api/posts/${postId}/comments`, { text });
    },
    onSuccess: (_, variables) => {
      setCommentInputs(prev => ({ ...prev, [variables.postId]: "" }));
      queryClient.invalidateQueries({ queryKey: ["api", "posts"] });
    }
  });

  // هـ) حذف تعليق
  const deleteCommentMutation = useMutation({
    mutationFn: async ({ postId, commentId }: { postId: string, commentId: string }) => {
      await apiRequest("DELETE", `api/posts/${postId}/comments/${commentId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["api", "posts"] });
    }
  });

  // --- 4. اختصارات الـ UI والمودال ---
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

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-slate-950 py-12 px-4" dir="rtl">
      <div className="max-w-2xl mx-auto">
        
        {/* Header */}
        <div className="flex justify-between items-end mb-12">
          <div>
            <h1 className="text-4xl font-black text-slate-900 dark:text-white mb-2">اكتشف سوريا 🇸🇾</h1>
            <p className="text-slate-500 dark:text-slate-400 font-medium">عدسة المجتمع لنقل سحر المناطق السياحية.</p>
          </div>
          
          {(userRole === "Admin" || userRole === "Influencer") && (
            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => openModal()}
              className="bg-primary text-white px-6 py-3 rounded-2xl font-bold shadow-xl shadow-primary/20 flex items-center gap-2"
            >
              <PlusCircle size={20} />
              <span>نشر قصة</span>
            </motion.button>
          )}
        </div>

        {/* Posts Area */}
        {postsLoading ? (
          <div className="flex justify-center py-20"><Loader2 className="animate-spin text-primary w-10 h-10" /></div>
        ) : (
          <div className="space-y-10">
            <AnimatePresence>
              {posts.map((post) => (
                <motion.article
                  key={post.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  className="bg-white dark:bg-slate-900 rounded-[2.5rem] border border-slate-100 dark:border-slate-800 shadow-sm overflow-hidden"
                >
                  {/* Header البوست */}
                  <div className="p-6 flex justify-between items-center">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-primary border-2 border-white dark:border-slate-700 shadow-sm">
                        {post.authorName[0]}
                      </div>
                      <div>
                        <h3 className="font-bold text-slate-900 dark:text-white leading-none">{post.authorName}</h3>
                        <span className="text-[11px] text-slate-400 font-medium uppercase tracking-wider">{new Date(post.createdAt).toLocaleDateString('ar-SY')}</span>
                      </div>
                    </div>
                    {(post.authorId === currentUserId || userRole === "Admin") && (
                      <div className="flex gap-1">
                        <button onClick={() => openModal(post)} className="p-2 text-slate-400 hover:text-blue-500 transition-colors"><Edit3 size={18} /></button>
                        <button onClick={() => { if(window.confirm("حذف المنشور؟")) deletePostMutation.mutate(post.id) }} className="p-2 text-slate-400 hover:text-rose-500 transition-colors"><Trash2 size={18} /></button>
                      </div>
                    )}
                  </div>

                  {/* تفاصيل النص */}
                  <div className="px-6 pb-4">
                    <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-3">{post.title}</h2>
                    <p className="text-slate-600 dark:text-slate-400 leading-relaxed text-sm">{post.content}</p>
                    {post.regionName && (
                      <div className="flex items-center gap-1.5 text-primary text-xs font-bold mt-4 bg-primary/5 w-fit px-3 py-1 rounded-full">
                        <MapPin size={12} /> {post.regionName}
                      </div>
                    )}
                  </div>

                  {/* الصورة المعروضة */}
                  <div className="aspect-[16/10] overflow-hidden bg-slate-100 dark:bg-slate-800">
                    <img src={post.imageUrl} alt={post.title} className="w-full h-full object-cover hover:scale-105 transition-transform duration-700" />
                  </div>

                  {/* التفاعلات */}
                  <div className="p-6 border-t border-slate-50 dark:border-slate-800/50 flex items-center gap-8">
                    <button 
                      onClick={() => { if(isAuthenticated) likeMutation.mutate(post.id) }}
                      className={`flex items-center gap-2 font-bold transition-all ${post.hasLiked ? 'text-rose-500 scale-105' : 'text-slate-400 hover:text-rose-500'}`}
                    >
                      <Heart size={22} fill={post.hasLiked ? "currentColor" : "none"} />
                      <span>{post.likesCount}</span>
                    </button>
                    <div className="flex items-center gap-2 text-slate-400 font-bold">
                      <MessageCircle size={22} />
                      <span>{post.comments.length}</span>
                    </div>
                  </div>

                  {/* شجرة التعليقات */}
                  <div className="bg-slate-50/50 dark:bg-slate-800/30 p-6 space-y-4">
                    {post.comments.map(c => (
                      <div key={c.id} className="flex gap-3 items-start group">
                         <div className="w-8 h-8 rounded-full bg-white dark:bg-slate-700 flex items-center justify-center text-[10px] font-bold shadow-sm shrink-0 mt-1">{c.userName[0]}</div>
                         <div className="bg-white dark:bg-slate-800 rounded-2xl rounded-tr-none p-3 shadow-sm flex-1 relative">
                            <h4 className="text-[10px] font-black text-primary mb-1">{c.userName}</h4>
                            <p className="text-xs text-slate-600 dark:text-slate-400 leading-snug">{c.text}</p>
                            {(c.userId === currentUserId || post.authorId === currentUserId || userRole === "Admin") && (
                              <button onClick={() => deleteCommentMutation.mutate({ postId: post.id, commentId: c.id })} className="absolute -left-6 top-2 opacity-0 group-hover:opacity-100 text-slate-300 hover:text-rose-500 transition-all"><Trash2 size={12} /></button>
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
                          onChange={(e) => setCommentInputs(prev => ({ ...prev, [post.id]: e.target.value }))}
                          onKeyDown={(e) => e.key === 'Enter' && commentMutation.mutate({ postId: post.id, text: commentInputs[post.id] })}
                          className="flex-1 bg-white dark:bg-slate-800 border-none rounded-xl px-4 py-2 text-xs focus:ring-2 focus:ring-primary/20 dark:text-white"
                        />
                        <button onClick={() => commentMutation.mutate({ postId: post.id, text: commentInputs[post.id] })} className="bg-primary text-white p-2 rounded-xl shadow-lg shadow-primary/20"><Send size={18} className="rotate-180" /></button>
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
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md bg-slate-900/40">
              <motion.div 
                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 20 }}
                className="bg-white dark:bg-slate-900 w-full max-w-lg rounded-[2rem] p-8 shadow-2xl relative"
              >
                <button onClick={closeModal} className="absolute top-6 left-6 text-slate-400 hover:text-slate-900"><X size={24} /></button>
                <h2 className="text-2xl font-black text-slate-900 dark:text-white mb-8">{isEditing ? 'تعديل المنشور' : 'مشاركة مغامرة'}</h2>
                
                <form onSubmit={(e) => { e.preventDefault(); submitPostMutation.mutate(); }} className="space-y-5">
                  <input required placeholder="عنوان جذاب للمنشور..." className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl px-5 py-3 text-sm focus:ring-2 focus:ring-primary/20 dark:text-white" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
                  <div className="grid grid-cols-2 gap-4">
                    <input required placeholder="رابط الصورة..." className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl px-5 py-3 text-sm focus:ring-2 focus:ring-primary/20 dark:text-white" value={formData.imageUrl} onChange={e => setFormData({...formData, imageUrl: e.target.value})} />
                    <input placeholder="المحافظة (مثال: حلب)" className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl px-5 py-3 text-sm focus:ring-2 focus:ring-primary/20 dark:text-white" value={formData.regionName} onChange={e => setFormData({...formData, regionName: e.target.value})} />
                  </div>
                  <textarea required rows={4} placeholder="احكي لنا التفاصيل..." className="w-full bg-slate-50 dark:bg-slate-800 border-none rounded-2xl px-5 py-3 text-sm focus:ring-2 focus:ring-primary/20 dark:text-white resize-none" value={formData.content} onChange={e => setFormData({...formData, content: e.target.value})} />
                  
                  <button type="submit" disabled={submitPostMutation.isPending} className="w-full bg-primary text-white font-bold py-4 rounded-2xl shadow-xl shadow-primary/20 hover:opacity-90 transition-opacity flex justify-center items-center">
                    {submitPostMutation.isPending ? <Loader2 className="animate-spin w-5 h-5" /> : (isEditing ? 'حفظ التعديلات' : 'نشر الآن')}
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