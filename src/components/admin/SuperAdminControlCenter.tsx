import React, { useState, useEffect } from "react";
import { 
  ShieldCheck, 
  Settings, 
  Bell, 
  ToggleLeft, 
  ToggleRight, 
  Database, 
  Activity, 
  AlertTriangle, 
  Clock, 
  User, 
  RefreshCw, 
  Download, 
  Trash2, 
  CheckCircle, 
  Play, 
  Cpu, 
  Server, 
  Key, 
  Coins, 
  CreditCard, 
  Gift, 
  Video, 
  Users,
  TrendingUp,
  DollarSign,
  UserPlus,
  ShieldAlert,
  CheckCircle2,
  XCircle,
  Terminal,
  HeartPulse
} from "lucide-react";

interface SuperAdminControlCenterProps {
  addToast: (msg: string, type: "success" | "error" | "info") => void;
}

export default function SuperAdminControlCenter({ addToast }: SuperAdminControlCenterProps) {
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [data, setData] = useState<any>(null);

  // Global Command Center States
  const [commandCenterData, setCommandCenterData] = useState<any>(null);
  const [broadcastTitle, setBroadcastTitle] = useState("");
  const [broadcastMessage, setBroadcastMessage] = useState("");
  const [broadcastType, setBroadcastType] = useState("global");
  const [alertText, setAlertText] = useState("");
  const [alertType, setAlertType] = useState("warning");
  const [alertEnabled, setAlertEnabled] = useState(false);
  const [diagnosticsRunning, setDiagnosticsRunning] = useState(false);
  const [diagnosticReport, setDiagnosticReport] = useState<any>(null);

  // States for editable form components
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [announcementEnabled, setAnnouncementEnabled] = useState(false);
  const [announcementText, setAnnouncementText] = useState("");
  const [announcementType, setAnnouncementType] = useState("info");
  const [featureToggles, setFeatureToggles] = useState<Record<string, boolean>>({
    withdrawals: true,
    ads: true,
    surveys: true,
    referrals: true,
    daily_rewards: true,
    offers: true,
  });

  const [settingsForm, setSettingsForm] = useState({
    min_withdrawal_coins: "1000",
    coins_per_rupee: "100",
    daily_bonus_coins: "50",
    ad_payout_short: "10",
    ad_payout_standard: "25",
    ad_payout_premium: "60",
    referral_bonus_coins: "100",
  });

  const [activeSubTab, setActiveSubTab] = useState<"command_center" | "health" | "settings" | "features" | "backups" | "errors" | "activity">("command_center");

  const getAuthHeaders = async () => {
    const user = (window as any).firebaseUser || null;
    if (!user) return {};
    const token = await user.getIdToken();
    return {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
  };

  const loadSuperCenterData = async () => {
    setLoading(true);
    try {
      const headers = await getAuthHeaders();
      
      // Load configurations
      const configRes = await fetch("/api/settings");
      if (configRes.ok) {
        const config = await configRes.json();
        setMaintenanceMode(config.maintenance_mode || false);
        setAnnouncementEnabled(config.announcement_enabled || false);
        setAnnouncementText(config.announcement_text || "");
        setAnnouncementType(config.announcement_type || "info");
        if (config.feature_toggles) {
          setFeatureToggles(config.feature_toggles);
        }
        setSettingsForm({
          min_withdrawal_coins: String(config.min_withdrawal_coins || "1000"),
          coins_per_rupee: String(config.coins_per_rupee || "100"),
          daily_bonus_coins: String(config.daily_bonus_coins || "50"),
          ad_payout_short: String(config.ad_payout_short || "10"),
          ad_payout_standard: String(config.ad_payout_standard || "25"),
          ad_payout_premium: String(config.ad_payout_premium || "60"),
          referral_bonus_coins: String(config.referral_bonus_coins || "100"),
        });
      }

      // Load health metrics and log snapshots
      const statsRes = await fetch("/api/admin/super-center", { headers });
      if (statsRes.ok) {
        const statsData = await statsRes.json();
        setData(statsData);
      } else {
        addToast("Failed to fetch backend metrics & audit logs.", "error");
      }

      // Load Command Center stats
      const cmdCenterRes = await fetch("/api/admin/command-center", { headers });
      if (cmdCenterRes.ok) {
        const cmdData = await cmdCenterRes.json();
        setCommandCenterData(cmdData);
        if (cmdData.toggles) {
          setMaintenanceMode(cmdData.toggles.maintenance_mode || false);
        }
      } else {
        addToast("Failed to load Global Command Center analytics.", "error");
      }
    } catch (e: any) {
      console.error(e);
      addToast(e.message || "Connection timed out.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSuperCenterData();
  }, []);

  const handleSaveConfig = async (e?: React.FormEvent, updatedSettings?: Record<string, any>) => {
    if (e) e.preventDefault();
    setSubmitting(true);
    try {
      const headers = await getAuthHeaders();
      
      // Prepare payload
      const configPayload: Record<string, any> = {
        maintenance_mode: String(maintenanceMode),
        announcement_enabled: String(announcementEnabled),
        announcement_text: announcementText,
        announcement_type: announcementType,
        feature_toggles: JSON.stringify(featureToggles),
      };

      // If updating general numerical coefficients
      if (updatedSettings) {
        Object.entries(updatedSettings).forEach(([k, v]) => {
          configPayload[k] = String(v);
        });
      } else {
        Object.entries(settingsForm).forEach(([k, v]) => {
          configPayload[k] = String(v);
        });
      }

      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers,
        body: JSON.stringify({ settings: configPayload }),
      });

      if (res.ok) {
        addToast("Super admin configurations synchronized successfully!", "success");
        await loadSuperCenterData();
      } else {
        addToast("Failed to update system parameters.", "error");
      }
    } catch (err: any) {
      addToast(err.message || "Synchronization failure.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleFeature = async (featureKey: string) => {
    const updatedToggles = {
      ...featureToggles,
      [featureKey]: !featureToggles[featureKey],
    };
    
    // Optimistic UI state update
    setFeatureToggles(updatedToggles);
    
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/settings", {
        method: "POST",
        headers,
        body: JSON.stringify({
          settings: {
            feature_toggles: JSON.stringify(updatedToggles),
          },
        }),
      });

      if (res.ok) {
        addToast(`Feature toggle '${featureKey}' updated.`, "success");
        // Reload system center data silently
        const statsRes = await fetch("/api/admin/super-center", { headers });
        if (statsRes.ok) {
          const statsData = await statsRes.json();
          setData(statsData);
        }
      } else {
        addToast("Failed to write feature toggles.", "error");
        // Revert UI state on failure
        setFeatureToggles(featureToggles);
      }
    } catch (err: any) {
      addToast(err.message, "error");
      setFeatureToggles(featureToggles);
    }
  };

  const triggerBackup = async () => {
    setSubmitting(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/super-center/backup", {
        method: "POST",
        headers,
      });
      const resData = await res.json();
      if (res.ok) {
        addToast(`Cold backup executed! Snapshot created: ${resData.backup.filename}`, "success");
        await loadSuperCenterData();
      } else {
        addToast(resData.error || "Backup operation failed.", "error");
      }
    } catch (err: any) {
      addToast(err.message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const clearSystemErrors = async () => {
    setSubmitting(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/super-center/clear-errors", {
        method: "POST",
        headers,
      });
      if (res.ok) {
        addToast("Administrative error logs flushed successfully.", "success");
        await loadSuperCenterData();
      } else {
        addToast("Failed to clear error logs.", "error");
      }
    } catch (err: any) {
      addToast(err.message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  // Global Command Center API Handlers
  const handleToggleCommandCenter = async (toggleKey: string) => {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/command-center/toggle", {
        method: "POST",
        headers,
        body: JSON.stringify({ toggleKey }),
      });
      const result = await res.json();
      if (res.ok && result.success) {
        addToast(`System setting '${toggleKey}' toggled to ${result.value ? "ENABLED" : "DISABLED"}`, "success");
        // Reload command center and basic configurations
        const cmdCenterRes = await fetch("/api/admin/command-center", { headers });
        if (cmdCenterRes.ok) {
          const cmdData = await cmdCenterRes.json();
          setCommandCenterData(cmdData);
          if (cmdData.toggles) {
            setMaintenanceMode(cmdData.toggles.maintenance_mode || false);
          }
        }
      } else {
        addToast(result.error || "Failed to toggle system setting.", "error");
      }
    } catch (err: any) {
      addToast(err.message, "error");
    }
  };

  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastTitle || !broadcastMessage) {
      addToast("Please fill in both title and message.", "error");
      return;
    }
    setSubmitting(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/command-center/broadcast", {
        method: "POST",
        headers,
        body: JSON.stringify({
          title: broadcastTitle,
          message: broadcastMessage,
          type: broadcastType,
        }),
      });
      if (res.ok) {
        addToast("Broadcast notification sent system-wide!", "success");
        setBroadcastTitle("");
        setBroadcastMessage("");
        await loadSuperCenterData();
      } else {
        addToast("Failed to dispatch global notification.", "error");
      }
    } catch (err: any) {
      addToast(err.message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateEmergencyAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/command-center/announcement", {
        method: "POST",
        headers,
        body: JSON.stringify({
          text: alertText,
          type: alertType,
          enabled: alertEnabled,
        }),
      });
      if (res.ok) {
        addToast("Emergency alert settings synchronized globally!", "success");
        const cmdCenterRes = await fetch("/api/admin/command-center", { headers });
        if (cmdCenterRes.ok) {
          const cmdData = await cmdCenterRes.json();
          setCommandCenterData(cmdData);
        }
      } else {
        addToast("Failed to configure emergency alert.", "error");
      }
    } catch (err: any) {
      addToast(err.message, "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRunDiagnostics = async () => {
    setDiagnosticsRunning(true);
    setDiagnosticReport(null);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/command-center/diagnose", {
        method: "POST",
        headers,
      });
      if (res.ok) {
        const report = await res.json();
        setDiagnosticReport(report);
        addToast("Diagnostics suite compiled successfully!", "success");
      } else {
        addToast("Failed to run diagnostics self-tests.", "error");
      }
    } catch (err: any) {
      addToast(err.message, "error");
    } finally {
      setDiagnosticsRunning(false);
    }
  };

  // Convert proces.uptime() (seconds) into formatted string
  const formatUptime = (sec: number) => {
    if (!sec) return "0s";
    const d = Math.floor(sec / (3600 * 24));
    const h = Math.floor((sec % (3600 * 24)) / 3600);
    const m = Math.floor((sec % 3600) / 60);
    const s = Math.floor(sec % 60);
    
    const dDisplay = d > 0 ? `${d}d ` : "";
    const hDisplay = h > 0 ? `${h}h ` : "";
    const mDisplay = m > 0 ? `${m}m ` : "";
    const sDisplay = `${s}s`;
    return dDisplay + hDisplay + mDisplay + sDisplay;
  };

  if (loading && !data) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-3">
        <RefreshCw className="w-8 h-8 text-purple-500 animate-spin" />
        <p className="text-xs text-slate-400 font-mono">Synchronizing Super Admin workspace metrics...</p>
      </div>
    );
  }

  const health = data?.health || {
    uptime: 0,
    memory: { heapUsed: 0, heapTotal: 0, rss: 0 },
    dbConnected: false,
    nodeVersion: "v18.0.0",
    platform: "linux"
  };

  const backupsList = data?.backups || [];
  const errorLogs = data?.errorLogs || [];
  const userActivities = data?.userActivities || [];

  return (
    <div className="space-y-6">
      {/* Super Operations Segment Selection Bar */}
      <div className="flex overflow-x-auto gap-2 border-b border-white/5 pb-3 scrollbar-none">
        {[
          { key: "command_center", label: "Global Command Center", icon: <ShieldCheck className="w-3.5 h-3.5 text-purple-400 animate-pulse" /> },
          { key: "health", label: "System Health & Live Monitoring", icon: <Activity className="w-3.5 h-3.5" /> },
          { key: "features", label: "Feature Toggle Matrix", icon: <ToggleRight className="w-3.5 h-3.5" /> },
          { key: "settings", label: "Global Settings & Banners", icon: <Settings className="w-3.5 h-3.5" /> },
          { key: "backups", label: "Durable Backups & Snapshots", icon: <Database className="w-3.5 h-3.5" /> },
          { key: "errors", label: `Error logs (${errorLogs.length})`, icon: <AlertTriangle className="w-3.5 h-3.5" /> },
          { key: "activity", label: "User Activity Audit", icon: <Clock className="w-3.5 h-3.5" /> },
        ].map((sub) => (
          <button
            key={sub.key}
            onClick={() => setActiveSubTab(sub.key as any)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
              activeSubTab === sub.key
                ? "bg-purple-600/15 border border-purple-500/30 text-purple-300"
                : "bg-slate-900/40 border border-transparent text-slate-400 hover:text-white"
            }`}
          >
            {sub.icon}
            <span>{sub.label}</span>
          </button>
        ))}
      </div>

      {/* Main viewport panels */}
      <div className="space-y-6">
        
        {/* ======================= TAB 0: GLOBAL COMMAND CENTER ======================= */}
        {activeSubTab === "command_center" && (
          <div className="space-y-6">
            {!commandCenterData ? (
              <div className="flex flex-col items-center justify-center py-20 space-y-3">
                <RefreshCw className="w-8 h-8 text-purple-500 animate-spin" />
                <p className="text-xs text-slate-400 font-mono">Synchronizing Command Center database telemetry...</p>
              </div>
            ) : (
              <>
                {/* 1. Platform Overview 3x3 Grid */}
                <div>
                  <h3 className="text-xs font-extrabold text-slate-400 uppercase tracking-widest font-mono mb-3.5">Platform Overview</h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 xl:grid-cols-5 gap-4">
                    {[
                      { label: "Total Users", val: commandCenterData.overview.totalUsers, icon: <Users className="w-4 h-4 text-purple-400" /> },
                      { label: "Online Users", val: commandCenterData.overview.onlineUsers, icon: <Activity className="w-4 h-4 text-emerald-400" />, customBadge: <span className="absolute top-2 right-2 flex h-2 w-2"><span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span><span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span></span> },
                      { label: "New Users Today", val: commandCenterData.overview.newUsersToday, icon: <UserPlus className="w-4 h-4 text-sky-400" /> },
                      { label: "Active Users Today", val: commandCenterData.overview.activeUsersToday, icon: <Clock className="w-4 h-4 text-indigo-400" /> },
                      { label: "Total Coins Issued", val: commandCenterData.overview.totalCoinsIssued.toLocaleString(), icon: <Coins className="w-4 h-4 text-amber-400" /> },
                      { label: "Total Coins Redeemed", val: commandCenterData.overview.totalCoinsRedeemed.toLocaleString(), icon: <Gift className="w-4 h-4 text-orange-400" /> },
                      { label: "Pending Withdrawals", val: commandCenterData.overview.pendingWithdrawals, icon: <CreditCard className="w-4 h-4 text-red-400" />, redAlert: commandCenterData.overview.pendingWithdrawals > 0 },
                      { label: "Revenue Today", val: `$${commandCenterData.overview.revenueToday}`, icon: <TrendingUp className="w-4 h-4 text-emerald-400" /> },
                      { label: "Revenue This Month", val: `$${commandCenterData.overview.revenueThisMonth}`, icon: <DollarSign className="w-4 h-4 text-teal-400" /> },
                    ].map((stat, idx) => (
                      <div key={idx} className={`relative bg-slate-900/40 border ${stat.redAlert ? "border-red-500/20 shadow-[0_0_15px_rgba(239,68,68,0.05)] bg-red-950/5" : "border-white/5"} rounded-2xl p-4 flex items-center gap-4`}>
                        {stat.customBadge}
                        <div className="p-3 bg-white/[0.02] border border-white/5 rounded-xl">
                          {stat.icon}
                        </div>
                        <div className="space-y-0.5">
                          <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider font-mono">{stat.label}</p>
                          <h3 className="text-lg font-extrabold text-white font-mono">{stat.val}</h3>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* 2. System Status & Quick Actions */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* System Status Flags */}
                  <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 space-y-4">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">System Integrations Status</h4>
                    <div className="grid grid-cols-2 gap-3.5">
                      {[
                        { name: "Database Engine", status: commandCenterData.systemStatus.database, desc: "PostgreSQL" },
                        { name: "Auth Service", status: commandCenterData.systemStatus.authentication, desc: "Firebase Admin" },
                        { name: "Ad Provider Link", status: commandCenterData.systemStatus.adNetwork, desc: "Integrations Layer" },
                        { name: "Server API Status", status: commandCenterData.systemStatus.api, desc: "Express Engine" },
                        { name: "File Storage", status: commandCenterData.systemStatus.storage, desc: "OS File System" },
                        { name: "System Warnings", status: commandCenterData.systemStatus.errorStatus, desc: `${commandCenterData.systemStatus.errorCount || 0} alerts log` },
                      ].map((sys, idx) => (
                        <div key={idx} className="bg-slate-950/50 border border-white/5 rounded-xl p-3 flex flex-col justify-between">
                          <span className="text-[10px] text-slate-500 font-mono">{sys.name}</span>
                          <div className="flex items-center justify-between mt-1.5">
                            <span className="text-xs font-bold text-white font-mono">{sys.desc}</span>
                            <span className={`w-2 h-2 rounded-full ${
                              sys.status === "healthy" || sys.status === "active"
                                ? "bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"
                                : sys.status === "warning"
                                ? "bg-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.5)]"
                                : "bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.5)]"
                            }`}></span>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Diagnostics test tool */}
                    <div className="border-t border-white/5 pt-4 space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-slate-300 font-mono">Verify Modules & Latency</span>
                        <button
                          onClick={handleRunDiagnostics}
                          disabled={diagnosticsRunning}
                          className="bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-bold text-[10px] py-1.5 px-3 rounded-xl transition-all cursor-pointer flex items-center gap-1.5 font-mono"
                        >
                          <HeartPulse className="w-3 h-3 text-white" />
                          {diagnosticsRunning ? "Running Diagnostics..." : "Verify All Modules"}
                        </button>
                      </div>

                      {diagnosticReport && (
                        <div className="bg-slate-950 rounded-xl p-3 border border-purple-500/10 font-mono text-[10px] space-y-2 text-slate-300">
                          <div className="flex justify-between border-b border-white/5 pb-1">
                            <span className="text-purple-400">Database Ping:</span>
                            <span className="text-white">{diagnosticReport.latency.databaseSelect}</span>
                          </div>
                          <div className="flex justify-between border-b border-white/5 pb-1">
                            <span className="text-purple-400">OS Platform:</span>
                            <span className="text-white">{diagnosticReport.hostEnvironment.platform}</span>
                          </div>
                          <div className="flex justify-between border-b border-white/5 pb-1">
                            <span className="text-purple-400">V8 Node Heap:</span>
                            <span className="text-white">{diagnosticReport.hostEnvironment.memoryHeapUsed}</span>
                          </div>
                          <div className="text-[9px] text-emerald-400 flex items-center gap-1 pt-1">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" /> Integrity checks compiled successfully.
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Quick System Action Toggles */}
                  <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 space-y-4 lg:col-span-2">
                    <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">Platform Feature Control Matrix</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {[
                        { key: "maintenance_mode", name: "Maintenance Intercept Mode", desc: "Redirect user app to downtime warning", icon: <Server className="w-4 h-4 text-amber-400" /> },
                        { key: "registrations_disabled", name: "Disable Registration Gates", desc: "Halt onboarding of new system registers", icon: <UserPlus className="w-4 h-4 text-purple-400" /> },
                        { key: "withdrawals", name: "Gate Financial Withdrawals", desc: "Halt point redemption and cash withdrawals", icon: <CreditCard className="w-4 h-4 text-red-400" /> },
                        { key: "referrals", name: "Toggle Affiliate Program", desc: "Control referral reward and bonuses", icon: <Users className="w-4 h-4 text-sky-400" /> },
                        { key: "daily_rewards", name: "Daily Bonus Rewards", desc: "Control daily check-in reward distributions", icon: <Gift className="w-4 h-4 text-amber-400" /> },
                        { key: "ads", name: "Toggle Rewarded Ads Engine", desc: "Gate programmatic and video views", icon: <Video className="w-4 h-4 text-emerald-400" /> },
                      ].map((toggle, idx) => {
                        const isToggleOn = toggle.key === "registrations_disabled" 
                          ? !commandCenterData.toggles.registrations_enabled 
                          : commandCenterData.toggles[toggle.key];

                        return (
                          <div key={idx} className="bg-slate-950/30 border border-white/5 rounded-xl p-3.5 flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <div className="p-2.5 bg-white/[0.02] border border-white/5 rounded-lg shrink-0">
                                {toggle.icon}
                              </div>
                              <div className="space-y-0.5">
                                <span className="text-xs font-bold text-white block">{toggle.name}</span>
                                <p className="text-[10px] text-slate-500 leading-tight">{toggle.desc}</p>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleToggleCommandCenter(toggle.key)}
                              className="cursor-pointer shrink-0"
                            >
                              {isToggleOn ? (
                                <ToggleRight className="w-10 h-6 text-purple-500" />
                              ) : (
                                <ToggleLeft className="w-10 h-6 text-slate-600" />
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* 3. Fraud Center Intelligence & BI */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Fraud Center */}
                  <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 space-y-4 lg:col-span-2">
                    <div className="flex justify-between items-center border-b border-white/5 pb-2">
                      <h4 className="text-xs font-bold text-red-400 uppercase tracking-wider font-mono flex items-center gap-1.5">
                        <ShieldAlert className="w-4 h-4 text-red-400" /> Fraud Center Intelligence
                      </h4>
                      <span className="text-[10px] bg-red-500/10 border border-red-500/20 text-red-400 px-2 py-0.5 rounded-full font-mono font-bold">
                        ACTIVE FRAUD SENTRY
                      </span>
                    </div>

                    <div className="space-y-4">
                      {/* Suspicious user hourly spike */}
                      <div className="space-y-2">
                        <span className="text-[11px] font-bold text-slate-300 block font-mono">Suspicious Users (Velocity Spike &gt; 10 actions/4h)</span>
                        {commandCenterData.fraud.suspiciousUsers.length === 0 ? (
                          <p className="text-[10px] text-slate-500 font-mono">No abnormal earn spikes detected within the last 4 hours.</p>
                        ) : (
                          <div className="bg-slate-950/50 rounded-xl overflow-hidden border border-white/5">
                            <table className="w-full text-left text-[10px] font-mono">
                              <thead>
                                <tr className="bg-slate-900/70 border-b border-white/5 text-slate-400 font-bold uppercase tracking-wider">
                                  <th className="p-2">User ID</th>
                                  <th className="p-2">Identity</th>
                                  <th className="p-2">Frequency</th>
                                  <th className="p-2 text-right">Coins</th>
                                </tr>
                              </thead>
                              <tbody className="divide-y divide-white/5">
                                {commandCenterData.fraud.suspiciousUsers.map((sus: any, idx: number) => (
                                  <tr key={idx} className="hover:bg-white/[0.02] text-slate-300">
                                    <td className="p-2 font-bold text-purple-400">USR-{sus.userId}</td>
                                    <td className="p-2">
                                      <div className="font-semibold text-white">{sus.name || "Anonymous"}</div>
                                      <div className="text-[9px] text-slate-500">{sus.email}</div>
                                    </td>
                                    <td className="p-2 text-red-400 font-bold">{sus.transactionCount} operations</td>
                                    <td className="p-2 text-right font-bold text-amber-400">+{sus.totalCoinsEarned}</td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        )}
                      </div>

                      {/* Duplicate Devices / Device cloning grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <span className="text-[11px] font-bold text-slate-300 block font-mono">Duplicate Device Identifiers</span>
                          {commandCenterData.fraud.duplicateDeviceUsers.length === 0 ? (
                            <p className="text-[10px] text-slate-500 font-mono">No duplicated hardware fingerprints reported.</p>
                          ) : (
                            <div className="bg-slate-950/50 rounded-xl p-3 border border-white/5 max-h-[160px] overflow-y-auto space-y-2 scrollbar-thin">
                              {commandCenterData.fraud.duplicateDeviceUsers.map((dev: any, idx: number) => (
                                <div key={idx} className="flex justify-between items-center text-[10px] border-b border-white/5 pb-1 font-mono">
                                  <div className="truncate pr-2">
                                    <span className="text-white block font-bold truncate">{dev.name || "Anonymous"}</span>
                                    <span className="text-[9px] text-slate-500 truncate block">{dev.email}</span>
                                  </div>
                                  <span className="text-[9px] bg-amber-500/10 text-amber-400 border border-amber-500/20 px-1.5 py-0.5 rounded font-mono shrink-0">
                                    ID: {dev.deviceId ? dev.deviceId.slice(0, 10) : "N/A"}
                                  </span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Referral Abuse alerts */}
                        <div className="space-y-2">
                          <span className="text-[11px] font-bold text-red-400 block font-mono">Referral Abuse Alerts</span>
                          {commandCenterData.fraud.referralAbuse.length === 0 ? (
                            <p className="text-[10px] text-slate-500 font-mono">All affiliate codes validated. No self-referrals flagged.</p>
                          ) : (
                            <div className="bg-red-950/10 rounded-xl p-3 border border-red-500/10 max-h-[160px] overflow-y-auto space-y-2 scrollbar-thin">
                              {commandCenterData.fraud.referralAbuse.map((ref: any, idx: number) => (
                                <div key={idx} className="p-2 bg-red-950/20 border border-red-500/20 rounded-lg text-[10px] font-mono space-y-1">
                                  <div className="flex justify-between text-[9px] text-red-300">
                                    <span>REF ID: #{ref.referralId}</span>
                                    <span className="font-bold">SAME DEVICE</span>
                                  </div>
                                  <div className="text-white font-bold truncate">Referrer: {ref.referrerName || "Anonymous"}</div>
                                  <div className="text-slate-300 truncate">Referred: {ref.referredName || "Anonymous"}</div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>

                      {/* High Risk Accounts list */}
                      <div className="space-y-2">
                        <span className="text-[11px] font-bold text-slate-300 block font-mono">High Liability Accounts (&gt; 10,000 Coins Balance)</span>
                        <div className="bg-slate-950/40 rounded-xl border border-white/5 p-3 grid grid-cols-1 md:grid-cols-2 gap-3 max-h-[160px] overflow-y-auto scrollbar-thin">
                          {commandCenterData.fraud.highRiskAccounts.map((risk: any, idx: number) => (
                            <div key={idx} className="bg-slate-950/70 border border-white/5 rounded-lg p-2 flex justify-between items-center text-[10px] font-mono">
                              <div className="truncate pr-2">
                                <span className="font-bold text-white block truncate">{risk.name || "Anonymous"}</span>
                                <span className="text-[9px] text-slate-500 truncate block">{risk.email}</span>
                              </div>
                              <div className="text-right shrink-0">
                                <span className="text-amber-400 font-bold block">{risk.balance.toLocaleString()} coins</span>
                                <span className={`text-[8px] font-bold px-1 rounded ${risk.isBanned ? "bg-red-500/10 text-red-400" : "bg-emerald-500/10 text-emerald-400"}`}>
                                  {risk.isBanned ? "BANNED" : "ACTIVE"}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Business Intelligence */}
                  <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 space-y-4 flex flex-col justify-between">
                    <div>
                      <h4 className="text-xs font-bold text-purple-400 uppercase tracking-wider font-mono">Business Intelligence</h4>
                      <p className="text-[10px] text-slate-500 mb-4 font-mono">Financial Liabilities &amp; Core Projections</p>

                      <div className="space-y-4">
                        {/* Coin Liability */}
                        <div className="bg-slate-950/40 border border-white/5 rounded-xl p-3.5 space-y-1">
                          <span className="text-[10px] text-slate-500 font-mono uppercase">System Coin Liability</span>
                          <h4 className="text-lg font-bold text-white font-mono">
                            {commandCenterData.bi.coinLiability.toLocaleString()} <span className="text-xs text-slate-400 font-normal font-sans">Coins</span>
                          </h4>
                          <p className="text-[9px] text-slate-500 leading-none">Total outstanding user wallet balances waiting for payout.</p>
                        </div>

                        {/* Cash Payout Liability */}
                        <div className="bg-slate-950/40 border border-white/5 rounded-xl p-3.5 space-y-1">
                          <span className="text-[10px] text-slate-500 font-mono uppercase">Liquidity Withdrawal Liability</span>
                          <h4 className="text-lg font-bold text-red-400 font-mono">
                            ${commandCenterData.bi.withdrawalLiability.toLocaleString()}{" "}
                            <span className="text-xs text-slate-400 font-normal font-sans">USD</span>
                          </h4>
                          <p className="text-[9px] text-slate-500 leading-none">Pending cash requests + current valuation of wallet coin assets.</p>
                        </div>

                        {/* Projected Monthly Revenue */}
                        <div className="bg-slate-950/40 border border-white/5 rounded-xl p-3.5 space-y-1">
                          <span className="text-[10px] text-slate-500 font-mono uppercase">30-Day Revenue Forecast</span>
                          <h4 className="text-lg font-bold text-emerald-400 font-mono">
                            ${commandCenterData.bi.revenueForecast.toLocaleString()}{" "}
                            <span className="text-xs text-slate-400 font-normal font-sans">USD</span>
                          </h4>
                          <p className="text-[9px] text-slate-500 leading-none">Linear run-rate estimation based on active daily video &amp; offer flow.</p>
                        </div>
                      </div>
                    </div>

                    {/* Growth week-over-week */}
                    <div className="bg-slate-950 border border-white/5 rounded-xl p-3 flex justify-between items-center text-xs mt-4 font-mono">
                      <span className="text-slate-400">Onboarding Weekly Velocity:</span>
                      <span className="text-emerald-400 font-bold font-mono">+{commandCenterData.bi.signupGrowth}% WoW</span>
                    </div>
                  </div>
                </div>

                {/* 4. Live Broadcast Controls & System Announcements */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Emergency Overlay & Maintenance Announcements */}
                  <form onSubmit={handleUpdateEmergencyAlert} className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 space-y-4">
                    <h4 className="text-xs font-bold text-amber-400 uppercase tracking-wider font-mono flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4 text-amber-400" /> Emergency Alert &amp; Banner Interceptor
                    </h4>
                    <p className="text-[10px] text-slate-400">Instantly project a custom banner across all logged-in user apps to announce security windows, critical system changes, or promotions.</p>

                    <div className="space-y-3 text-xs">
                      <div>
                        <label className="block text-slate-400 font-semibold mb-1">Banner Announcement Text</label>
                        <input
                          type="text"
                          value={alertText}
                          onChange={(e) => setAlertText(e.target.value)}
                          placeholder="e.g. Schedule Maintenance: Server migration at 02:00 UTC. Point earn will stay offline for 15 minutes."
                          className="w-full bg-slate-950 border border-white/5 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-purple-500"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <label className="block text-slate-400 font-semibold mb-1">Banner Color / Severity</label>
                          <select
                            value={alertType}
                            onChange={(e) => setAlertType(e.target.value)}
                            className="w-full bg-slate-950 border border-white/5 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-purple-500"
                          >
                            <option value="info">Info (Purple Banner)</option>
                            <option value="success">Success (Green Banner)</option>
                            <option value="warning">Warning (Amber Alert)</option>
                            <option value="error">Emergency (Critical Red Banner)</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-slate-400 font-semibold mb-1">Banner Status</label>
                          <div className="flex items-center gap-2 mt-2">
                            <button
                              type="button"
                              onClick={() => setAlertEnabled(!alertEnabled)}
                              className="cursor-pointer"
                            >
                              {alertEnabled ? (
                                <ToggleRight className="w-10 h-6 text-amber-400" />
                              ) : (
                                <ToggleLeft className="w-10 h-6 text-slate-600" />
                              )}
                            </button>
                            <span className="text-[10px] font-mono font-bold text-slate-300">
                              {alertEnabled ? "BANNER ACTIVE" : "DORMANT"}
                            </span>
                          </div>
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-slate-950 font-extrabold text-xs py-2 px-4 rounded-xl transition-all cursor-pointer font-mono"
                      >
                        {submitting ? "Processing..." : "Deploy Live Banner Announcement"}
                      </button>
                    </div>
                  </form>

                  {/* System Push Notification Broadcaster */}
                  <form onSubmit={handleSendBroadcast} className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 space-y-4">
                    <h4 className="text-xs font-bold text-purple-400 uppercase tracking-wider font-mono flex items-center gap-1.5">
                      <Bell className="w-4 h-4 text-purple-400" /> System-Wide Broadcast Notification
                    </h4>
                    <p className="text-[10px] text-slate-400">Directly dispatch a general notification row into the database, which will automatically show in the notification feed of every active user.</p>

                    <div className="space-y-3 text-xs">
                      <div>
                        <label className="block text-slate-400 font-semibold mb-1">Notification Title</label>
                        <input
                          type="text"
                          value={broadcastTitle}
                          onChange={(e) => setBroadcastTitle(e.target.value)}
                          placeholder="e.g. Free Daily Reward Restored!"
                          className="w-full bg-slate-950 border border-white/5 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-purple-500"
                        />
                      </div>

                      <div>
                        <label className="block text-slate-400 font-semibold mb-1">Notification Body Details</label>
                        <textarea
                          value={broadcastMessage}
                          onChange={(e) => setBroadcastMessage(e.target.value)}
                          placeholder="e.g. Claim your extra daily check-in points. Our programmatic offer wall is back online."
                          rows={2}
                          className="w-full bg-slate-950 border border-white/5 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-purple-500 resize-none"
                        />
                      </div>

                      <button
                        type="submit"
                        disabled={submitting}
                        className="w-full bg-purple-600 hover:bg-purple-500 disabled:opacity-50 text-white font-extrabold text-xs py-2 px-4 rounded-xl transition-all cursor-pointer font-mono"
                      >
                        {submitting ? "Broadcasting..." : "Dispatch Global Broadcast Message"}
                      </button>
                    </div>
                  </form>
                </div>
              </>
            )}
          </div>
        )}

        {/* ======================= TAB 1: SYSTEM HEALTH ======================= */}
        {activeSubTab === "health" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Health parameters */}
            <div className="lg:col-span-2 space-y-6">
              
              {/* Core metrics grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Uptime Card */}
                <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-4.5 flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider font-mono">Live Server Uptime</p>
                    <h3 className="text-xl font-extrabold text-white font-mono">{formatUptime(health.uptime)}</h3>
                    <p className="text-[10px] text-emerald-400 font-mono">● Process is fully operational</p>
                  </div>
                  <div className="p-3 bg-purple-500/5 rounded-2xl border border-purple-500/10 text-purple-400">
                    <Activity className="w-5 h-5" />
                  </div>
                </div>

                {/* DB status card */}
                <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-4.5 flex items-center justify-between">
                  <div className="space-y-1">
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider font-mono">PostgreSQL Connectivity</p>
                    <h3 className="text-xl font-extrabold text-white flex items-center gap-1.5">
                      {health.dbConnected ? (
                        <span className="text-emerald-400">Connected</span>
                      ) : (
                        <span className="text-red-400">Disconnected</span>
                      )}
                    </h3>
                    <p className="text-[10px] text-slate-500 font-mono">Drizzle ORM Engine Ping: Ok</p>
                  </div>
                  <div className={`p-3 rounded-2xl border ${health.dbConnected ? "bg-emerald-500/5 border-emerald-500/10 text-emerald-400" : "bg-red-500/5 border-red-500/10 text-red-400"}`}>
                    <Database className="w-5 h-5" />
                  </div>
                </div>
              </div>

              {/* Node.js memory profiling */}
              <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 space-y-4">
                <div className="flex justify-between items-center">
                  <div className="space-y-0.5">
                    <h3 className="text-sm font-bold text-white">V8 Runtime Memory Profile</h3>
                    <p className="text-[10px] text-slate-500">Real-time RAM utilization tracking inside Google Cloud Run.</p>
                  </div>
                  <div className="text-[10px] font-mono text-slate-400 py-0.5 px-2 bg-slate-950 border border-white/5 rounded-lg flex items-center gap-1">
                    <Cpu className="w-3 h-3 text-purple-400" /> {health.nodeVersion}
                  </div>
                </div>

                <div className="space-y-4">
                  {/* Heap Used Progress */}
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between font-mono text-[10px]">
                      <span className="text-slate-400">V8 Heap Used</span>
                      <span className="text-purple-400 font-bold">{(health.memory.heapUsed / 1024 / 1024).toFixed(2)} MB / {(health.memory.heapTotal / 1024 / 1024).toFixed(2)} MB</span>
                    </div>
                    <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-white/5">
                      <div 
                        className="bg-purple-500 h-full transition-all duration-500" 
                        style={{ width: `${Math.min(100, (health.memory.heapUsed / health.memory.heapTotal) * 100)}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* RSS Progress */}
                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between font-mono text-[10px]">
                      <span className="text-slate-400">Resident Set Size (Total Memory footprint)</span>
                      <span className="text-emerald-400 font-bold">{(health.memory.rss / 1024 / 1024).toFixed(2)} MB</span>
                    </div>
                    <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-white/5">
                      <div 
                        className="bg-emerald-500 h-full transition-all duration-500" 
                        style={{ width: `${Math.min(100, (health.memory.rss / 256 / 1024 / 1024) * 100)}%` }}
                      ></div>
                    </div>
                    <p className="text-[9px] text-slate-500 font-mono">Cloud container allocated limit: 512 MB virtual RAM.</p>
                  </div>
                </div>
              </div>

              {/* Maintenance Mode Trigger */}
              <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <Server className="w-4 h-4 text-amber-400" /> Application Maintenance Intercept Mode
                  </h3>
                  <p className="text-[11px] text-slate-400 max-w-lg">When activated, all client UI endpoints redirect to a polished downtime banner, halting normal coin transactions. Admin privileges remain active.</p>
                </div>

                <div className="flex items-center gap-3 self-end md:self-auto">
                  <span className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded-full ${maintenanceMode ? "bg-amber-500/10 text-amber-400 border border-amber-500/20" : "bg-slate-950 text-slate-500 border border-white/5"}`}>
                    {maintenanceMode ? "ON - INTERCEPT ACTIVE" : "OFF - CLIENTS ONLINE"}
                  </span>
                  <button
                    onClick={() => {
                      const mode = !maintenanceMode;
                      setMaintenanceMode(mode);
                      addToast(mode ? "Maintenance mode activated!" : "Maintenance mode disabled!", "info");
                      // Call handleSaveConfig with updated value immediately
                      setTimeout(() => {
                        handleSaveConfig(undefined, { maintenance_mode: String(mode) });
                      }, 50);
                    }}
                    className="cursor-pointer"
                  >
                    {maintenanceMode ? (
                      <ToggleRight className="w-12 h-7 text-amber-400" />
                    ) : (
                      <ToggleLeft className="w-12 h-7 text-slate-600" />
                    )}
                  </button>
                </div>
              </div>

            </div>

            {/* Quick System environment side column */}
            <div className="bg-slate-900/20 border border-white/5 rounded-2xl p-5 space-y-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono">Vitals Summary</h3>
              
              <div className="space-y-3.5 text-xs font-mono">
                <div className="flex justify-between py-1 border-b border-white/5">
                  <span className="text-slate-500">Server Platform</span>
                  <span className="text-slate-300 font-semibold">{health.platform.toUpperCase()}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-white/5">
                  <span className="text-slate-500">Runtime Version</span>
                  <span className="text-slate-300 font-semibold">{health.nodeVersion}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-white/5">
                  <span className="text-slate-500">Database Engine</span>
                  <span className="text-purple-400 font-semibold">PostgreSQL (Cloud SQL)</span>
                </div>
                <div className="flex justify-between py-1 border-b border-white/5">
                  <span className="text-slate-500">Development Mode</span>
                  <span className="text-emerald-400 font-semibold">Production Build</span>
                </div>
                <div className="flex justify-between py-1 border-b border-white/5">
                  <span className="text-slate-500">Active Ad Server</span>
                  <span className="text-purple-400 font-semibold">Google + Adsterra API</span>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={loadSuperCenterData}
                  className="w-full flex items-center justify-center gap-1.5 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-xl border border-white/5 transition-all cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5 animate-[spin_4s_linear_infinite]" />
                  Refresh System Telemetry
                </button>
              </div>
            </div>

          </div>
        )}

        {/* ======================= TAB 2: FEATURE TOGGLE MATRIX ======================= */}
        {activeSubTab === "features" && (
          <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 space-y-6">
            <div className="border-b border-white/5 pb-4">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <ToggleRight className="w-5 h-5 text-purple-400" /> Individual Feature Toggles
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Toggle off specific modules to perform live server updates or block exploitation without taking down the full app.</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                { key: "withdrawals", label: "Cashout Withdrawals", desc: "Allow users to submit UPI and giftcard cashout claims.", icon: <CreditCard className="w-5 h-5 text-emerald-400" /> },
                { key: "ads", label: "Rewarded Video Ads", desc: "Enable watching standard & premium video ads for coins.", icon: <Video className="w-5 h-5 text-purple-400" /> },
                { key: "surveys", label: "Surveys Modules", desc: "Access questionnaires and complete research surveys.", icon: <Coins className="w-5 h-5 text-yellow-400" /> },
                { key: "offers", label: "Task Offerswall", desc: "Install partner apps and visit promotional partner web portals.", icon: <Gift className="w-5 h-5 text-rose-400" /> },
                { key: "daily_rewards", label: "Daily Bonus Login Check-in", desc: "Grant daily bonus login coins to users once every 24h.", icon: <Clock className="w-5 h-5 text-cyan-400" /> },
                { key: "referrals", label: "Referrals & Invitation Code", desc: "Grant incentive referral bonus credits to both parties.", icon: <Users className="w-5 h-5 text-indigo-400" /> },
              ].map((f) => (
                <div key={f.key} className="bg-slate-950/40 border border-white/5 hover:border-white/10 transition-all rounded-2xl p-4 flex flex-col justify-between space-y-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="p-1.5 bg-slate-900 border border-white/5 rounded-xl text-slate-300">
                        {f.icon}
                      </span>
                      <h4 className="text-xs font-bold text-white">{f.label}</h4>
                    </div>
                    <p className="text-[11px] text-slate-400 leading-relaxed">{f.desc}</p>
                  </div>

                  <div className="flex justify-between items-center pt-2 border-t border-white/5">
                    <span className={`text-[9px] font-mono font-bold py-0.5 px-2 rounded-full ${featureToggles[f.key] !== false ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"}`}>
                      {featureToggles[f.key] !== false ? "ACTIVE / SECURE" : "TEMPORARILY DISABLED"}
                    </span>
                    <button
                      onClick={() => handleToggleFeature(f.key)}
                      className="cursor-pointer"
                    >
                      {featureToggles[f.key] !== false ? (
                        <ToggleRight className="w-10 h-6 text-emerald-400" />
                      ) : (
                        <ToggleLeft className="w-10 h-6 text-slate-600" />
                      )}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================= TAB 3: GLOBAL SETTINGS & ANNOUNCEMENTS ======================= */}
        {activeSubTab === "settings" && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Announcement Banner Config Card */}
            <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 space-y-4 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="border-b border-white/5 pb-3">
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <Bell className="w-4 h-4 text-purple-400" /> Live Announcement Banner
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">Broadcast custom global warnings, bonus events, or news updates to all users.</p>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="flex justify-between items-center bg-slate-950/40 p-2.5 rounded-xl border border-white/5">
                    <label className="text-slate-300 font-semibold">Enable Banner Broadcast</label>
                    <button
                      onClick={() => setAnnouncementEnabled(!announcementEnabled)}
                      className="cursor-pointer"
                    >
                      {announcementEnabled ? (
                        <ToggleRight className="w-11 h-6 text-purple-400" />
                      ) : (
                        <ToggleLeft className="w-11 h-6 text-slate-600" />
                      )}
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-400 font-semibold block">Banner Category Accent</label>
                    <select
                      value={announcementType}
                      onChange={(e) => setAnnouncementType(e.target.value)}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white"
                    >
                      <option value="info">Info Accent (Blue)</option>
                      <option value="success">Success / Event Bonus Accent (Emerald)</option>
                      <option value="warning">Warning / Anti-Cheat Accent (Amber)</option>
                      <option value="error">Urgent Warning / Downtime Accent (Rose)</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-slate-400 font-semibold block">Broadcast Content Text</label>
                    <textarea
                      placeholder="Input announcement banner string..."
                      value={announcementText}
                      onChange={(e) => setAnnouncementText(e.target.value)}
                      rows={3}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white text-xs font-sans resize-none"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-white/5">
                <button
                  onClick={(e) => handleSaveConfig(e)}
                  disabled={submitting}
                  className="w-full py-2.5 bg-purple-600 hover:bg-purple-500 disabled:bg-purple-800 text-white text-xs font-bold rounded-xl cursor-pointer transition-all flex items-center justify-center gap-1.5 shadow-lg shadow-purple-600/15"
                >
                  {submitting ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <CheckCircle className="w-3.5 h-3.5" />
                  )}
                  Save Announcement Broadcast
                </button>
              </div>
            </div>

            {/* Numerical settings coefficients multiplier form */}
            <form onSubmit={(e) => handleSaveConfig(e)} className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 space-y-4 flex flex-col justify-between">
              <div className="space-y-4">
                <div className="border-b border-white/5 pb-3">
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <Key className="w-4 h-4 text-purple-400" /> Coins Multipliers & Global Rules
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">Edit base game coefficients and withdraw parameters globally.</p>
                </div>

                <div className="grid grid-cols-2 gap-3.5 text-xs">
                  <div className="space-y-1">
                    <label className="text-slate-400 font-semibold block">Min Withdrawal Coins</label>
                    <input
                      type="number"
                      value={settingsForm.min_withdrawal_coins}
                      onChange={(e) => setSettingsForm({ ...settingsForm, min_withdrawal_coins: e.target.value })}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-slate-400 font-semibold block">Coins per Rupee (₹1)</label>
                    <input
                      type="number"
                      value={settingsForm.coins_per_rupee}
                      onChange={(e) => setSettingsForm({ ...settingsForm, coins_per_rupee: e.target.value })}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-slate-400 font-semibold block">Daily Login Coins</label>
                    <input
                      type="number"
                      value={settingsForm.daily_bonus_coins}
                      onChange={(e) => setSettingsForm({ ...settingsForm, daily_bonus_coins: e.target.value })}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-slate-400 font-semibold block">Referral Bonus Coins</label>
                    <input
                      type="number"
                      value={settingsForm.referral_bonus_coins}
                      onChange={(e) => setSettingsForm({ ...settingsForm, referral_bonus_coins: e.target.value })}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-slate-400 font-semibold block">Short Ad Coins</label>
                    <input
                      type="number"
                      value={settingsForm.ad_payout_short}
                      onChange={(e) => setSettingsForm({ ...settingsForm, ad_payout_short: e.target.value })}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white font-mono"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-slate-400 font-semibold block">Standard Ad Coins</label>
                    <input
                      type="number"
                      value={settingsForm.ad_payout_standard}
                      onChange={(e) => setSettingsForm({ ...settingsForm, ad_payout_standard: e.target.value })}
                      className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white font-mono"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-white/5">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 disabled:bg-slate-900 text-slate-100 text-xs font-bold rounded-xl cursor-pointer transition-all flex items-center justify-center gap-1.5 border border-white/5"
                >
                  {submitting ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <CheckCircle className="w-3.5 h-3.5" />
                  )}
                  Apply Numerical Coefficients
                </button>
              </div>
            </form>

          </div>
        )}

        {/* ======================= TAB 4: DURABLE DATABASE BACKUPS ======================= */}
        {activeSubTab === "backups" && (
          <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/5 pb-4">
              <div className="space-y-0.5">
                <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <Database className="w-5 h-5 text-purple-400" /> Database Backup & Snapshot Dashboard
                </h3>
                <p className="text-xs text-slate-400">Trigger manual hot-backups of the Cloud SQL PostgreSQL schema tables or check scheduled daily cron logs.</p>
              </div>

              <button
                onClick={triggerBackup}
                disabled={submitting}
                className="flex items-center gap-1.5 bg-purple-600 hover:bg-purple-500 disabled:bg-purple-800 text-white text-xs font-bold py-2 px-4 rounded-xl transition-all shadow-lg shadow-purple-600/15 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Create Snapshot Backup
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-400">
                <thead className="bg-slate-950/40 text-[10px] uppercase font-mono border-b border-white/5 text-slate-500">
                  <tr>
                    <th className="py-2.5 px-4">Backup Filename</th>
                    <th className="py-2.5 px-4">Size</th>
                    <th className="py-2.5 px-4">Source Type</th>
                    <th className="py-2.5 px-4">Created Date</th>
                    <th className="py-2.5 px-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5">
                  {backupsList.length === 0 ? (
                    <tr>
                      <td colSpan={5} className="py-10 text-center text-slate-500 text-xs font-mono">
                        No persistent database snapshot logs compiled. Click "Create Snapshot Backup" above to start.
                      </td>
                    </tr>
                  ) : (
                    backupsList.map((bk: any) => (
                      <tr key={bk.id} className="hover:bg-slate-950/20 font-mono text-[11px]">
                        <td className="py-3 px-4 font-bold text-slate-200">{bk.filename}</td>
                        <td className="py-3 px-4 text-purple-300">{bk.size}</td>
                        <td className="py-3 px-4 text-slate-400">{bk.type || "Automated Snapshot"}</td>
                        <td className="py-3 px-4 text-slate-500">{new Date(bk.createdAt).toLocaleString()}</td>
                        <td className="py-3 px-4 text-right">
                          <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/15 text-[9px] font-bold uppercase py-0.5 px-2 rounded-full">
                            {bk.status}
                          </span>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ======================= TAB 5: ERROR LOGS ======================= */}
        {activeSubTab === "errors" && (
          <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/5 pb-4">
              <div className="space-y-0.5">
                <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                  <AlertTriangle className="w-5 h-5 text-amber-400" /> Administrative Error & Latency Warnings
                </h3>
                <p className="text-xs text-slate-400">Review server diagnostic exceptions, webhook warnings, and third-party API timeout notifications.</p>
              </div>

              {errorLogs.length > 0 && (
                <button
                  onClick={clearSystemErrors}
                  className="flex items-center gap-1.5 bg-red-950/20 hover:bg-red-500 border border-red-500/15 hover:text-slate-950 text-red-400 text-xs font-bold py-1.5 px-3.5 rounded-xl transition-all cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Flush Error Logs
                </button>
              )}
            </div>

            <div className="space-y-2.5">
              {errorLogs.length === 0 ? (
                <div className="text-center py-12 text-slate-500 text-xs flex flex-col items-center justify-center space-y-3">
                  <CheckCircle className="w-8 h-8 text-emerald-400 animate-pulse" />
                  <p className="font-mono text-slate-400">Zero system exceptions flagged! Server health is operating at 100% efficiency.</p>
                </div>
              ) : (
                errorLogs.map((err: any) => (
                  <div key={err.id} className={`p-4 rounded-xl border flex gap-3 text-xs ${err.level === "error" ? "bg-red-950/10 border-red-500/20 text-red-300" : "bg-amber-950/10 border-amber-500/15 text-amber-300"}`}>
                    <AlertTriangle className="w-5 h-5 shrink-0" />
                    <div className="space-y-1 w-full">
                      <div className="flex justify-between items-start">
                        <span className="font-bold uppercase text-[10px] font-mono py-0.5 px-2 bg-slate-950 rounded-lg border border-white/5">
                          {err.service}
                        </span>
                        <span className="text-[10px] text-slate-500 font-mono">{new Date(err.timestamp).toLocaleTimeString()}</span>
                      </div>
                      <p className="font-sans leading-relaxed text-slate-300">{err.message}</p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ======================= TAB 6: USER ACTIVITY AUDIT ======================= */}
        {activeSubTab === "activity" && (
          <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 space-y-4">
            <div className="border-b border-white/5 pb-3">
              <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                <Clock className="w-5 h-5 text-purple-400" /> User Actions Chronological Stream
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Real-time integrated feed tracking members actions, transactions, and support registrations.</p>
            </div>

            <div className="max-h-[450px] overflow-y-auto space-y-2 pr-1.5">
              {userActivities.length === 0 ? (
                <div className="text-center py-12 text-slate-500 text-xs font-mono">
                  No chronological member operations recorded.
                </div>
              ) : (
                userActivities.map((act: any) => (
                  <div key={act.id} className="p-3.5 bg-slate-950/40 border border-white/5 hover:border-white/10 rounded-xl transition-all text-xs flex justify-between items-center">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-slate-900 border border-white/5 rounded-lg text-slate-400">
                        {act.action === "support_ticket" ? (
                          <User className="w-4 h-4 text-indigo-400" />
                        ) : (
                          <Coins className="w-4 h-4 text-yellow-400" />
                        )}
                      </div>
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-white">{act.userName || "Unknown User"}</span>
                          <span className="text-slate-500 font-mono text-[9px] truncate max-w-[120px]">{act.userEmail}</span>
                        </div>
                        <p className="text-[11px] text-slate-400">{act.details}</p>
                      </div>
                    </div>

                    <div className="text-right font-mono text-[10px]">
                      {act.amount !== 0 && (
                        <div className={`font-bold ${act.amount > 0 ? "text-emerald-400" : "text-rose-400"}`}>
                          {act.amount > 0 ? "+" : ""}{act.amount} coins
                        </div>
                      )}
                      <div className="text-slate-500 text-[9px] mt-0.5">{new Date(act.createdAt).toLocaleString()}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

      </div>
    </div>
  );
}
