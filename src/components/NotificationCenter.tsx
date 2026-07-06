import React, { useState, useEffect } from "react";
import { Bell, X, Check, Trash2, Coins, ArrowRight, ShieldCheck, Mail, Sparkles, Megaphone, Loader2, RefreshCw, AlertCircle, Inbox } from "lucide-react";

interface NotificationCenterProps {
  firebaseUser: any;
  onClose: () => void;
  addToast: (msg: string, type: "success" | "error" | "info") => void;
  onNotificationsCountUpdate?: (count: number) => void;
}

export default function NotificationCenter({
  firebaseUser,
  onClose,
  addToast,
  onNotificationsCountUpdate,
}: NotificationCenterProps) {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [filter, setFilter] = useState<"all" | "unread">("all");
  const [markingAll, setMarkingAll] = useState(false);

  const getAuthHeaders = async () => {
    if (!firebaseUser) return {};
    const token = await firebaseUser.getIdToken();
    return {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
  };

  const fetchNotifications = async () => {
    if (!firebaseUser) return;
    setLoading(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/notifications", { headers });
      if (res.ok) {
        const data = await res.json();
        setNotifications(data);
        
        // Notify parent of unread count
        const unreadCount = data.filter((n: any) => !n.isRead).length;
        if (onNotificationsCountUpdate) {
          onNotificationsCountUpdate(unreadCount);
        }
      }
    } catch (err) {
      console.error("Error loading notifications:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, [firebaseUser]);

  const handleMarkAllRead = async () => {
    if (notifications.filter(n => !n.isRead).length === 0) return;
    setMarkingAll(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/notifications/read", {
        method: "POST",
        headers,
      });
      if (res.ok) {
        setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
        if (onNotificationsCountUpdate) {
          onNotificationsCountUpdate(0);
        }
        addToast("All notifications marked as read.", "success");
      } else {
        addToast("Failed to update notifications.", "error");
      }
    } catch (err) {
      addToast("Network error marking read.", "error");
    } finally {
      setMarkingAll(false);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "earn":
        return (
          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-400">
            <Coins className="w-4 h-4" />
          </div>
        );
      case "withdrawal":
        return (
          <div className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/25 flex items-center justify-center text-purple-400">
            <Sparkles className="w-4 h-4" />
          </div>
        );
      case "admin":
      case "announcement":
        return (
          <div className="w-8 h-8 rounded-lg bg-amber-500/10 border border-amber-500/25 flex items-center justify-center text-amber-400">
            <Megaphone className="w-4 h-4" />
          </div>
        );
      default:
        return (
          <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/25 flex items-center justify-center text-blue-400">
            <Bell className="w-4 h-4" />
          </div>
        );
    }
  };

  const filteredNotifications = notifications.filter((n) => {
    if (filter === "unread") return !n.isRead;
    return true;
  });

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[120] flex items-center justify-center p-4 animate-fadeIn">
      <div className="w-full max-w-md bg-slate-900 border border-white/10 rounded-2xl p-5 shadow-2xl relative flex flex-col max-h-[80vh] overflow-hidden">
        
        {/* Header decoration bar */}
        <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-purple-600 via-pink-500 to-emerald-400"></div>

        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 bg-slate-800 hover:bg-slate-750 text-slate-400 hover:text-white rounded-lg transition-all cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header title */}
        <div className="pb-4 border-b border-white/5 space-y-1">
          <h3 className="font-display font-extrabold text-white text-base flex items-center gap-2">
            Notification Center <Bell className="w-4.5 h-4.5 text-purple-400" />
          </h3>
          <p className="text-[11px] text-slate-400">Check earnings updates, reward dispatches, and admin broadcasts</p>
        </div>

        {/* Actions bar (Mark read & Filter) */}
        <div className="flex justify-between items-center py-3 bg-slate-950 px-3 rounded-xl border border-white/5 mt-3">
          {/* Unread vs All filter tabs */}
          <div className="flex bg-slate-900 p-0.5 rounded-lg border border-white/5">
            <button
              onClick={() => setFilter("all")}
              className={`px-3 py-1 rounded-md text-[10px] font-bold cursor-pointer transition-all ${
                filter === "all" ? "bg-purple-600 text-white" : "text-slate-400"
              }`}
            >
              All ({notifications.length})
            </button>
            <button
              onClick={() => setFilter("unread")}
              className={`px-3 py-1 rounded-md text-[10px] font-bold cursor-pointer transition-all ${
                filter === "unread" ? "bg-purple-600 text-white" : "text-slate-400"
              }`}
            >
              Unread ({notifications.filter((n) => !n.isRead).length})
            </button>
          </div>

          {/* Mark all as read */}
          <button
            onClick={handleMarkAllRead}
            disabled={markingAll || notifications.filter((n) => !n.isRead).length === 0}
            className="text-[10px] font-bold text-purple-400 hover:text-purple-300 disabled:text-slate-600 flex items-center gap-1 cursor-pointer"
          >
            {markingAll ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Check className="w-3.5 h-3.5" />
            )}
            Mark all read
          </button>
        </div>

        {/* Scrollable Notifications list */}
        <div className="flex-1 overflow-y-auto py-3 space-y-2.5 min-h-[250px] max-h-[400px] scrollbar-thin">
          {loading ? (
            <div className="py-20 text-center flex flex-col items-center justify-center gap-3">
              <RefreshCw className="w-7 h-7 text-purple-400 animate-spin" />
              <p className="text-xs text-slate-500">Retrieving system ledger...</p>
            </div>
          ) : filteredNotifications.length === 0 ? (
            <div className="py-16 text-center border border-dashed border-white/5 rounded-xl bg-slate-900/10 space-y-2">
              <Inbox className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-slate-400 text-xs font-semibold">Your inbox is clear!</p>
              <p className="text-slate-600 text-[9px]">Platform announcements & activities show up here</p>
            </div>
          ) : (
            filteredNotifications.map((notif) => {
              const isUnread = !notif.isRead;
              return (
                <div
                  key={notif.id}
                  className={`p-3 rounded-xl border flex items-start gap-3.5 transition-all relative ${
                    isUnread
                      ? "bg-purple-950/10 border-purple-500/15"
                      : "bg-slate-900/40 border-white/5 opacity-80"
                  }`}
                >
                  {/* Unread glowing indicator */}
                  {isUnread && (
                    <span className="absolute top-3.5 right-3.5 w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse shadow-sm shadow-emerald-400/50"></span>
                  )}

                  {/* Icon */}
                  <div className="shrink-0">{getNotificationIcon(notif.type)}</div>

                  {/* Content body */}
                  <div className="space-y-1 min-w-0 pr-4">
                    <h4 className={`text-xs font-bold leading-normal ${isUnread ? "text-white" : "text-slate-300"}`}>
                      {notif.title}
                    </h4>
                    <p className="text-[10.5px] text-slate-400 leading-relaxed font-sans">{notif.message}</p>
                    <span className="text-[9px] font-mono text-slate-500 block">
                      {new Date(notif.createdAt).toLocaleDateString()} at {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer info label */}
        <div className="pt-3 border-t border-white/5 flex items-center justify-between text-[10px] font-mono text-slate-500">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Security Verified
          </span>
          <span>RewardHub System Feed</span>
        </div>

      </div>
    </div>
  );
}
