import { useState } from "react";
import { Link } from "wouter";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { formatDistanceToNow } from "date-fns";
import { ar, enUS } from "date-fns/locale";
import { Bell, Heart, MessageCircle, UserPlus } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { apiClient } from "@/lib/apiClient";
import { useLanguage } from "@/lib/LanguageContext";
import type { NotificationDto, NotificationsResponse } from "@/types/dtos";

const COUNT_KEY = ["notifications", "unread-count"] as const;
const LIST_KEY = ["notifications", "list"] as const;

export function notificationLink(notification: NotificationDto): string {
  if (notification.type === "Follow") return `/profile/${encodeURIComponent(notification.actorId)}`;
  return notification.postId ? `/posts?post=${encodeURIComponent(notification.postId)}` : "/posts";
}

export function NotificationBell() {
  const { language, tr } = useLanguage();
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  const { data: unread } = useQuery<{ count: number }>({
    queryKey: COUNT_KEY,
    queryFn: async () => (await apiClient.get<{ count: number }>("/notifications/unread-count")).data,
    refetchInterval: 60_000,
    refetchIntervalInBackground: false,
    staleTime: 30_000,
  });

  const { data: list, isLoading } = useQuery<NotificationsResponse>({
    queryKey: LIST_KEY,
    queryFn: async () => (await apiClient.get<NotificationsResponse>("/notifications", { params: { pageSize: 15 } })).data,
    enabled: open,
  });

  const refresh = () => {
    void queryClient.invalidateQueries({ queryKey: ["notifications"] });
  };

  const markRead = useMutation({
    mutationFn: async (id: string) => { await apiClient.post(`/notifications/${id}/read`); },
    onSuccess: refresh,
  });

  const markAllRead = useMutation({
    mutationFn: async () => { await apiClient.post("/notifications/read-all"); },
    onSuccess: refresh,
  });

  const count = unread?.count ?? 0;
  const locale = language === "ar" ? ar : enUS;

  const describe = (notification: NotificationDto) => {
    const title = notification.postTitle ? `«${notification.postTitle}»` : tr("قصتك", "your story");
    switch (notification.type) {
      case "Like": return tr(`${notification.actorName} أعجب بقصتك ${title}`, `${notification.actorName} liked ${title}`);
      case "Comment": return tr(`${notification.actorName} علّق على قصتك ${title}`, `${notification.actorName} commented on ${title}`);
      default: return tr(`${notification.actorName} بدأ بمتابعتك`, `${notification.actorName} started following you`);
    }
  };

  const icon = (type: NotificationDto["type"]) =>
    type === "Like" ? <Heart className="h-4 w-4 text-[#A6432E]" /> : type === "Comment" ? <MessageCircle className="h-4 w-4 text-[#0F6E68]" /> : <UserPlus className="h-4 w-4 text-[#C79A3E]" />;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button
          type="button"
          className="relative flex h-9 w-9 items-center justify-center rounded-md text-[#F1E7D5]/80 hover:bg-[#F1E7D5]/10 hover:text-[#F1E7D5]"
          aria-label={count > 0 ? tr(`الإشعارات (${count} غير مقروء)`, `Notifications (${count} unread)`) : tr("الإشعارات", "Notifications")}
        >
          <Bell className="h-5 w-5" />
          {count > 0 && (
            <span className="absolute -end-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-[#A6432E] px-1 text-[10px] font-bold text-white">
              {count > 9 ? "9+" : count}
            </span>
          )}
        </button>
      </PopoverTrigger>
      <PopoverContent align="end" className="z-[2100] w-[min(92vw,22rem)] border-[#2B1D14]/15 bg-[#F1E7D5] p-0 text-[#2B1D14]">
        <div className="flex items-center justify-between border-b border-[#2B1D14]/10 px-4 py-3">
          <p className="font-heading font-bold">{tr("الإشعارات", "Notifications")}</p>
          {count > 0 && (
            <button type="button" onClick={() => markAllRead.mutate()} className="text-xs font-semibold text-[#A6432E] hover:underline">
              {tr("تعليم الكل كمقروء", "Mark all as read")}
            </button>
          )}
        </div>
        <div className="max-h-96 overflow-y-auto">
          {isLoading && <p className="p-4 text-sm text-[#2B1D14]/60">{tr("جاري التحميل...", "Loading...")}</p>}
          {list && list.items.length === 0 && <p className="p-6 text-center text-sm text-[#2B1D14]/60">{tr("لا توجد إشعارات بعد.", "No notifications yet.")}</p>}
          <ul>
            {list?.items.map((notification) => (
              <li key={notification.id}>
                <Link
                  href={notificationLink(notification)}
                  onClick={() => { if (!notification.isRead) markRead.mutate(notification.id); setOpen(false); }}
                  className={`flex items-start gap-3 border-b border-[#2B1D14]/5 px-4 py-3 text-sm hover:bg-white/60 ${notification.isRead ? "" : "bg-white/50"}`}
                >
                  <span className="mt-0.5">{icon(notification.type)}</span>
                  <span className="flex-1">
                    <span className={notification.isRead ? "" : "font-semibold"}>{describe(notification)}</span>
                    <span className="mt-0.5 block text-xs text-[#2B1D14]/50">
                      {formatDistanceToNow(new Date(notification.createdAt), { addSuffix: true, locale })}
                    </span>
                  </span>
                  {!notification.isRead && <span className="mt-1.5 h-2 w-2 rounded-full bg-[#A6432E]" aria-hidden />}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </PopoverContent>
    </Popover>
  );
}
