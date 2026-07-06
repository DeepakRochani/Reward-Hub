import React, { useState, useEffect } from "react";
import {
  Plus,
  Edit2,
  Trash2,
  ToggleLeft,
  ToggleRight,
  Search,
  RefreshCw,
  Clock,
  Eye,
  Settings,
  Tv,
  CheckCircle,
  XCircle,
  Activity,
  Award,
  Coins,
  Smartphone,
  Laptop,
  Monitor,
  Filter,
  BarChart3,
  HelpCircle,
  Link,
  Info
} from "lucide-react";

interface AdsterraAd {
  id: number;
  adName: string;
  adType: string;
  placementName: string;
  adCode: string;
  status: string;
  impressions: number;
  clicks: number;
  dailyImpressionLimit: number;
  deviceTargeting: string;
  createdAt: string;
  updatedAt: string;
}

interface AdsterraAnalytics {
  totalAds: number;
  activeAds: number;
  disabledAds: number;
  totalImpressions: number;
  totalClicks: number;
  ctr: string;
  placementUsage: { location: string; count: number }[];
}

interface AdminAdsterraManagementProps {
  addToast: (msg: string, type: "success" | "error" | "info") => void;
}

const SUPPORTED_TYPES = [
  "Social Bar",
  "Popunder",
  "Native Banner",
  "Banner 300x250",
  "Banner 728x90",
  "Banner 160x600",
  "Banner 320x50",
  "Direct Link / Smart Link",
  "Interstitial",
  "Custom Ad Code"
];

const PLACEMENT_LOCATIONS = [
  "Homepage Top",
  "Homepage Middle",
  "Homepage Bottom",
  "Dashboard Top",
  "Dashboard Sidebar",
  "Dashboard Footer",
  "Profile Page",
  "Rewards Page",
  "Withdrawal Page"
];

export default function AdminAdsterraManagement({ addToast }: AdminAdsterraManagementProps) {
  const [ads, setAds] = useState<AdsterraAd[]>([]);
  const [analytics, setAnalytics] = useState<AdsterraAnalytics | null>(null);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingAd, setEditingAd] = useState<AdsterraAd | null>(null);
  const [previewAd, setPreviewAd] = useState<AdsterraAd | null>(null);

  // Form states
  const [form, setForm] = useState({
    adName: "",
    adType: "Banner 300x250",
    placementName: "Homepage Top",
    adCode: "",
    status: "enabled",
    dailyImpressionLimit: "0",
    deviceTargeting: "all"
  });

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");

  const getAuthHeaders = async () => {
    const user = (window as any).firebaseUser || null;
    if (!user) return {};
    const token = await user.getIdToken();
    return {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json"
    };
  };

  const fetchAds = async () => {
    setLoading(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/adsterra-ads", { headers });
      if (res.ok) {
        const data = await res.json();
        setAds(data);
      } else {
        addToast("Failed to fetch Adsterra configurations.", "error");
      }
    } catch (e: any) {
      addToast(e.message || "Network error while loading ads.", "error");
    } finally {
      setLoading(false);
    }
  };

  const fetchAnalytics = async () => {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/adsterra-ads/analytics", { headers });
      if (res.ok) {
        const data = await res.json();
        setAnalytics(data);
      }
    } catch (e: any) {
      console.error("Failed to load Adsterra analytics:", e);
    }
  };

  const loadData = () => {
    fetchAds();
    fetchAnalytics();
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleOpenModal = (ad: AdsterraAd | null = null) => {
    if (ad) {
      setEditingAd(ad);
      setForm({
        adName: ad.adName,
        adType: ad.adType,
        placementName: ad.placementName,
        adCode: ad.adCode,
        status: ad.status,
        dailyImpressionLimit: String(ad.dailyImpressionLimit || 0),
        deviceTargeting: ad.deviceTargeting || "all"
      });
    } else {
      setEditingAd(null);
      setForm({
        adName: "",
        adType: "Banner 300x250",
        placementName: "Homepage Top",
        adCode: "",
        status: "enabled",
        dailyImpressionLimit: "0",
        deviceTargeting: "all"
      });
    }
    setModalOpen(true);
  };

  const handleSaveAd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.adName.trim() || !form.adCode.trim()) {
      addToast("Ad Name and Ad Code are required fields.", "error");
      return;
    }

    try {
      const headers = await getAuthHeaders();
      const body = {
        ...form,
        id: editingAd ? editingAd.id : undefined,
        dailyImpressionLimit: parseInt(form.dailyImpressionLimit) || 0
      };

      const res = await fetch("/api/admin/adsterra-ads", {
        method: "POST",
        headers,
        body: JSON.stringify(body)
      });

      if (res.ok) {
        addToast(
          editingAd
            ? "Adsterra ad campaign updated successfully."
            : "New Adsterra campaign added successfully.",
          "success"
        );
        setModalOpen(false);
        loadData();
      } else {
        const err = await res.json();
        addToast(err.error || "Failed to save Adsterra configuration.", "error");
      }
    } catch (e: any) {
      addToast(e.message || "Network error while saving campaign.", "error");
    }
  };

  const handleDeleteAd = async (id: number) => {
    if (!window.confirm("Are you sure you want to permanently delete this Adsterra placement? This action cannot be undone.")) return;
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/adsterra-ads/${id}`, {
        method: "DELETE",
        headers
      });

      if (res.ok) {
        addToast("Adsterra placement deleted successfully.", "success");
        if (previewAd?.id === id) setPreviewAd(null);
        loadData();
      } else {
        const err = await res.json();
        addToast(err.error || "Failed to delete placement.", "error");
      }
    } catch (e: any) {
      addToast("Network error while deleting campaign.", "error");
    }
  };

  const handleToggleAd = async (ad: AdsterraAd) => {
    const newStatus = ad.status === "enabled" ? "disabled" : "enabled";
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/adsterra-ads", {
        method: "POST",
        headers,
        body: JSON.stringify({
          ...ad,
          status: newStatus
        })
      });

      if (res.ok) {
        addToast(`Ad "${ad.adName}" has been ${newStatus === "enabled" ? "enabled" : "disabled"}.`, "success");
        loadData();
      } else {
        const err = await res.json();
        addToast(err.error || "Failed to toggle status.", "error");
      }
    } catch (e: any) {
      addToast("Network error while updating status.", "error");
    }
  };

  // Filter ads
  const filteredAds = ads.filter((ad) => {
    const matchesSearch =
      ad.adName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ad.placementName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ad.adType.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesType = typeFilter === "all" || ad.adType === typeFilter;

    return matchesSearch && matchesType;
  });

  return (
    <div className="space-y-6">
      {/* 1. Analytics Deck */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-4.5 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-xl"></div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-500/10 rounded-xl flex items-center justify-center text-purple-400 border border-purple-500/20">
              <Tv className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Active Ad Units</p>
              <h4 className="text-lg font-extrabold text-white mt-0.5 font-mono">
                {analytics ? `${analytics.activeAds} / ${analytics.totalAds}` : "0 / 0"}
              </h4>
            </div>
          </div>
        </div>

        <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-4.5 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full blur-xl"></div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-500/10 rounded-xl flex items-center justify-center text-amber-400 border border-amber-500/20">
              <Activity className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Total Impressions</p>
              <h4 className="text-lg font-extrabold text-white mt-0.5 font-mono">
                {analytics ? analytics.totalImpressions.toLocaleString() : "0"}
              </h4>
            </div>
          </div>
        </div>

        <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-4.5 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-teal-500/5 rounded-full blur-xl"></div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-teal-500/10 rounded-xl flex items-center justify-center text-teal-400 border border-teal-500/20">
              <Plus className="w-5 h-5 rotate-45" />
            </div>
            <div>
              <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Clicks Tracked</p>
              <h4 className="text-lg font-extrabold text-white mt-0.5 font-mono">
                {analytics ? analytics.totalClicks.toLocaleString() : "0"}
              </h4>
            </div>
          </div>
        </div>

        <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-4.5 shadow-lg relative overflow-hidden">
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/5 rounded-full blur-xl"></div>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-500/10 rounded-xl flex items-center justify-center text-indigo-400 border border-indigo-500/20">
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">CTR Efficiency</p>
              <h4 className="text-lg font-extrabold text-white mt-0.5 font-mono">
                {analytics ? `${analytics.ctr}%` : "0.00%"}
              </h4>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Control Bar */}
      <div className="flex flex-col sm:flex-row gap-4 justify-between items-start sm:items-center bg-slate-900/20 border border-white/5 p-4 rounded-2xl shadow-sm">
        <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
          {/* Search Query */}
          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Search Adsterra ads..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-white/10 rounded-xl py-2 pl-9 pr-4 text-xs text-white focus:outline-none focus:ring-1 focus:ring-purple-500 font-medium"
            />
          </div>

          {/* Type Filter */}
          <div className="relative w-full sm:w-48">
            <Filter className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-3.5" />
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="w-full bg-slate-950 border border-white/10 rounded-xl py-2 pl-9 pr-4 text-xs text-white appearance-none focus:outline-none focus:ring-1 focus:ring-purple-500"
            >
              <option value="all">All Adsterra Types</option>
              {SUPPORTED_TYPES.map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
          <button
            onClick={loadData}
            className="p-2 bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white rounded-xl border border-white/5 transition duration-150 cursor-pointer"
            title="Refresh Ledger"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button
            onClick={() => handleOpenModal(null)}
            className="flex items-center gap-1.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold text-xs py-2 px-4 rounded-xl shadow-lg transition duration-150 cursor-pointer w-full sm:w-auto justify-center"
          >
            <Plus className="w-4 h-4" /> Add Adsterra Code
          </button>
        </div>
      </div>

      {/* 3. Main Data split container */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Ads list table */}
        <div className="lg:col-span-8 bg-slate-900/20 border border-white/5 rounded-2xl p-4.5 space-y-4 shadow-md">
          <div className="flex justify-between items-center pb-2 border-b border-white/5">
            <h3 className="font-extrabold text-white text-sm">Adsterra Placements Ledger</h3>
            <span className="text-[10px] font-mono text-slate-500">{filteredAds.length} units listed</span>
          </div>

          <div className="space-y-3.5 max-h-[550px] overflow-y-auto pr-1">
            {filteredAds.length === 0 ? (
              <div className="text-center py-12 text-slate-500 text-xs">
                No Adsterra ad codes found matching the query.
              </div>
            ) : (
              filteredAds.map((ad) => {
                const ctrPercent = ad.impressions > 0 ? ((ad.clicks / ad.impressions) * 100).toFixed(2) : "0.00";
                return (
                  <div
                    key={ad.id}
                    className={`p-4 rounded-xl border transition-all ${
                      previewAd?.id === ad.id
                        ? "bg-purple-950/20 border-purple-500/35 shadow-md shadow-purple-950/10"
                        : "bg-slate-950/40 border-white/5 hover:border-white/10"
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row justify-between items-start gap-3">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-extrabold text-white text-sm">{ad.adName}</h4>
                          <span className="text-[9px] bg-slate-900 border border-white/5 text-purple-400 px-2 py-0.5 rounded-full font-semibold">
                            {ad.adType}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 flex items-center gap-1">
                          <Tv className="w-3.5 h-3.5 text-slate-500" />
                          Placement Location: <span className="font-semibold text-slate-300 font-mono">{ad.placementName}</span>
                        </p>
                      </div>

                      <div className="flex items-center gap-2.5 sm:self-center shrink-0">
                        <button
                          onClick={() => handleToggleAd(ad)}
                          className="text-slate-400 hover:text-white transition cursor-pointer"
                          title={ad.status === "enabled" ? "Disable Ad" : "Enable Ad"}
                        >
                          {ad.status === "enabled" ? (
                            <ToggleRight className="w-7 h-7 text-emerald-400" />
                          ) : (
                            <ToggleLeft className="w-7 h-7 text-slate-600" />
                          )}
                        </button>
                        <button
                          onClick={() => setPreviewAd(previewAd?.id === ad.id ? null : ad)}
                          className={`p-1.5 rounded-lg border transition cursor-pointer ${
                            previewAd?.id === ad.id
                              ? "bg-purple-600/20 border-purple-500/30 text-purple-400"
                              : "bg-slate-900 border-white/5 text-slate-400 hover:text-white"
                          }`}
                          title="Preview Output"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleOpenModal(ad)}
                          className="p-1.5 bg-slate-900 hover:bg-slate-800 border border-white/5 text-slate-400 hover:text-white rounded-lg transition cursor-pointer"
                          title="Edit Ad"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteAd(ad.id)}
                          className="p-1.5 bg-red-950/20 hover:bg-red-950/40 border border-red-900/20 text-red-400 hover:text-red-300 rounded-lg transition cursor-pointer"
                          title="Delete Ad"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Stats & Metadata footer row */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mt-3 pt-3 border-t border-white/5 text-[10px] font-mono text-slate-500">
                      <div>
                        Impressions: <span className="text-white font-bold">{ad.impressions.toLocaleString()}</span>
                      </div>
                      <div>
                        Clicks: <span className="text-white font-bold">{ad.clicks.toLocaleString()}</span>
                      </div>
                      <div>
                        CTR Rate: <span className="text-purple-400 font-bold">{ctrPercent}%</span>
                      </div>
                      <div className="flex items-center gap-1">
                        Device: 
                        {ad.deviceTargeting === "mobile" && (
                          <span className="text-amber-400 font-bold flex items-center gap-0.5"><Smartphone className="w-3 h-3" /> Mobile</span>
                        )}
                        {ad.deviceTargeting === "desktop" && (
                          <span className="text-teal-400 font-bold flex items-center gap-0.5"><Laptop className="w-3 h-3" /> Desktop</span>
                        )}
                        {(!ad.deviceTargeting || ad.deviceTargeting === "all") && (
                          <span className="text-slate-400 font-bold flex items-center gap-0.5"><Monitor className="w-3 h-3" /> All</span>
                        )}
                      </div>
                    </div>

                    {ad.dailyImpressionLimit > 0 && (
                      <div className="mt-1.5 text-[10px] text-slate-500 bg-slate-950/30 border border-white/5 p-1 px-2 rounded-lg flex items-center gap-1 font-mono">
                        <Info className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                        <span>Daily capping target set: <strong className="text-white">{ad.dailyImpressionLimit} impressions</strong></span>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Dynamic Sidebar Preview Panel */}
        <div className="lg:col-span-4 space-y-4">
          <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-4.5 space-y-4.5 shadow-lg">
            <h3 className="font-extrabold text-white text-sm flex items-center gap-1.5 border-b border-white/5 pb-2">
              <Eye className="w-4 h-4 text-purple-400" /> Ad Output Sandbox
            </h3>

            {!previewAd ? (
              <div className="py-12 border border-dashed border-white/5 rounded-xl text-center flex flex-col items-center justify-center space-y-3">
                <div className="w-10 h-10 bg-slate-900 border border-white/5 rounded-xl flex items-center justify-center text-slate-500 animate-pulse">
                  <Tv className="w-5 h-5" />
                </div>
                <div className="text-[11px] text-slate-500 max-w-[200px] leading-relaxed">
                  Click the eye icon <Eye className="w-3.5 h-3.5 inline mx-0.5" /> on any ad code to display its visual structure inside our sandboxed preview.
                </div>
              </div>
            ) : (
              <div className="space-y-3.5 animate-[fadeIn_0.2s_ease-out]">
                <div>
                  <h4 className="text-xs font-bold text-white font-mono uppercase tracking-wider">{previewAd.adName}</h4>
                  <p className="text-[10px] text-slate-500 mt-0.5 font-mono">Type: {previewAd.adType}</p>
                </div>

                <div className="bg-slate-950 border border-white/10 rounded-xl p-3 max-h-48 overflow-y-auto font-mono text-[9px] text-purple-300 leading-normal select-all">
                  {previewAd.adCode}
                </div>

                {/* Live simulation frame preview */}
                <div className="border border-white/5 rounded-xl p-2.5 bg-slate-950 flex flex-col items-center justify-center min-h-[150px]">
                  <span className="text-[9px] text-slate-500 uppercase tracking-widest font-mono mb-2">Live Render Iframe (Simulated)</span>
                  
                  {previewAd.adType === "Direct Link / Smart Link" ? (
                    <div className="text-center p-3.5 border border-purple-500/20 bg-purple-950/10 rounded-lg text-[11px] max-w-full">
                      <span className="text-amber-400 font-extrabold block mb-1">🔗 Direct Smart Link URL</span>
                      <a href={previewAd.adCode} target="_blank" rel="noopener noreferrer" className="text-indigo-400 hover:underline break-all font-mono font-semibold text-[10px]">
                        {previewAd.adCode}
                      </a>
                    </div>
                  ) : (
                    <iframe
                      srcDoc={`
                        <html>
                          <body style="margin: 0; padding: 10; display: flex; justify-content: center; align-items: center; background: transparent; color: #94a3b8; font-family: sans-serif; font-size: 11px; text-align: center;">
                            <div style="border: 1px dashed rgba(168, 85, 247, 0.2); padding: 15; border-radius: 8px; background: rgba(168, 85, 247, 0.05); width: 100%;">
                              ${previewAd.adCode.replace(/<script[\s\S]*?>[\s\S]*?<\/script>/gi, "<!-- scripts omitted from simple inline sandbox -->")}
                              <div style="margin-top: 10px; font-weight: bold; color: #a855f7;">[Adsterra Block Output]</div>
                            </div>
                          </body>
                        </html>
                      `}
                      className="w-full border-0 h-32 bg-transparent rounded-lg"
                      title="Adsterra Sandboxed Code"
                    />
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* 4. Form Creation Modal overlay */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-[fadeIn_0.15s_ease-out]">
          <div className="w-full max-w-lg bg-slate-900 border border-white/10 rounded-2xl p-6 space-y-4 shadow-2xl relative">
            <button
              onClick={() => setModalOpen(false)}
              className="absolute top-4 right-4 text-slate-500 hover:text-white transition text-lg font-mono cursor-pointer"
            >
              ×
            </button>

            <div>
              <h3 className="text-base font-extrabold text-white flex items-center gap-2">
                <Tv className="w-5 h-5 text-purple-400" />
                {editingAd ? `Edit Adsterra Campaign` : `Add New Adsterra Campaign`}
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Configure and integrate custom script tags from your Adsterra publishers portal.</p>
            </div>

            <form onSubmit={handleSaveAd} className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">Ad Name / Campaign Label</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g., Homepage Banner 300x250"
                    value={form.adName}
                    onChange={(e) => setForm({ ...form, adName: e.target.value })}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">Adsterra Format Type</label>
                  <select
                    value={form.adType}
                    onChange={(e) => setForm({ ...form, adType: e.target.value })}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white"
                  >
                    {SUPPORTED_TYPES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">App Placement Location</label>
                  <select
                    value={form.placementName}
                    onChange={(e) => setForm({ ...form, placementName: e.target.value })}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white animate-pulse-once"
                  >
                    {PLACEMENT_LOCATIONS.map((loc) => (
                      <option key={loc} value={loc}>{loc}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">Device-Specific Targeting</label>
                  <select
                    value={form.deviceTargeting}
                    onChange={(e) => setForm({ ...form, deviceTargeting: e.target.value })}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white"
                  >
                    <option value="all">All Devices (Unrestricted)</option>
                    <option value="mobile">Mobile-Only Devices</option>
                    <option value="desktop">Desktop-Only Devices</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Daily Impression Capping Target (0 for Uncapped)</label>
                <input
                  type="number"
                  placeholder="0"
                  value={form.dailyImpressionLimit}
                  onChange={(e) => setForm({ ...form, dailyImpressionLimit: e.target.value })}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white font-mono"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <label className="block text-slate-400 font-semibold">Adsterra HTML Script Tag / Direct URL</label>
                  <span className="text-[10px] text-indigo-400 hover:underline cursor-pointer flex items-center gap-0.5" onClick={() => {
                    if (form.adType === "Direct Link / Smart Link") {
                      setForm({ ...form, adCode: "https://your-adsterra-directlink.com/click/xyz" });
                    } else {
                      setForm({ ...form, adCode: `<script type="text/javascript">\n\tatOptions = {\n\t\t'key' : 'adsterra_format_placement_hash_key',\n\t\t'format' : 'iframe'\n\t};\n</script>\n<script type="text/javascript" src="https://www.example.com/adsterra-banner.js"></script>` });
                    }
                  }}>
                    Insert Sample Code
                  </span>
                </div>
                <textarea
                  required
                  rows={5}
                  placeholder={
                    form.adType === "Direct Link / Smart Link"
                      ? "Paste direct sponsor URL: e.g. https://syndication.exdynsrv.com/splash.php?idzone=..."
                      : "Paste JavaScript block, script tags or standard iframe code from Adsterra panel."
                  }
                  value={form.adCode}
                  onChange={(e) => setForm({ ...form, adCode: e.target.value })}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white font-mono text-[10px] leading-relaxed focus:ring-1 focus:ring-purple-500"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="w-full bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold py-2.5 rounded-xl transition duration-150 cursor-pointer"
                >
                  Discard Changes
                </button>
                <button
                  type="submit"
                  className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold py-2.5 rounded-xl transition duration-150 cursor-pointer"
                >
                  {editingAd ? "Update Campaign" : "Publish Campaign"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
