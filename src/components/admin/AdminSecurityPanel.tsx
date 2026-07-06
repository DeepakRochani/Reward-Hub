import React, { useState, useEffect } from "react";
import { ShieldAlert, ShieldCheck, Clipboard, Calendar, Search, RefreshCw, AlertTriangle, Key } from "lucide-react";

interface AdminSecurityPanelProps {
  fraudLogsList: any[];
  addToast: (msg: string, type: "success" | "error" | "info") => void;
}

export default function AdminSecurityPanel({ fraudLogsList, addToast }: AdminSecurityPanelProps) {
  const [securityTab, setSecurityTab] = useState<"fraud" | "audit">("fraud");
  const [auditLogsList, setAuditLogsList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const getAuthHeaders = async () => {
    const user = (window as any).firebaseUser || null;
    if (!user) return {};
    const token = await user.getIdToken();
    return {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
  };

  const loadAuditLogs = async () => {
    setLoading(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/activity-logs", { headers });
      const data = await res.json();
      if (res.ok) {
        setAuditLogsList(data);
      } else {
        addToast("Failed to retrieve administrative audit trails.", "error");
      }
    } catch (e: any) {
      addToast(e.message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (securityTab === "audit") {
      loadAuditLogs();
    }
  }, [securityTab]);

  // Filtering logs
  const filteredFraudLogs = fraudLogsList.filter((log) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      (log.userName && log.userName.toLowerCase().includes(query)) ||
      (log.userEmail && log.userEmail.toLowerCase().includes(query)) ||
      (log.description && log.description.toLowerCase().includes(query)) ||
      (log.activityType && log.activityType.toLowerCase().includes(query))
    );
  });

  const filteredAuditLogs = auditLogsList.filter((log) => {
    if (!searchQuery) return true;
    const query = searchQuery.toLowerCase();
    return (
      (log.adminName && log.adminName.toLowerCase().includes(query)) ||
      (log.adminEmail && log.adminEmail.toLowerCase().includes(query)) ||
      (log.action && log.action.toLowerCase().includes(query)) ||
      (log.details && log.details.toLowerCase().includes(query))
    );
  });

  return (
    <div className="space-y-4">
      {/* Sub tabs header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900/40 border border-white/5 p-4 rounded-2xl">
        <div className="flex gap-2">
          <button
            onClick={() => setSecurityTab("fraud")}
            className={`py-2 px-4 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              securityTab === "fraud"
                ? "bg-red-500/10 border-red-500/20 text-red-400 shadow-md shadow-red-500/5"
                : "bg-slate-950/40 border-white/5 text-slate-400 hover:text-slate-300"
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
            Fraud Watch Alerts
          </button>
          <button
            onClick={() => setSecurityTab("audit")}
            className={`py-2 px-4 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              securityTab === "audit"
                ? "bg-purple-500/10 border-purple-500/20 text-purple-400 shadow-md shadow-purple-500/5"
                : "bg-slate-950/40 border-white/5 text-slate-400 hover:text-slate-300"
            }`}
          >
            <Clipboard className="w-4 h-4" />
            Admin Audit Trails
          </button>
        </div>

        {/* Search input for logs */}
        <div className="relative w-full sm:w-64">
          <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Search security log query..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950 border border-white/5 rounded-xl py-1.5 pl-8 pr-4 text-xs text-white focus:outline-none focus:ring-1 focus:ring-purple-500"
          />
        </div>
      </div>

      {/* Fraud Detection Watch Guard */}
      {securityTab === "fraud" && (
        <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
          {filteredFraudLogs.length === 0 ? (
            <div className="text-center py-16 bg-slate-900/10 border border-dashed border-white/5 rounded-2xl">
              <ShieldCheck className="w-8 h-8 text-emerald-400 mx-auto animate-pulse mb-2" />
              <p className="text-slate-400 text-xs font-semibold">Security systems secure.</p>
              <p className="text-slate-500 text-[10px] mt-0.5">No suspicious clone device or IP activity flagged.</p>
            </div>
          ) : (
            filteredFraudLogs.map((log) => (
              <div
                key={log.id}
                className="bg-slate-900/40 border border-red-500/10 rounded-xl p-4 space-y-2.5 shadow-sm"
              >
                <div className="flex justify-between items-start text-[10px]">
                  <div className="flex items-center gap-2">
                    <span className="text-red-400 font-bold bg-red-950/40 border border-red-900/25 px-2.5 py-0.5 rounded-lg uppercase tracking-wider text-[9px] font-mono">
                      {log.activityType.replace("_", " ")}
                    </span>
                    <span className="font-bold text-slate-300">
                      {log.userName || "Guest"} ({log.userEmail || "anonymous"})
                    </span>
                  </div>
                  <span className="text-slate-500 font-mono">{new Date(log.createdAt).toLocaleString()}</span>
                </div>

                <p className="text-slate-300 text-xs leading-relaxed font-sans">{log.description}</p>

                <div className="flex justify-between text-slate-500 pt-2 border-t border-white/5 text-[10px] font-mono">
                  <span>IP Logged: {log.ipAddress || "Unknown"}</span>
                  <span>Hardware Fingerprint: {log.deviceId ? log.deviceId.substring(0, 24) + "..." : "Unknown"}</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Admin Audit Logs */}
      {securityTab === "audit" && (
        <div className="space-y-2 max-h-[420px] overflow-y-auto pr-1">
          {loading ? (
            <div className="text-center py-12 flex flex-col items-center justify-center space-y-2">
              <RefreshCw className="w-6 h-6 text-purple-400 animate-spin" />
              <p className="text-xs text-slate-500">Retrieving operational logs...</p>
            </div>
          ) : filteredAuditLogs.length === 0 ? (
            <div className="text-center py-16 bg-slate-900/10 border border-dashed border-white/5 rounded-2xl">
              <Key className="w-8 h-8 text-purple-400 mx-auto animate-pulse mb-2" />
              <p className="text-slate-400 text-xs font-semibold">No operational updates logged.</p>
              <p className="text-slate-500 text-[10px] mt-0.5">Admin transactions will appear here as they occur.</p>
            </div>
          ) : (
            filteredAuditLogs.map((log) => (
              <div
                key={log.id}
                className="bg-slate-900/40 border border-white/5 rounded-xl p-4 space-y-2.5 shadow-sm"
              >
                <div className="flex justify-between items-start text-[10px]">
                  <div className="flex items-center gap-2">
                    <span className="text-purple-400 font-bold bg-purple-950/40 border border-purple-900/25 px-2.5 py-0.5 rounded-lg uppercase tracking-wider text-[9px] font-mono">
                      {log.action.replace("_", " ")}
                    </span>
                    <span className="font-bold text-slate-300">
                      {log.adminName || "Administrator"} ({log.adminEmail || "Root"})
                    </span>
                  </div>
                  <span className="text-slate-500 font-mono">{new Date(log.createdAt).toLocaleString()}</span>
                </div>

                <p className="text-slate-300 text-xs leading-relaxed font-sans">{log.details}</p>

                <div className="flex justify-between text-slate-500 pt-2 border-t border-white/5 text-[10px] font-mono">
                  <span>Authorized Terminal IP: {log.ipAddress || "Unknown"}</span>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
