import React, { useState, useEffect } from "react";
import {
  Trophy,
  Coins,
  ShieldCheck,
  ShieldAlert,
  Search,
  Ban,
  TrendingUp,
  Settings,
  Plus,
  ToggleLeft,
  ToggleRight,
  UserCheck,
  AlertTriangle,
  Clipboard,
  Calendar,
  Sparkles,
  RefreshCw,
  Gift,
  Bell,
  CheckCircle2,
  XCircle,
  Clock,
  Briefcase,
  Tv,
  MessageSquare,
  Loader2,
} from "lucide-react";

// Import modular sub-components
import AdminDashboard from "./admin/AdminDashboard.tsx";
import AdminUserManagement from "./admin/AdminUserManagement.tsx";
import AdminRewardManagement from "./admin/AdminRewardManagement.tsx";
import AdminNotificationCenter from "./admin/AdminNotificationCenter.tsx";
import AdminSecurityPanel from "./admin/AdminSecurityPanel.tsx";
import AdminAdManagement from "./admin/AdminAdManagement.tsx";
import SuperAdminControlCenter from "./admin/SuperAdminControlCenter.tsx";
import AdminFeedbackPanel from "./admin/AdminFeedbackPanel.tsx";

interface AdminPanelProps {
  addToast: (msg: string, type: "success" | "error" | "info") => void;
  loading: boolean;
}

export default function AdminPanel({ addToast, loading: mainLoading }: AdminPanelProps) {
  // Master SaaS tab navigator
  const [adminTab, setAdminTab] = useState<"stats" | "users" | "rewards" | "withdrawals" | "notifications" | "settings" | "security" | "ads" | "support" | "super" | "feedback">("stats");

  // Telemetry states
  const [stats, setStats] = useState<any>(null);
  const [loadingStats, setLoadingStats] = useState(false);

  // Users lists
  const [usersList, setUsersList] = useState<any[]>([]);

  // Withdrawals states
  const [withdrawalsList, setWithdrawalsList] = useState<any[]>([]);
  const [selectedWithdrawal, setSelectedWithdrawal] = useState<any | null>(null);
  const [withdrawalActionId, setWithdrawalActionId] = useState<number | null>(null);
  const [withdrawalNotes, setWithdrawalNotes] = useState("");
  const [processingWithdrawal, setProcessingWithdrawal] = useState(false);

  // Helpdesk support tickets
  const [supportTicketsList, setSupportTicketsList] = useState<any[]>([]);
  const [selectedTicket, setSelectedTicket] = useState<any | null>(null);
  const [updatingTicketStatus, setUpdatingTicketStatus] = useState(false);
  const [adminRepliesList, setAdminRepliesList] = useState<any[]>([]);
  const [loadingAdminReplies, setLoadingAdminReplies] = useState(false);
  const [adminReplyText, setAdminReplyText] = useState("");
  const [sendingAdminReply, setSendingAdminReply] = useState(false);

  // Settings states
  const [settingsForm, setSettingsForm] = useState({
    min_withdrawal_coins: "1000",
    coins_per_rupee: "100",
    daily_bonus_coins: "50",
    ad_payout_short: "10",
    ad_payout_standard: "25",
    ad_payout_premium: "60",
    referral_bonus_coins: "100",
  });
  const [savingSettings, setSavingSettings] = useState(false);

  // Security IP & cloned logs
  const [fraudLogsList, setFraudLogsList] = useState<any[]>([]);

  // Helpers to fetch token and headers
  const getAuthHeaders = async () => {
    const user = (window as any).firebaseUser || null;
    if (!user) return {};
    const token = await user.getIdToken();
    return {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
  };

  // State loader functions
  const loadStats = async () => {
    setLoadingStats(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/stats", { headers });
      const data = await res.json();
      if (res.ok) setStats(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingStats(false);
    }
  };

  const loadUsers = async () => {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/users", { headers });
      const data = await res.json();
      if (res.ok) setUsersList(data);
    } catch (e) {
      console.error(e);
    }
  };

  const loadWithdrawals = async () => {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/withdrawals", { headers });
      const data = await res.json();
      if (res.ok) setWithdrawalsList(data);
    } catch (e) {
      console.error(e);
    }
  };

  const loadFraudLogs = async () => {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/fraud-logs", { headers });
      const data = await res.json();
      if (res.ok) setFraudLogsList(data);
    } catch (e) {
      console.error(e);
    }
  };

  const loadSupportTickets = async () => {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/support/tickets", { headers });
      const data = await res.json();
      if (res.ok) setSupportTicketsList(data);
    } catch (e) {
      console.error("Failed to load support tickets:", e);
    }
  };

  const loadAdminReplies = async (ticketId: number) => {
    setLoadingAdminReplies(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/support/tickets/${ticketId}/replies`, { headers });
      const data = await res.json();
      if (res.ok) {
        setAdminRepliesList(data);
      }
    } catch (e) {
      console.error("Failed to load replies:", e);
    } finally {
      setLoadingAdminReplies(false);
    }
  };

  const handleSendAdminReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminReplyText.trim() || !selectedTicket) return;
    setSendingAdminReply(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/support/tickets/${selectedTicket.id}/reply`, {
        method: "POST",
        headers,
        body: JSON.stringify({ message: adminReplyText.trim() }),
      });
      if (res.ok) {
        setAdminReplyText("");
        addToast("Reply sent to user successfully.", "success");
        await loadAdminReplies(selectedTicket.id);
      } else {
        addToast("Failed to send reply.", "error");
      }
    } catch (e) {
      addToast("Network error sending reply.", "error");
    } finally {
      setSendingAdminReply(false);
    }
  };

  const loadSettings = async () => {
    try {
      const res = await fetch("/api/settings");
      const data = await res.json();
      if (res.ok) {
        setSettingsForm({
          min_withdrawal_coins: String(data.min_withdrawal_coins || "1000"),
          coins_per_rupee: String(data.coins_per_rupee || "100"),
          daily_bonus_coins: String(data.daily_bonus_coins || "50"),
          ad_payout_short: String(data.ad_payout_short || "10"),
          ad_payout_standard: String(data.ad_payout_standard || "25"),
          ad_payout_premium: String(data.ad_payout_premium || "60"),
          referral_bonus_coins: String(data.referral_bonus_coins || "100"),
        });
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Combined fetch of elements
  const triggerMasterLoad = () => {
    loadStats();
    loadUsers();
    loadWithdrawals();
    loadSettings();
    loadFraudLogs();
    loadSupportTickets();
  };

  useEffect(() => {
    triggerMasterLoad();
  }, [adminTab]);

  // Handle Cashout Approval or Rejection
  const handleProcessWithdrawal = async (status: "approved" | "rejected") => {
    if (!withdrawalActionId) return;
    setProcessingWithdrawal(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/withdrawals/${withdrawalActionId}`, {
        method: "POST",
        headers,
        body: JSON.stringify({
          status,
          adminNotes: withdrawalNotes,
        }),
      });

      if (res.ok) {
        addToast(`Withdrawal application successfully marked as ${status.toUpperCase()}!`, "success");
        setWithdrawalActionId(null);
        setSelectedWithdrawal(null);
        setWithdrawalNotes("");
        loadWithdrawals();
        loadStats();
      } else {
        addToast("Failed to process cashout request status.", "error");
      }
    } catch (err: any) {
      addToast(err.message, "error");
    } finally {
      setProcessingWithdrawal(false);
    }
  };

  // Save Settings multipliers coefficients
  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers,
        body: JSON.stringify({
          settings: {
            min_withdrawal_coins: parseInt(settingsForm.min_withdrawal_coins),
            coins_per_rupee: parseInt(settingsForm.coins_per_rupee),
            daily_bonus_coins: parseInt(settingsForm.daily_bonus_coins),
            ad_payout_short: parseInt(settingsForm.ad_payout_short),
            ad_payout_standard: parseInt(settingsForm.ad_payout_standard),
            ad_payout_premium: parseInt(settingsForm.ad_payout_premium),
            referral_bonus_coins: parseInt(settingsForm.referral_bonus_coins),
          },
        }),
      });

      if (res.ok) {
        addToast("Global application coefficients saved successfully!", "success");
        loadSettings();
      } else {
        addToast("Settings modification failed.", "error");
      }
    } catch (err: any) {
      addToast(err.message, "error");
    } finally {
      setSavingSettings(false);
    }
  };

  return (
    <div className="flex flex-col space-y-6">
      {/* Top Header Row Panel */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/5 pb-4.5">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1 bg-purple-600/10 border border-purple-500/20 text-purple-400 rounded-lg">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <h1 className="text-xl font-extrabold text-white font-display tracking-tight">Admin Operations Workspace</h1>
          </div>
          <p className="text-xs text-slate-400">Moderator permissions center and game mechanics control terminal.</p>
        </div>

        {/* Security indicator badge */}
        <div className="flex items-center gap-1.5 bg-slate-900/40 border border-white/5 py-1 px-3 rounded-full text-[10px] font-mono text-slate-400">
          <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-ping"></span>
          <span>Root Security: Authorized</span>
        </div>
      </div>

      {/* Main SaaS Dashboard Container Layout: Responsive Sidebar Navigation */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
        {/* Responsive Sidebar Navigation */}
        <div className="md:col-span-3 flex md:flex-col gap-1.5 overflow-x-auto md:overflow-x-visible py-1 pb-3 md:pb-0 border-b md:border-b-0 md:border-r border-white/5 pr-0 md:pr-4">
          {[
            { key: "stats", label: "Dashboard", icon: <TrendingUp className="w-4 h-4" /> },
            { key: "super", label: "Super Admin Control", icon: <ShieldCheck className="w-4 h-4 text-purple-400" /> },
            { key: "users", label: "User Accounts", icon: <UserCheck className="w-4 h-4" /> },
            { key: "rewards", label: "Reward Catalog", icon: <Gift className="w-4 h-4" /> },
            { key: "withdrawals", label: "Verify Cashouts", icon: <Briefcase className="w-4 h-4" /> },
            { key: "notifications", label: "Alert Dispatches", icon: <Bell className="w-4 h-4" /> },
            { key: "settings", label: "Coefficients", icon: <Settings className="w-4 h-4" /> },
            { key: "ads", label: "Ad Management", icon: <Tv className="w-4 h-4" /> },
            { key: "security", label: "Security & Audits", icon: <ShieldAlert className="w-4 h-4" /> },
            { key: "support", label: "Helpdesk Tickets", icon: <MessageSquare className="w-4 h-4" /> },
            { key: "feedback", label: "Feedback & Requests", icon: <MessageSquare className="w-4 h-4 text-purple-400" /> },
          ].map((item) => (
            <button
              key={item.key}
              onClick={() => setAdminTab(item.key as any)}
              className={`flex items-center gap-2 px-3.5 py-2.5 rounded-xl text-xs font-semibold cursor-pointer whitespace-nowrap transition-all w-full justify-start ${
                adminTab === item.key
                  ? "bg-purple-600 text-white shadow-lg shadow-purple-600/15"
                  : "bg-transparent text-slate-400 hover:bg-slate-900/30 hover:text-white"
              }`}
            >
              {item.icon}
              <span>{item.label}</span>
              {item.key === "withdrawals" && withdrawalsList.filter(w => w.status === "pending").length > 0 && (
                <span className="ml-auto bg-red-500 text-white text-[9px] font-extrabold font-mono px-2 py-0.5 rounded-full animate-pulse">
                  {withdrawalsList.filter(w => w.status === "pending").length}
                </span>
              )}
              {item.key === "support" && supportTicketsList.filter(t => t.status === "pending").length > 0 && (
                <span className="ml-auto bg-emerald-500 text-white text-[9px] font-extrabold font-mono px-2 py-0.5 rounded-full animate-pulse">
                  {supportTicketsList.filter(t => t.status === "pending").length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Dynamic Viewport Panel on the right */}
        <div className="md:col-span-9 animate-[fadeIn_0.25s_ease-out]">
          {/* 1. Dashboard Tab */}
          {adminTab === "stats" && (
            <AdminDashboard
              stats={stats}
              onRefresh={loadStats}
              loading={loadingStats}
            />
          )}

          {/* Super Admin Control Center Tab */}
          {adminTab === "super" && (
            <SuperAdminControlCenter addToast={addToast} />
          )}

          {/* 2. User Accounts Management Tab */}
          {adminTab === "users" && (
            <AdminUserManagement
              usersList={usersList}
              addToast={addToast}
              onRefresh={loadUsers}
            />
          )}

          {/* 3. Reward Catalog CRUD management */}
          {adminTab === "rewards" && (
            <AdminRewardManagement
              addToast={addToast}
            />
          )}

          {/* 4. Verify Cashouts / Withdrawals list */}
          {adminTab === "withdrawals" && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between gap-4 bg-slate-900/40 border border-white/5 p-4 rounded-2xl">
                <div>
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <Briefcase className="w-5 h-5 text-purple-400" /> Cashout Ledger Verification
                  </h2>
                  <p className="text-xs text-slate-400">Review, approve, and verify member instant transfer claims.</p>
                </div>
                <button
                  onClick={loadWithdrawals}
                  className="flex items-center gap-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold py-1.5 px-3.5 rounded-xl transition-all border border-white/5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Reload Requests
                </button>
              </div>

              {/* Grid split: Left is requests, right is active decision card */}
              <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                {/* Requests table column */}
                <div className="lg:col-span-3 bg-slate-900/20 border border-white/5 rounded-2xl p-3 max-h-[460px] overflow-y-auto space-y-2 pr-1.5">
                  {withdrawalsList.length === 0 ? (
                    <div className="text-center py-12 text-slate-500 text-xs">
                      No withdrawal requests placed yet.
                    </div>
                  ) : (
                    withdrawalsList.map((w) => (
                      <div
                        key={w.id}
                        onClick={() => {
                          setSelectedWithdrawal(w);
                          setWithdrawalActionId(w.id);
                          setWithdrawalNotes(w.adminNotes || "");
                        }}
                        className={`p-3.5 rounded-xl border transition-all cursor-pointer flex justify-between items-center text-xs ${
                          selectedWithdrawal && selectedWithdrawal.id === w.id
                            ? "bg-purple-900/20 border-purple-500/30"
                            : "bg-slate-950/40 border-white/5 hover:border-white/10"
                        }`}
                      >
                        <div className="space-y-1 truncate pr-2">
                          <h4 className="font-bold text-white truncate max-w-[150px]">
                            {w.userName || "No Name"}
                          </h4>
                          <p className="text-[10px] text-slate-500 truncate font-mono">UPI: {w.paymentDetails || "None"}</p>
                        </div>
                        <div className="text-right font-mono shrink-0">
                          <div className="text-emerald-400 font-extrabold font-mono">₹{w.amountCash}</div>
                          <div className="text-[10px] text-slate-500 mt-1 flex items-center justify-end gap-1 font-sans">
                            {w.status === "pending" && (
                              <span className="text-yellow-400 flex items-center gap-0.5">
                                <Clock className="w-3 h-3" /> Pending
                              </span>
                            )}
                            {w.status === "approved" && (
                              <span className="text-emerald-500 flex items-center gap-0.5">
                                <CheckCircle2 className="w-3 h-3" /> Approved
                              </span>
                            )}
                            {w.status === "rejected" && (
                              <span className="text-red-500 flex items-center gap-0.5">
                                <XCircle className="w-3 h-3" /> Rejected
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Cashout decision form details card */}
                <div className="lg:col-span-2">
                  {!selectedWithdrawal ? (
                    <div className="bg-slate-900/20 border border-white/5 border-dashed rounded-2xl p-10 text-center flex flex-col items-center justify-center space-y-4 h-full shadow-inner">
                      <div className="w-11 h-11 bg-purple-500/5 rounded-2xl flex items-center justify-center border border-purple-500/10 text-purple-400 animate-pulse">
                        <Briefcase className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white uppercase tracking-wider">Review Cashouts</h4>
                        <p className="text-[10px] text-slate-500 max-w-xs mt-1">Select a cashout record from the ledger list to authorize transfers or issue rejections.</p>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 space-y-4 shadow-lg">
                      <div className="border-b border-white/5 pb-3">
                        <h3 className="font-bold text-sm text-white">Review Request #{selectedWithdrawal.id}</h3>
                        <p className="text-[10px] text-slate-500 font-mono mt-0.5">{new Date(selectedWithdrawal.createdAt).toLocaleString()}</p>
                      </div>

                      <div className="space-y-3.5 text-xs">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Requestor Name</span>
                          <span className="text-white font-bold">{selectedWithdrawal.userName || "Unknown"}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Email address</span>
                          <span className="text-slate-300 font-mono text-[10px]">{selectedWithdrawal.userEmail || "None"}</span>
                        </div>
                        <div className="flex justify-between border-t border-white/5 pt-2">
                          <span className="text-slate-400 font-semibold">Coins Redeemed</span>
                          <span className="text-yellow-400 font-mono font-extrabold">{selectedWithdrawal.amountCoins.toLocaleString()} c</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400 font-semibold">Rupee Payout</span>
                          <span className="text-emerald-400 font-mono font-extrabold">₹{selectedWithdrawal.amountCash}</span>
                        </div>
                        <div className="border-t border-white/5 pt-2">
                          <label className="block text-slate-500 mb-1 font-semibold uppercase text-[9px]">UPI Payment Address / Handle</label>
                          <div className="bg-slate-950 border border-white/5 rounded-xl p-2.5 font-mono text-purple-300 text-[10px] break-all select-all">
                            {selectedWithdrawal.paymentDetails || "No address details available."}
                          </div>
                        </div>
                      </div>

                      {/* Notes & Approval Buttons */}
                      {selectedWithdrawal.status === "pending" ? (
                        <div className="space-y-3 border-t border-white/5 pt-3 animate-[fadeIn_0.2s_ease-out]">
                          <div className="text-xs">
                            <label className="block text-slate-400 mb-1 font-semibold">Administrator internal notes</label>
                            <input
                              type="text"
                              placeholder="Transaction ref #, reason, or logs..."
                              value={withdrawalNotes}
                              onChange={(e) => setWithdrawalNotes(e.target.value)}
                              className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                            <button
                              type="button"
                              onClick={() => handleProcessWithdrawal("rejected")}
                              disabled={processingWithdrawal}
                              className="py-2.5 bg-red-950/20 border border-red-500/15 hover:bg-red-500 text-red-400 hover:text-slate-950 font-bold rounded-xl transition-all cursor-pointer"
                            >
                              Reject Cashout
                            </button>
                            <button
                              type="button"
                              onClick={() => handleProcessWithdrawal("approved")}
                              disabled={processingWithdrawal}
                              className="py-2.5 bg-emerald-950/20 border border-emerald-500/15 hover:bg-emerald-500 text-emerald-400 hover:text-slate-950 font-bold rounded-xl transition-all cursor-pointer"
                            >
                              Approve Transfer
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div className="border-t border-white/5 pt-3.5 space-y-2.5 text-xs text-slate-500">
                          <div className="flex items-center gap-1.5 justify-center">
                            {selectedWithdrawal.status === "approved" ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                            ) : (
                              <XCircle className="w-4 h-4 text-red-400" />
                            )}
                            <span className="font-semibold uppercase text-[10px]">
                              Marked as {selectedWithdrawal.status.toUpperCase()}
                            </span>
                          </div>
                          {selectedWithdrawal.adminNotes && (
                            <p className="p-2.5 bg-slate-950/40 border border-white/5 rounded-xl font-mono text-[10px] text-slate-400">
                              Notes: {selectedWithdrawal.adminNotes}
                            </p>
                          )}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 5. Dispatch Alerts Center Tab */}
          {adminTab === "notifications" && (
            <AdminNotificationCenter
              usersList={usersList}
              addToast={addToast}
            />
          )}

          {/* 6. Coefficients / Core Settings Panel */}
          {adminTab === "settings" && (
            <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 space-y-5">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <Settings className="w-4 h-4 text-purple-400 animate-spin" /> Configure Game Multipliers
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">Tune instant ad rewards, referral credit, and exchange ratios.</p>
              </div>

              <form onSubmit={handleSaveSettings} className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 mb-1 font-semibold">Minimum Withdrawal Coins</label>
                    <input
                      type="number"
                      required
                      value={settingsForm.min_withdrawal_coins}
                      onChange={(e) => setSettingsForm({ ...settingsForm, min_withdrawal_coins: e.target.value })}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1 font-semibold">Coins Per Rupee Exchange Rate</label>
                    <input
                      type="number"
                      required
                      value={settingsForm.coins_per_rupee}
                      onChange={(e) => setSettingsForm({ ...settingsForm, coins_per_rupee: e.target.value })}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-4">
                  <div>
                    <label className="block text-slate-400 mb-1 font-semibold">Daily Check-In Claim (Coins)</label>
                    <input
                      type="number"
                      required
                      value={settingsForm.daily_bonus_coins}
                      onChange={(e) => setSettingsForm({ ...settingsForm, daily_bonus_coins: e.target.value })}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1 font-semibold">Referral Invitation Bonus (Coins)</label>
                    <input
                      type="number"
                      required
                      value={settingsForm.referral_bonus_coins}
                      onChange={(e) => setSettingsForm({ ...settingsForm, referral_bonus_coins: e.target.value })}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 border-t border-white/5 pt-4">
                  <div>
                    <label className="block text-slate-400 mb-1 font-semibold">Short Video Payout</label>
                    <input
                      type="number"
                      required
                      value={settingsForm.ad_payout_short}
                      onChange={(e) => setSettingsForm({ ...settingsForm, ad_payout_short: e.target.value })}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white font-mono text-center"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1 font-semibold">Standard Video Payout</label>
                    <input
                      type="number"
                      required
                      value={settingsForm.ad_payout_standard}
                      onChange={(e) => setSettingsForm({ ...settingsForm, ad_payout_standard: e.target.value })}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white font-mono text-center"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1 font-semibold">Premium Video Payout</label>
                    <input
                      type="number"
                      required
                      value={settingsForm.ad_payout_premium}
                      onChange={(e) => setSettingsForm({ ...settingsForm, ad_payout_premium: e.target.value })}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white font-mono text-center"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingSettings}
                  className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 text-white font-bold py-3 rounded-xl mt-2 transition-all shadow-md shadow-purple-600/10 flex items-center justify-center gap-1 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${savingSettings ? "animate-spin" : ""}`} />
                  {savingSettings ? "Saving coefficients..." : "Save Game Coefficients"}
                </button>
              </form>
            </div>
          )}
          
          {/* Ad Management Module */}
          {adminTab === "ads" && (
            <AdminAdManagement
              addToast={addToast}
            />
          )}

          {/* 7. Security logs & administrative trails audit */}
          {adminTab === "security" && (
            <AdminSecurityPanel
              fraudLogsList={fraudLogsList}
              addToast={addToast}
            />
          )}

          {/* 8. Helpdesk Support Tickets Audit Tab */}
          {adminTab === "support" && (
            <div className="space-y-6">
              <div className="flex flex-col sm:flex-row justify-between gap-4 bg-slate-900/40 border border-white/5 p-4 rounded-2xl">
                <div>
                  <h2 className="text-lg font-bold text-white flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-purple-400" /> Helpdesk Ticket Ledger
                  </h2>
                  <p className="text-xs text-slate-400">Review and resolve support tickets submitted by users and guests.</p>
                </div>
                <button
                  onClick={loadSupportTickets}
                  className="flex items-center gap-1 bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold py-1.5 px-3.5 rounded-xl transition-all border border-white/5 cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Reload Tickets
                </button>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
                {/* Tickets list panel */}
                <div className="lg:col-span-3 bg-slate-900/20 border border-white/5 rounded-2xl p-3 max-h-[500px] overflow-y-auto space-y-2 pr-1.5 animate-[fadeIn_0.2s_ease-out]">
                  {supportTicketsList.length === 0 ? (
                    <div className="text-center py-12 text-slate-500 text-xs">
                      No support tickets recorded.
                    </div>
                  ) : (
                    supportTicketsList.map((ticket) => (
                      <div
                        key={ticket.id}
                        onClick={() => {
                          setSelectedTicket(ticket);
                          loadAdminReplies(ticket.id);
                        }}
                        className={`p-3.5 rounded-xl border transition-all cursor-pointer flex justify-between items-start text-xs ${
                          selectedTicket && selectedTicket.id === ticket.id
                            ? "bg-purple-900/20 border-purple-500/30"
                            : "bg-slate-950/40 border-white/5 hover:border-white/10"
                        }`}
                      >
                        <div className="space-y-1 truncate pr-2">
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-white truncate max-w-[150px]">
                              {ticket.name}
                            </span>
                            {ticket.priority === "high" && (
                              <span className="bg-red-500/15 text-red-400 text-[9px] font-bold px-1.5 py-0.5 rounded uppercase">
                                High
                              </span>
                            )}
                          </div>
                          <p className="text-slate-300 font-semibold truncate max-w-[200px]">{ticket.subject}</p>
                          <p className="text-[10px] text-slate-500 truncate">{ticket.email}</p>
                        </div>

                        <div className="text-right shrink-0">
                          <span className={`inline-block text-[9px] font-bold px-2 py-0.5 rounded-full uppercase ${
                            ticket.status === "resolved"
                              ? "bg-emerald-500/15 text-emerald-400"
                              : ticket.status === "closed"
                              ? "bg-slate-800 text-slate-400"
                              : "bg-yellow-500/15 text-yellow-400 animate-pulse"
                          }`}>
                            {ticket.status}
                          </span>
                          <p className="text-[9px] text-slate-500 mt-2 font-mono">
                            {new Date(ticket.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>

                {/* Details sidepanel card */}
                <div className="lg:col-span-2">
                  {!selectedTicket ? (
                    <div className="bg-slate-900/20 border border-white/5 border-dashed rounded-2xl p-10 text-center flex flex-col items-center justify-center space-y-4 h-[350px] shadow-inner">
                      <div className="w-11 h-11 bg-purple-500/5 rounded-2xl flex items-center justify-center border border-purple-500/10 text-purple-400 animate-pulse">
                        <MessageSquare className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white uppercase tracking-wider">Inspect Tickets</h4>
                        <p className="text-[10px] text-slate-500 max-w-xs mt-1">Select a ticket from the ledger to view correspondence history, prioritize responses, and update resolution states.</p>
                      </div>
                    </div>
                  ) : (
                    <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 space-y-4 shadow-lg animate-[fadeIn_0.25s_ease-out]">
                      <div className="border-b border-white/5 pb-3">
                        <span className="text-[10px] bg-purple-600/15 text-purple-400 border border-purple-500/20 px-2 py-0.5 rounded font-mono font-bold">
                          TICKET #{selectedTicket.id}
                        </span>
                        <h3 className="font-bold text-sm text-white mt-2">{selectedTicket.subject}</h3>
                        <p className="text-[10px] text-slate-500 font-mono mt-0.5">Submitted: {new Date(selectedTicket.createdAt).toLocaleString()}</p>
                      </div>

                      <div className="space-y-3.5 text-xs">
                        <div className="flex justify-between">
                          <span className="text-slate-400">Sender Name</span>
                          <span className="text-white font-bold">{selectedTicket.name}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-slate-400">Email Address</span>
                          <span className="text-slate-300 font-mono text-[10px]">{selectedTicket.email}</span>
                        </div>
                        {selectedTicket.telegram && (
                          <div className="flex justify-between">
                            <span className="text-slate-400 font-semibold">Telegram</span>
                            <span className="text-purple-400 font-mono font-bold">{selectedTicket.telegram}</span>
                          </div>
                        )}
                        <div className="flex justify-between">
                          <span className="text-slate-400 font-semibold">Priority</span>
                          <span className={`font-bold capitalize ${selectedTicket.priority === "high" ? "text-red-400" : "text-slate-300"}`}>
                            {selectedTicket.priority}
                          </span>
                        </div>

                        <div className="border-t border-white/5 pt-3.5">
                          <label className="block text-slate-500 mb-1 font-semibold uppercase text-[9px]">User Message</label>
                          <div className="bg-slate-950 border border-white/5 rounded-xl p-3.5 font-sans text-slate-200 text-xs whitespace-pre-wrap leading-relaxed max-h-[150px] overflow-y-auto">
                            {selectedTicket.message}
                          </div>
                        </div>
                      </div>

                      {/* Ticket Status Resolution buttons */}
                      <div className="space-y-3 border-t border-white/5 pt-3">
                        <label className="block text-slate-400 mb-1 font-semibold text-xs">Update Resolution Status</label>
                        <div className="grid grid-cols-3 gap-1.5 text-xs">
                          <button
                            type="button"
                            onClick={async () => {
                              setUpdatingTicketStatus(true);
                              try {
                                const headers = await getAuthHeaders();
                                const res = await fetch(`/api/admin/support/tickets/${selectedTicket.id}`, {
                                  method: "POST",
                                  headers,
                                  body: JSON.stringify({ status: "pending" }),
                                });
                                if (res.ok) {
                                  addToast("Ticket status updated to pending.", "info");
                                  const updated = { ...selectedTicket, status: "pending" };
                                  setSelectedTicket(updated);
                                  loadSupportTickets();
                                }
                              } catch (e) {
                                console.error(e);
                              } finally {
                                setUpdatingTicketStatus(false);
                              }
                            }}
                            disabled={updatingTicketStatus}
                            className={`py-1.5 font-bold rounded-lg border transition-all cursor-pointer ${
                              selectedTicket.status === "pending"
                                ? "bg-yellow-500 text-slate-950 border-yellow-400 shadow-md"
                                : "bg-transparent border-white/5 text-slate-400 hover:border-yellow-500/25 hover:text-yellow-400"
                            }`}
                          >
                            Pending
                          </button>

                          <button
                            type="button"
                            onClick={async () => {
                              setUpdatingTicketStatus(true);
                              try {
                                const headers = await getAuthHeaders();
                                const res = await fetch(`/api/admin/support/tickets/${selectedTicket.id}`, {
                                  method: "POST",
                                  headers,
                                  body: JSON.stringify({ status: "resolved" }),
                                });
                                if (res.ok) {
                                  addToast("Ticket successfully resolved!", "success");
                                  const updated = { ...selectedTicket, status: "resolved" };
                                  setSelectedTicket(updated);
                                  loadSupportTickets();
                                }
                              } catch (e) {
                                console.error(e);
                              } finally {
                                setUpdatingTicketStatus(false);
                              }
                            }}
                            disabled={updatingTicketStatus}
                            className={`py-1.5 font-bold rounded-lg border transition-all cursor-pointer ${
                              selectedTicket.status === "resolved"
                                ? "bg-emerald-500 text-slate-950 border-emerald-400 shadow-md"
                                : "bg-transparent border-white/5 text-slate-400 hover:border-emerald-500/25 hover:text-emerald-400"
                            }`}
                          >
                            Resolve
                          </button>

                          <button
                            type="button"
                            onClick={async () => {
                              setUpdatingTicketStatus(true);
                              try {
                                const headers = await getAuthHeaders();
                                const res = await fetch(`/api/admin/support/tickets/${selectedTicket.id}`, {
                                  method: "POST",
                                  headers,
                                  body: JSON.stringify({ status: "closed" }),
                                });
                                if (res.ok) {
                                  addToast("Ticket successfully closed.", "info");
                                  const updated = { ...selectedTicket, status: "closed" };
                                  setSelectedTicket(updated);
                                  loadSupportTickets();
                                }
                              } catch (e) {
                                console.error(e);
                              } finally {
                                setUpdatingTicketStatus(false);
                              }
                            }}
                            disabled={updatingTicketStatus}
                            className={`py-1.5 font-bold rounded-lg border transition-all cursor-pointer ${
                              selectedTicket.status === "closed"
                                ? "bg-slate-700 text-white border-slate-600 shadow-md"
                                : "bg-transparent border-white/5 text-slate-400 hover:border-slate-500/25 hover:text-slate-300"
                            }`}
                          >
                            Close
                          </button>
                        </div>
                      </div>

                      {/* Secure Correspondence thread */}
                      <div className="border-t border-white/5 pt-4 space-y-3">
                        <label className="block text-slate-500 mb-1 font-semibold uppercase text-[9px] tracking-wider">Correspondence Thread</label>
                        
                        <div className="bg-slate-950/80 border border-white/5 p-3 rounded-xl max-h-[180px] overflow-y-auto space-y-3">
                          {loadingAdminReplies ? (
                            <div className="flex items-center justify-center py-6 text-[10px] text-slate-500 gap-1.5">
                              <Loader2 className="w-3.5 h-3.5 text-purple-400 animate-spin" />
                              <span>Loading ticket messages...</span>
                            </div>
                          ) : adminRepliesList.length === 0 ? (
                            <div className="text-center py-6 text-[10px] text-slate-600 font-semibold">
                              No correspondence on this ticket yet.
                            </div>
                          ) : (
                            adminRepliesList.map((rep) => {
                              const isAdmin = rep.isAdmin;
                              return (
                                <div
                                  key={rep.id}
                                  className={`flex flex-col space-y-0.5 ${isAdmin ? "items-end" : "items-start"}`}
                                >
                                  <span className="text-[8px] font-mono text-slate-500 px-1">
                                    {isAdmin ? "🛡️ Support Agent" : "👤 User"} • {new Date(rep.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                  </span>
                                  <div className={`p-2.5 rounded-xl text-[10.5px] max-w-[85%] leading-relaxed border ${
                                    isAdmin
                                      ? "bg-purple-950/15 border-purple-500/10 text-slate-300 rounded-tr-none"
                                      : "bg-slate-900 border-white/5 text-slate-200 rounded-tl-none"
                                  }`}>
                                    {rep.message}
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>

                        {/* Send reply form */}
                        {selectedTicket.status !== "closed" && (
                          <form onSubmit={handleSendAdminReply} className="flex gap-1.5 pt-1">
                            <input
                              type="text"
                              required
                              placeholder="Type official reply message..."
                              value={adminReplyText}
                              onChange={(e) => setAdminReplyText(e.target.value)}
                              className="flex-1 bg-slate-950 border border-white/10 rounded-xl py-2 px-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                            />
                            <button
                              type="submit"
                              disabled={sendingAdminReply || !adminReplyText.trim()}
                              className="bg-purple-600 hover:bg-purple-700 disabled:bg-slate-800 disabled:text-slate-600 py-2 px-3 rounded-xl text-white font-bold text-xs cursor-pointer transition-all shrink-0"
                            >
                              {sendingAdminReply ? (
                                <span className="inline-block w-3.5 h-3.5 border-2 border-white/20 border-t-white rounded-full animate-spin"></span>
                              ) : (
                                "Reply"
                              )}
                            </button>
                          </form>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* 9. Feedback & Feature Requests Moderator Tab */}
          {adminTab === "feedback" && (
            <AdminFeedbackPanel addToast={addToast} />
          )}
        </div>
      </div>
    </div>
  );
}
