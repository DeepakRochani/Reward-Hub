import React, { useState } from "react";
import { Send, Bell, Sparkles, Users, User, Info, AlertTriangle, MessageSquare, Megaphone } from "lucide-react";

interface AdminNotificationCenterProps {
  usersList: any[];
  addToast: (msg: string, type: "success" | "error" | "info") => void;
}

export default function AdminNotificationCenter({ usersList, addToast }: AdminNotificationCenterProps) {
  const [targetType, setTargetType] = useState<"broadcast" | "individual">("broadcast");
  const [selectedUserId, setSelectedUserId] = useState("");
  const [title, setTitle] = useState("");
  const [message, setMessage] = useState("");
  const [type, setType] = useState("info"); // info, alert, warning
  const [sending, setSending] = useState(false);

  const getAuthHeaders = async () => {
    const user = (window as any).firebaseUser || null;
    if (!user) return {};
    const token = await user.getIdToken();
    return {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
  };

  const handleSendNotification = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !message) {
      addToast("Title and message body are required.", "error");
      return;
    }

    setSending(true);
    try {
      const headers = await getAuthHeaders();
      const endpoint =
        targetType === "broadcast"
          ? "/api/admin/notifications/broadcast"
          : "/api/admin/notifications/individual";

      const body =
        targetType === "broadcast"
          ? { title, message, type }
          : { userId: selectedUserId, title, message, type };

      const res = await fetch(endpoint, {
        method: "POST",
        headers,
        body: JSON.stringify(body),
      });

      const data = await res.json();

      if (res.ok) {
        addToast(
          targetType === "broadcast"
            ? `Successfully broadcasted alert to ${data.count || "all"} members.`
            : "Successfully dispatched individual alert.",
          "success"
        );
        setTitle("");
        setMessage("");
        setSelectedUserId("");
      } else {
        addToast("Failed to dispatch alert notification.", "error");
      }
    } catch (err: any) {
      addToast(err.message, "error");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
      {/* Configuration Form */}
      <div className="md:col-span-3">
        <form onSubmit={handleSendNotification} className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 space-y-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              <Megaphone className="w-4 h-4 text-purple-400" /> Dispatch Alerts Center
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Send custom push notification alerts instantly.</p>
          </div>

          <div className="space-y-3.5">
            {/* Target Type selector */}
            <div className="text-xs">
              <label className="block text-slate-500 mb-1.5 font-semibold uppercase">Destination Target</label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setTargetType("broadcast")}
                  className={`py-2 px-3.5 rounded-xl border font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    targetType === "broadcast"
                      ? "bg-purple-600/10 border-purple-500/30 text-purple-300"
                      : "bg-slate-950/40 border-white/5 text-slate-400 hover:text-slate-300"
                  }`}
                >
                  <Users className="w-4 h-4" />
                  Broadcast (All Users)
                </button>
                <button
                  type="button"
                  onClick={() => setTargetType("individual")}
                  className={`py-2 px-3.5 rounded-xl border font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                    targetType === "individual"
                      ? "bg-purple-600/10 border-purple-500/30 text-purple-300"
                      : "bg-slate-950/40 border-white/5 text-slate-400 hover:text-slate-300"
                  }`}
                >
                  <User className="w-4 h-4" />
                  Individual Target
                </button>
              </div>
            </div>

            {/* Individual user selection dropdown */}
            {targetType === "individual" && (
              <div className="text-xs animate-[fadeIn_0.2s_ease-out]">
                <label className="block text-slate-500 mb-1 font-semibold uppercase">Target User Account</label>
                <select
                  required
                  value={selectedUserId}
                  onChange={(e) => setSelectedUserId(e.target.value)}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-slate-300 focus:outline-none focus:ring-1 focus:ring-purple-500"
                >
                  <option value="">Select a user...</option>
                  {usersList.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name || "No name"} ({u.email}) - {u.balance} Coins
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Notification alert type/importance */}
            <div className="text-xs">
              <label className="block text-slate-500 mb-1 font-semibold uppercase">Alert Severity</label>
              <select
                value={type}
                onChange={(e) => setType(e.target.value)}
                className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-slate-300"
              >
                <option value="info">💬 Info (Standard message)</option>
                <option value="alert">🎉 Special Alert (Congratulate / Update)</option>
                <option value="warning">⚠️ Warning (Fraud warning / Notice)</option>
              </select>
            </div>

            {/* Title */}
            <div className="text-xs">
              <label className="block text-slate-500 mb-1 font-semibold uppercase">Alert Title</label>
              <input
                type="text"
                required
                placeholder="e.g. Server Maintenance Completed!"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white"
              />
            </div>

            {/* Message */}
            <div className="text-xs">
              <label className="block text-slate-500 mb-1 font-semibold uppercase">Message Body</label>
              <textarea
                required
                rows={4}
                placeholder="Type your message text here..."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white leading-relaxed"
              />
            </div>

            <button
              type="submit"
              disabled={sending}
              className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 text-white font-bold py-3 rounded-xl text-xs transition-all shadow-md shadow-purple-600/10 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              {sending ? "Sending alert..." : "Send Notification Now"}
            </button>
          </div>
        </form>
      </div>

      {/* Guide column */}
      <div className="md:col-span-2 space-y-4">
        <div className="bg-slate-900/20 border border-white/5 p-5 rounded-2xl space-y-3">
          <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-purple-400" /> Dispatch System Instructions
          </h4>
          <p className="text-xs text-slate-400 leading-relaxed">
            Dispatching notifications creates persistent alert payloads on the user's dashboard feed.
          </p>
          <ul className="text-[11px] text-slate-500 space-y-2 list-disc pl-4 leading-relaxed">
            <li><strong>Info Alerts</strong>: Best for system announcements, code updates or tutorial instructions.</li>
            <li><strong>Special Alerts</strong>: Best for coin credits, referral incentives or withdrawal approvals.</li>
            <li><strong>Warnings</strong>: Used for policy violation warnings, duplicate check-in notifications or ban risks.</li>
          </ul>
        </div>
      </div>
    </div>
  );
}
