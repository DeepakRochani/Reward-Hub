import React, { useState, useEffect } from "react";
import AdminAdsterraManagement from "./AdminAdsterraManagement.tsx";
import {
  Tv,
  Plus,
  Edit2,
  Trash2,
  Settings,
  TrendingUp,
  Activity,
  Award,
  ToggleLeft,
  ToggleRight,
  RefreshCw,
  Search,
  CheckCircle,
  XCircle,
  Clock,
  Coins,
  DollarSign,
  Layers,
  FileText,
  UserCheck,
  AlertTriangle,
  Code,
  Eye,
  MapPin,
  BarChart3
} from "lucide-react";

interface AdminAdManagementProps {
  addToast: (msg: string, type: "success" | "error" | "info") => void;
}

export default function AdminAdManagement({ addToast }: AdminAdManagementProps) {
  // Current active sub-section in Ad Management
  const [activeSubTab, setActiveSubTab] = useState<"analytics" | "providers" | "placements" | "rewards" | "google-ads" | "adsterra">("google-ads");

  // Google Ads States
  const [googleAdsList, setGoogleAdsList] = useState<any[]>([]);
  const [googleAdsAnalytics, setGoogleAdsAnalytics] = useState<any>({
    totalAds: 0,
    activeAds: 0,
    disabledAds: 0,
    placementUsage: []
  });
  const [googleAdsLoading, setGoogleAdsLoading] = useState(false);
  const [isAdModalOpen, setIsAdModalOpen] = useState(false);
  const [editingAd, setEditingAd] = useState<any>(null);
  const [adForm, setAdForm] = useState({
    adName: "",
    adType: "Banner Ad",
    placementName: "Google AdSense Container",
    pageLocation: "Homepage Top",
    adCode: "",
    status: "enabled"
  });
  const [adSearchQuery, setAdSearchQuery] = useState("");
  const [adTypeFilter, setAdTypeFilter] = useState("all");
  const [previewAd, setPreviewAd] = useState<any | null>(null);

  // State arrays
  const [providers, setProviders] = useState<any[]>([]);
  const [placements, setPlacements] = useState<any[]>([]);
  const [analytics, setAnalytics] = useState<any>({
    totalCompletions: 0,
    totalCoinsIssued: 0,
    activePlacements: 0,
    dailyActivity: [],
    userStats: []
  });
  
  // Loading indicators
  const [loading, setLoading] = useState(false);

  // Modal / Form States
  const [isProviderModalOpen, setIsProviderModalOpen] = useState(false);
  const [editingProvider, setEditingProvider] = useState<any>(null);
  const [providerForm, setProviderForm] = useState({
    name: "",
    type: "Google Ad Manager",
    status: "enabled",
    notes: ""
  });

  const [isPlacementModalOpen, setIsPlacementModalOpen] = useState(false);
  const [editingPlacement, setEditingPlacement] = useState<any>(null);
  const [placementForm, setPlacementForm] = useState({
    providerId: "",
    name: "",
    placementId: "",
    adType: "Rewarded Video",
    rewardCoins: "100",
    status: "enabled"
  });

  const [rewardSettingsForm, setRewardSettingsForm] = useState({
    coins_per_completed_reward: "150",
    daily_earning_limit: "1500",
    max_rewards_per_day: "15",
    cooldown_between_rewards: "45"
  });
  const [savingSettings, setSavingSettings] = useState(false);

  // Search states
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

  // 1. Fetching logic
  const fetchProviders = async () => {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/ads/providers", { headers });
      if (res.ok) {
        const data = await res.json();
        setProviders(data);
      }
    } catch (e: any) {
      addToast("Failed to fetch ad networks.", "error");
    }
  };

  const fetchPlacements = async () => {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/ads/placements", { headers });
      if (res.ok) {
        const data = await res.json();
        setPlacements(data);
      }
    } catch (e: any) {
      addToast("Failed to fetch ad configurations.", "error");
    }
  };

  const fetchRewardSettings = async () => {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/ads/reward-settings", { headers });
      if (res.ok) {
        const data = await res.json();
        const settingsMap: any = {};
        data.forEach((item: any) => {
          settingsMap[item.key] = item.value;
        });
        setRewardSettingsForm({
          coins_per_completed_reward: settingsMap.coins_per_completed_reward || "150",
          daily_earning_limit: settingsMap.daily_earning_limit || "1500",
          max_rewards_per_day: settingsMap.max_rewards_per_day || "15",
          cooldown_between_rewards: settingsMap.cooldown_between_rewards || "45"
        });
      }
    } catch (e: any) {
      addToast("Failed to fetch ad reward settings.", "error");
    }
  };

  const fetchAnalytics = async () => {
    setLoading(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/ads/analytics", { headers });
      if (res.ok) {
        const data = await res.json();
        setAnalytics(data);
      }
    } catch (e: any) {
      addToast("Failed to load ad performance stats.", "error");
    } finally {
      setLoading(false);
    }
  };

  const fetchGoogleAds = async () => {
    setGoogleAdsLoading(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/google-ads", { headers });
      if (res.ok) {
        const data = await res.json();
        setGoogleAdsList(data);
      } else {
        addToast("Failed to fetch Google Ad campaigns.", "error");
      }
    } catch (e: any) {
      addToast("Failed to connect to Ad service.", "error");
    } finally {
      setGoogleAdsLoading(false);
    }
  };

  const fetchGoogleAdsAnalytics = async () => {
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/google-ads/analytics", { headers });
      if (res.ok) {
        const data = await res.json();
        setGoogleAdsAnalytics(data);
      }
    } catch (e: any) {
      console.error("Failed to fetch Google Ads stats:", e);
    }
  };

  const handleSaveGoogleAd = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const headers = await getAuthHeaders();
      const body = {
        ...adForm,
        id: editingAd ? editingAd.id : undefined
      };
      const res = await fetch("/api/admin/google-ads", {
        method: "POST",
        headers,
        body: JSON.stringify(body)
      });
      if (res.ok) {
        addToast(editingAd ? "Google Ad campaign updated!" : "New Google Ad campaign added successfully!", "success");
        setIsAdModalOpen(false);
        fetchGoogleAds();
        fetchGoogleAdsAnalytics();
      } else {
        const data = await res.json();
        addToast(data.error || "Failed to save Google Ad configuration.", "error");
      }
    } catch (e: any) {
      addToast(e.message || "Network error while saving Google Ad.", "error");
    }
  };

  const handleDeleteGoogleAd = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this Google Ad placement? This cannot be undone.")) return;
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/google-ads/${id}`, {
        method: "DELETE",
        headers
      });
      if (res.ok) {
        addToast("Google Ad placement configuration deleted.", "success");
        fetchGoogleAds();
        fetchGoogleAdsAnalytics();
      } else {
        const data = await res.json();
        addToast(data.error || "Failed to delete Google Ad.", "error");
      }
    } catch (e: any) {
      addToast("Network error while deleting Google Ad.", "error");
    }
  };

  const handleToggleGoogleAd = async (ad: any) => {
    const newStatus = ad.status === "enabled" ? "disabled" : "enabled";
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/google-ads", {
        method: "POST",
        headers,
        body: JSON.stringify({
          ...ad,
          status: newStatus
        })
      });
      if (res.ok) {
        addToast(`Ad "${ad.adName}" is now ${newStatus === "enabled" ? "enabled" : "disabled"}.`, "success");
        fetchGoogleAds();
        fetchGoogleAdsAnalytics();
      } else {
        const data = await res.json();
        addToast(data.error || "Failed to toggle status.", "error");
      }
    } catch (e: any) {
      addToast("Network error while toggling status.", "error");
    }
  };

  const handleOpenAdModal = (ad: any = null) => {
    if (ad) {
      setEditingAd(ad);
      setAdForm({
        adName: ad.adName,
        adType: ad.adType,
        placementName: ad.placementName,
        pageLocation: ad.pageLocation,
        adCode: ad.adCode,
        status: ad.status
      });
    } else {
      setEditingAd(null);
      setAdForm({
        adName: "",
        adType: "Banner Ad",
        placementName: "Google AdSense Container",
        pageLocation: "Homepage Top",
        adCode: "",
        status: "enabled"
      });
    }
    setIsAdModalOpen(true);
  };

  // Load active sub tab data
  useEffect(() => {
    if (activeSubTab === "analytics") {
      fetchAnalytics();
    } else if (activeSubTab === "providers") {
      fetchProviders();
    } else if (activeSubTab === "placements") {
      fetchProviders(); // Needed for selector
      fetchPlacements();
    } else if (activeSubTab === "rewards") {
      fetchRewardSettings();
    } else if (activeSubTab === "google-ads") {
      fetchGoogleAds();
      fetchGoogleAdsAnalytics();
    }
  }, [activeSubTab]);

  // Master refresh
  const handleMasterRefresh = () => {
    if (activeSubTab === "analytics") fetchAnalytics();
    if (activeSubTab === "providers") fetchProviders();
    if (activeSubTab === "placements") {
      fetchProviders();
      fetchPlacements();
    }
    if (activeSubTab === "rewards") fetchRewardSettings();
    if (activeSubTab === "google-ads") {
      fetchGoogleAds();
      fetchGoogleAdsAnalytics();
    }
    addToast("Ad management database refreshed!", "success");
  };

  // 2. Providers CRUDS
  const handleOpenProviderModal = (provider: any = null) => {
    if (provider) {
      setEditingProvider(provider);
      setProviderForm({
        name: provider.name,
        type: provider.type,
        status: provider.status,
        notes: provider.notes || ""
      });
    } else {
      setEditingProvider(null);
      setProviderForm({
        name: "",
        type: "Google Ad Manager",
        status: "enabled",
        notes: ""
      });
    }
    setIsProviderModalOpen(true);
  };

  const handleSaveProvider = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const headers = await getAuthHeaders();
      const url = editingProvider
        ? `/api/admin/ads/providers/${editingProvider.id}`
        : "/api/admin/ads/providers";
      const method = editingProvider ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers,
        body: JSON.stringify(providerForm)
      });

      if (res.ok) {
        addToast(
          editingProvider
            ? "Ad provider successfully updated!"
            : "Ad provider created and activated!",
          "success"
        );
        setIsProviderModalOpen(false);
        fetchProviders();
      } else {
        const err = await res.json();
        addToast(err.error || "An error occurred.", "error");
      }
    } catch (error: any) {
      addToast(error.message, "error");
    }
  };

  const handleToggleProvider = async (provider: any) => {
    const newStatus = provider.status === "enabled" ? "disabled" : "enabled";
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/ads/providers/${provider.id}`, {
        method: "PUT",
        headers,
        body: JSON.stringify({
          ...provider,
          status: newStatus
        })
      });

      if (res.ok) {
        addToast(`Provider ${provider.name} ${newStatus === "enabled" ? "enabled" : "disabled"}.`, "success");
        fetchProviders();
      }
    } catch (e: any) {
      addToast("Failed to toggle provider.", "error");
    }
  };

  const handleDeleteProvider = async (id: number) => {
    if (!window.confirm("Are you sure you want to delete this ad provider? This will permanently erase ALL associated placements!")) {
      return;
    }
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/ads/providers/${id}`, {
        method: "DELETE",
        headers
      });

      if (res.ok) {
        addToast("Ad provider and its placements removed.", "success");
        fetchProviders();
      }
    } catch (e: any) {
      addToast("Failed to delete provider.", "error");
    }
  };

  // 3. Placements CRUDS
  const handleOpenPlacementModal = (placement: any = null) => {
    if (placement) {
      setEditingPlacement(placement);
      setPlacementForm({
        providerId: placement.providerId ? String(placement.providerId) : "",
        name: placement.name,
        placementId: placement.placementId,
        adType: placement.adType,
        rewardCoins: String(placement.rewardCoins),
        status: placement.status
      });
    } else {
      setEditingPlacement(null);
      setPlacementForm({
        providerId: providers[0]?.id ? String(providers[0].id) : "",
        name: "",
        placementId: "",
        adType: "Rewarded Video",
        rewardCoins: "150",
        status: "enabled"
      });
    }
    setIsPlacementModalOpen(true);
  };

  const handleSavePlacement = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const headers = await getAuthHeaders();
      const url = editingPlacement
        ? `/api/admin/ads/placements/${editingPlacement.id}`
        : "/api/admin/ads/placements";
      const method = editingPlacement ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers,
        body: JSON.stringify({
          ...placementForm,
          providerId: placementForm.providerId ? parseInt(placementForm.providerId) : null,
          rewardCoins: parseInt(placementForm.rewardCoins)
        })
      });

      if (res.ok) {
        addToast(
          editingPlacement
            ? "Ad configuration revised successfully!"
            : "Ad placement spawned!",
          "success"
        );
        setIsPlacementModalOpen(false);
        fetchPlacements();
      } else {
        const err = await res.json();
        addToast(err.error || "An error occurred.", "error");
      }
    } catch (error: any) {
      addToast(error.message, "error");
    }
  };

  const handleTogglePlacement = async (placement: any) => {
    const newStatus = placement.status === "enabled" ? "disabled" : "enabled";
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/ads/placements/${placement.id}`, {
        method: "PUT",
        headers,
        body: JSON.stringify({
          ...placement,
          status: newStatus
        })
      });

      if (res.ok) {
        addToast(`Placement format ${placement.name} is now ${newStatus === "enabled" ? "active" : "deactivated"}.`, "success");
        fetchPlacements();
      }
    } catch (e: any) {
      addToast("Failed to toggle placement.", "error");
    }
  };

  const handleDeletePlacement = async (id: number) => {
    if (!window.confirm("Delete this ad placement configuration?")) return;
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/ads/placements/${id}`, {
        method: "DELETE",
        headers
      });

      if (res.ok) {
        addToast("Ad placement format deleted.", "success");
        fetchPlacements();
      }
    } catch (e: any) {
      addToast("Failed to delete placement.", "error");
    }
  };

  // 4. Save global Reward config
  const handleSaveRewardSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/ads/reward-settings", {
        method: "POST",
        headers,
        body: JSON.stringify({
          settings: {
            coins_per_completed_reward: parseInt(rewardSettingsForm.coins_per_completed_reward),
            daily_earning_limit: parseInt(rewardSettingsForm.daily_earning_limit),
            max_rewards_per_day: parseInt(rewardSettingsForm.max_rewards_per_day),
            cooldown_between_rewards: parseInt(rewardSettingsForm.cooldown_between_rewards)
          }
        })
      });

      if (res.ok) {
        addToast("Ad limit configurations synchronized successfully!", "success");
        fetchRewardSettings();
      } else {
        addToast("Failed to update configurations.", "error");
      }
    } catch (e: any) {
      addToast(e.message, "error");
    } finally {
      setSavingSettings(false);
    }
  };

  // Filter lists
  const filteredProviders = providers.filter((p) => {
    if (!searchQuery) return true;
    return (
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.type.toLowerCase().includes(searchQuery.toLowerCase())
    );
  });

  const filteredPlacements = placements.filter((p) => {
    if (!searchQuery) return true;
    return (
      p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.placementId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.adType.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.providerName && p.providerName.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  });

  return (
    <div className="space-y-6">
      {/* Upper Module header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900/40 border border-white/5 p-4 rounded-2xl">
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => { setActiveSubTab("analytics"); setSearchQuery(""); }}
            className={`py-2 px-3.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeSubTab === "analytics"
                ? "bg-purple-500/10 border-purple-500/20 text-purple-400 shadow-md shadow-purple-500/5"
                : "bg-slate-950/40 border-white/5 text-slate-400 hover:text-slate-300"
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            Performance Analytics
          </button>
          <button
            onClick={() => { setActiveSubTab("providers"); setSearchQuery(""); }}
            className={`py-2 px-3.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeSubTab === "providers"
                ? "bg-purple-500/10 border-purple-500/20 text-purple-400 shadow-md shadow-purple-500/5"
                : "bg-slate-950/40 border-white/5 text-slate-400 hover:text-slate-300"
            }`}
          >
            <Layers className="w-4 h-4" />
            Ad Networks
          </button>
          <button
            onClick={() => { setActiveSubTab("placements"); setSearchQuery(""); }}
            className={`py-2 px-3.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeSubTab === "placements"
                ? "bg-purple-500/10 border-purple-500/20 text-purple-400 shadow-md shadow-purple-500/5"
                : "bg-slate-950/40 border-white/5 text-slate-400 hover:text-slate-300"
            }`}
          >
            <Tv className="w-4 h-4" />
            Ad Formats
          </button>
          <button
            onClick={() => { setActiveSubTab("rewards"); setSearchQuery(""); }}
            className={`py-2 px-3.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeSubTab === "rewards"
                ? "bg-purple-500/10 border-purple-500/20 text-purple-400 shadow-md shadow-purple-500/5"
                : "bg-slate-950/40 border-white/5 text-slate-400 hover:text-slate-300"
            }`}
          >
            <Settings className="w-4 h-4" />
            Earning Limits
          </button>
          <button
            onClick={() => { setActiveSubTab("google-ads"); setSearchQuery(""); }}
            className={`py-2 px-3.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeSubTab === "google-ads"
                ? "bg-purple-500/10 border-purple-500/20 text-purple-400 shadow-md shadow-purple-500/5"
                : "bg-slate-950/40 border-white/5 text-slate-400 hover:text-slate-300"
            }`}
          >
            <Code className="w-4 h-4" />
            Google Ads
          </button>
          <button
            onClick={() => { setActiveSubTab("adsterra"); setSearchQuery(""); }}
            className={`py-2 px-3.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
              activeSubTab === "adsterra"
                ? "bg-purple-500/10 border-purple-500/20 text-purple-400 shadow-md shadow-purple-500/5"
                : "bg-slate-950/40 border-white/5 text-slate-400 hover:text-slate-300"
            }`}
          >
            <Tv className="w-4 h-4 text-purple-400" />
            Adsterra
          </button>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          {activeSubTab !== "rewards" && activeSubTab !== "analytics" && activeSubTab !== "google-ads" && activeSubTab !== "adsterra" && (
            <div className="relative w-full sm:w-48">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950 border border-white/5 rounded-xl py-1.5 pl-8 pr-4 text-xs text-white focus:outline-none focus:ring-1 focus:ring-purple-500 font-mono"
              />
            </div>
          )}
          <button
            onClick={handleMasterRefresh}
            className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl transition-all border border-white/5 cursor-pointer flex items-center gap-1 shrink-0 text-xs font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Sync
          </button>
        </div>
      </div>

      {/* Main viewport displays */}

      {/* SUB TAB 1: ANALYTICS OVERVIEW */}
      {activeSubTab === "analytics" && (
        <div className="space-y-6">
          {/* Key metrics grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 flex items-center gap-4 shadow-lg">
              <div className="w-11 h-11 bg-purple-500/10 rounded-xl flex items-center justify-center text-purple-400 border border-purple-500/20">
                <CheckCircle className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Total Ad Completions</p>
                <h4 className="text-xl font-extrabold text-white mt-0.5 font-mono">
                  {analytics.totalCompletions.toLocaleString()}
                </h4>
              </div>
            </div>

            <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 flex items-center gap-4 shadow-lg">
              <div className="w-11 h-11 bg-yellow-500/10 rounded-xl flex items-center justify-center text-yellow-400 border border-yellow-500/20">
                <Coins className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Total Coins Distributed</p>
                <h4 className="text-xl font-extrabold text-white mt-0.5 font-mono">
                  {analytics.totalCoinsIssued.toLocaleString()}
                </h4>
              </div>
            </div>

            <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 flex items-center gap-4 shadow-lg">
              <div className="w-11 h-11 bg-teal-500/10 rounded-xl flex items-center justify-center text-teal-400 border border-teal-500/20">
                <Tv className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] text-slate-500 font-semibold uppercase tracking-wider">Enabled Placements</p>
                <h4 className="text-xl font-extrabold text-white mt-0.5 font-mono">
                  {analytics.activePlacements}
                </h4>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Daily stats logs */}
            <div className="lg:col-span-2 bg-slate-900/20 border border-white/5 rounded-2xl p-4 space-y-4">
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-purple-400" /> Daily Completion Activity
                </h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Summary of views and payout coins for recent days.</p>
              </div>

              <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                {analytics.dailyActivity.length === 0 ? (
                  <p className="text-slate-500 text-xs text-center py-10">No recent completions recorded.</p>
                ) : (
                  analytics.dailyActivity.map((day: any) => (
                    <div key={day.day} className="bg-slate-950/40 border border-white/5 rounded-xl p-3 flex justify-between items-center text-xs">
                      <div>
                        <p className="font-bold text-white font-mono">{day.day}</p>
                        <p className="text-[10px] text-slate-500 mt-0.5">{day.count} successful views</p>
                      </div>
                      <div className="bg-purple-950/40 border border-purple-900/35 px-2.5 py-1 rounded-lg text-purple-400 font-mono font-bold text-[10px]">
                        +{day.coins} c
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Top users statistics logs */}
            <div className="lg:col-span-3 bg-slate-900/20 border border-white/5 rounded-2xl p-4 space-y-4">
              <div>
                <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <UserCheck className="w-3.5 h-3.5 text-purple-400" /> Top Earning Members
                </h3>
                <p className="text-[10px] text-slate-400 mt-0.5">Leaderboard of accounts with maximum earnings from ad integrations.</p>
              </div>

              <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                {analytics.userStats.length === 0 ? (
                  <p className="text-slate-500 text-xs text-center py-10">No user completions found.</p>
                ) : (
                  analytics.userStats.map((u: any, idx: number) => (
                    <div key={u.userId} className="bg-slate-950/40 border border-white/5 rounded-xl p-3 flex justify-between items-center text-xs">
                      <div className="flex items-center gap-2.5 truncate pr-2">
                        <span className="font-mono text-slate-500 font-bold shrink-0">#{idx + 1}</span>
                        <div className="truncate">
                          <p className="font-bold text-white truncate">{u.name || "Anonymous Member"}</p>
                          <p className="text-[10px] text-slate-500 font-mono truncate">{u.email}</p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <span className="font-mono text-emerald-400 font-extrabold font-mono text-[11px]">{u.coins.toLocaleString()} c</span>
                        <p className="text-[9px] text-slate-500 mt-0.5">{u.count} ad watches</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SUB TAB 2: AD PROVIDERS (NETWORKS) */}
      {activeSubTab === "providers" && (
        <div className="space-y-4 animate-[fadeIn_0.15s_ease-out]">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-sm font-bold text-white">Registered Ad Networks</h2>
              <p className="text-[11px] text-slate-400 mt-0.5">Integrate, manage, toggle and review network parameters.</p>
            </div>
            <button
              onClick={() => handleOpenProviderModal()}
              className="flex items-center gap-1 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold py-1.5 px-3.5 rounded-xl transition-all cursor-pointer shadow-md shadow-purple-600/15"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Partner Network
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredProviders.length === 0 ? (
              <div className="col-span-full text-center py-16 bg-slate-900/10 border border-dashed border-white/5 rounded-2xl">
                <AlertTriangle className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                <p className="text-slate-400 text-xs font-semibold">No ad networks matches.</p>
                <p className="text-slate-500 text-[10px] mt-0.5">Create a new partner network to begin linking ad formats.</p>
              </div>
            ) : (
              filteredProviders.map((p) => (
                <div key={p.id} className="bg-slate-900/40 border border-white/5 rounded-2xl p-4.5 space-y-4 shadow-md flex flex-col justify-between">
                  <div className="space-y-2.5">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-extrabold text-sm text-white">{p.name}</h4>
                        <span className="inline-block mt-1 font-mono text-[9px] font-bold bg-slate-950 px-2 py-0.5 rounded-md text-purple-400 uppercase tracking-wider">
                          {p.type}
                        </span>
                      </div>

                      <button
                        onClick={() => handleToggleProvider(p)}
                        className={`text-xs flex items-center cursor-pointer transition-all ${
                          p.status === "enabled" ? "text-emerald-400 hover:text-emerald-300" : "text-slate-500 hover:text-slate-400"
                        }`}
                      >
                        {p.status === "enabled" ? (
                          <ToggleRight className="w-8 h-8" />
                        ) : (
                          <ToggleLeft className="w-8 h-8" />
                        )}
                      </button>
                    </div>

                    <p className="text-slate-400 text-xs leading-relaxed italic pr-1">
                      {p.notes || "No supplementary remarks written."}
                    </p>
                  </div>

                  <div className="flex justify-between items-center pt-3 border-t border-white/5 mt-auto">
                    <span className="font-mono text-[9px] text-slate-500">
                      Added: {new Date(p.createdAt).toLocaleDateString()}
                    </span>

                    <div className="flex gap-2 text-xs font-bold">
                      <button
                        onClick={() => handleOpenProviderModal(p)}
                        className="p-1.5 hover:bg-slate-800 text-slate-300 rounded-lg hover:text-white transition-all cursor-pointer border border-white/0 hover:border-white/5"
                        title="Edit Network"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeleteProvider(p.id)}
                        className="p-1.5 hover:bg-red-950/40 text-red-400 hover:text-red-300 rounded-lg transition-all cursor-pointer border border-white/0 hover:border-red-900/20"
                        title="Remove Network"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* SUB TAB 3: AD FORMATS (PLACEMENTS) */}
      {activeSubTab === "placements" && (
        <div className="space-y-4 animate-[fadeIn_0.15s_ease-out]">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-sm font-bold text-white">Configured Ad Formats & Placements</h2>
              <p className="text-[11px] text-slate-400 mt-0.5">Spawning and mapping specific monetization formats with coin values.</p>
            </div>
            <button
              onClick={() => handleOpenPlacementModal()}
              className="flex items-center gap-1 bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold py-1.5 px-3.5 rounded-xl transition-all cursor-pointer shadow-md shadow-purple-600/15"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Ad Format
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredPlacements.length === 0 ? (
              <div className="col-span-full text-center py-16 bg-slate-900/10 border border-dashed border-white/5 rounded-2xl">
                <AlertTriangle className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                <p className="text-slate-400 text-xs font-semibold">No ad formats mapped.</p>
                <p className="text-slate-500 text-[10px] mt-0.5">Create your first ad format linking to a partner network to go live.</p>
              </div>
            ) : (
              filteredPlacements.map((p) => (
                <div key={p.id} className="bg-slate-900/40 border border-white/5 rounded-2xl p-4.5 space-y-4 shadow-md flex flex-col justify-between">
                  <div className="space-y-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-extrabold text-sm text-white">{p.name}</h4>
                        <p className="text-[10px] text-purple-400 font-mono mt-0.5">Network: {p.providerName || "No Network Linked"}</p>
                      </div>

                      <button
                        onClick={() => handleTogglePlacement(p)}
                        className={`text-xs flex items-center cursor-pointer transition-all ${
                          p.status === "enabled" ? "text-emerald-400 hover:text-emerald-300" : "text-slate-500 hover:text-slate-400"
                        }`}
                      >
                        {p.status === "enabled" ? (
                          <ToggleRight className="w-8 h-8" />
                        ) : (
                          <ToggleLeft className="w-8 h-8" />
                        )}
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3 bg-slate-950/40 border border-white/5 p-2.5 rounded-xl text-[11px] font-mono">
                      <div>
                        <span className="text-slate-500 block text-[9px] uppercase font-semibold">Placement API ID</span>
                        <span className="text-slate-300 select-all break-all">{p.placementId}</span>
                      </div>
                      <div>
                        <span className="text-slate-500 block text-[9px] uppercase font-semibold">Type Format</span>
                        <span className="text-slate-300">{p.adType}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-3 border-t border-white/5 mt-3">
                    <div className="flex items-center gap-1">
                      <Coins className="w-4 h-4 text-yellow-400 shrink-0" />
                      <span className="text-xs text-white font-extrabold font-mono">{p.rewardCoins} coins payout</span>
                    </div>

                    <div className="flex gap-2 text-xs font-bold">
                      <button
                        onClick={() => handleOpenPlacementModal(p)}
                        className="p-1.5 hover:bg-slate-800 text-slate-300 rounded-lg hover:text-white transition-all cursor-pointer border border-white/0 hover:border-white/5"
                        title="Edit format"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => handleDeletePlacement(p.id)}
                        className="p-1.5 hover:bg-red-950/40 text-red-400 hover:text-red-300 rounded-lg transition-all cursor-pointer border border-white/0 hover:border-red-900/20"
                        title="Remove format"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* SUB TAB 4: EARNING LIMITS / DYNAMIC SETTINGS */}
      {activeSubTab === "rewards" && (
        <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 space-y-5 animate-[fadeIn_0.15s_ease-out]">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
              <Settings className="w-4 h-4 text-purple-400" /> Configure Safety Earning & Spam Thresholds
            </h3>
            <p className="text-xs text-slate-400 mt-0.5">Tune limits, maximum caps, and anti-script watch constraints for users.</p>
          </div>

          <form onSubmit={handleSaveRewardSettings} className="space-y-4 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-400 mb-1.5 font-semibold">Coins Per Completed Ad Claim</label>
                <input
                  type="number"
                  required
                  value={rewardSettingsForm.coins_per_completed_reward}
                  onChange={(e) => setRewardSettingsForm({ ...rewardSettingsForm, coins_per_completed_reward: e.target.value })}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white font-mono"
                />
                <p className="text-[9px] text-slate-500 mt-1 leading-normal">Standard coefficient payout distributed dynamically if not specified on individual ad formats.</p>
              </div>

              <div>
                <label className="block text-slate-400 mb-1.5 font-semibold">Daily Earning Ceiling (Coins)</label>
                <input
                  type="number"
                  required
                  value={rewardSettingsForm.daily_earning_limit}
                  onChange={(e) => setRewardSettingsForm({ ...rewardSettingsForm, daily_earning_limit: e.target.value })}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white font-mono"
                />
                <p className="text-[9px] text-slate-500 mt-1 leading-normal">Maximum number of coins an account can claim from rewarded formats in a single UTC day.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-white/5 pt-4">
              <div>
                <label className="block text-slate-400 mb-1.5 font-semibold">Max Ad Completions Per Day</label>
                <input
                  type="number"
                  required
                  value={rewardSettingsForm.max_rewards_per_day}
                  onChange={(e) => setRewardSettingsForm({ ...rewardSettingsForm, max_rewards_per_day: e.target.value })}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white font-mono"
                />
                <p className="text-[9px] text-slate-500 mt-1 leading-normal">Total number of rewarded videos an account is allowed to submit completions for in 24 hours.</p>
              </div>

              <div>
                <label className="block text-slate-400 mb-1.5 font-semibold">Enforced Cooldown Period (Seconds)</label>
                <input
                  type="number"
                  required
                  value={rewardSettingsForm.cooldown_between_rewards}
                  onChange={(e) => setRewardSettingsForm({ ...rewardSettingsForm, cooldown_between_rewards: e.target.value })}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white font-mono"
                />
                <p className="text-[9px] text-slate-500 mt-1 leading-normal">Imposed dynamic delay interval to filter spam clicks, auto-bots, or fast API loops.</p>
              </div>
            </div>

            <button
              type="submit"
              disabled={savingSettings}
              className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 text-white font-bold py-3 rounded-xl mt-2 transition-all shadow-md shadow-purple-600/10 flex items-center justify-center gap-1.5 cursor-pointer text-xs"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${savingSettings ? "animate-spin" : ""}`} />
              {savingSettings ? "Synchronizing settings..." : "Commit Safety Coefficients"}
            </button>
          </form>
        </div>
      )}

      {/* SUB TAB: GOOGLE ADS */}
      {activeSubTab === "google-ads" && (
        <div className="space-y-6 animate-[fadeIn_0.15s_ease-out]">
          {/* Analytics Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-slate-900/40 border border-white/5 p-4 rounded-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-3 opacity-10">
                <Code className="w-12 h-12 text-purple-400" />
              </div>
              <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Total Ads</p>
              <h4 className="text-2xl font-extrabold text-white mt-1 font-mono">
                {googleAdsAnalytics.totalAds || 0}
              </h4>
              <p className="text-[10px] text-slate-400 mt-1">Configured campaigns</p>
            </div>

            <div className="bg-slate-900/40 border border-white/5 p-4 rounded-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-3 opacity-10">
                <CheckCircle className="w-12 h-12 text-emerald-400" />
              </div>
              <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Active Ads</p>
              <h4 className="text-2xl font-extrabold text-emerald-400 mt-1 font-mono">
                {googleAdsAnalytics.activeAds || 0}
              </h4>
              <p className="text-[10px] text-slate-400 mt-1">Rendering on frontend</p>
            </div>

            <div className="bg-slate-900/40 border border-white/5 p-4 rounded-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-3 opacity-10">
                <XCircle className="w-12 h-12 text-red-400" />
              </div>
              <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Disabled Ads</p>
              <h4 className="text-2xl font-extrabold text-red-400 mt-1 font-mono">
                {googleAdsAnalytics.disabledAds || 0}
              </h4>
              <p className="text-[10px] text-slate-400 mt-1">Suspended placements</p>
            </div>

            <div className="bg-slate-900/40 border border-white/5 p-4 rounded-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-3 opacity-10">
                <BarChart3 className="w-12 h-12 text-purple-400" />
              </div>
              <p className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Placement Usage</p>
              <h4 className="text-base font-extrabold text-white mt-2 truncate">
                {googleAdsAnalytics.placementUsage && googleAdsAnalytics.placementUsage.length > 0
                  ? `${googleAdsAnalytics.placementUsage[0].location} (${googleAdsAnalytics.placementUsage[0].count})`
                  : "None active"}
              </h4>
              <p className="text-[10px] text-slate-400 mt-0.5">Top rendering slot</p>
            </div>
          </div>

          {/* Controls Row */}
          <div className="flex flex-col md:flex-row gap-3 bg-slate-900/20 border border-white/5 p-4 rounded-2xl justify-between items-stretch md:items-center">
            <div className="flex flex-col sm:flex-row gap-2 flex-1">
              <div className="relative flex-1 max-w-md">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-3" />
                <input
                  type="text"
                  placeholder="Search by campaign name, code keywords..."
                  value={adSearchQuery}
                  onChange={(e) => setAdSearchQuery(e.target.value)}
                  className="w-full bg-slate-950/80 border border-white/10 rounded-xl py-2 pl-9 pr-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-purple-500"
                />
              </div>

              <select
                value={adTypeFilter}
                onChange={(e) => setAdTypeFilter(e.target.value)}
                className="bg-slate-950/80 border border-white/10 rounded-xl px-3 py-2 text-xs text-white focus:outline-none"
              >
                <option value="all">All Ad Types</option>
                <option value="Banner Ad">Banner Ad</option>
                <option value="Responsive Display Ad">Responsive Display Ad</option>
                <option value="In-Article Ad">In-Article Ad</option>
                <option value="In-Feed Ad">In-Feed Ad</option>
                <option value="Multiplex Ad">Multiplex Ad</option>
                <option value="Anchor Ad">Anchor Ad</option>
                <option value="Vignette Ad">Vignette Ad</option>
                <option value="Rewarded Ad">Rewarded Ad</option>
                <option value="Custom HTML Ad Code">Custom HTML Ad Code</option>
              </select>
            </div>

            <button
              onClick={() => handleOpenAdModal()}
              className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-md shadow-purple-600/10"
            >
              <Plus className="w-4 h-4" />
              Add Google Ad Campaign
            </button>
          </div>

          {/* Ad List */}
          {googleAdsLoading ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-3">
              <RefreshCw className="w-8 h-8 text-purple-500 animate-spin" />
              <p className="text-xs text-slate-400">Loading Google Ad codes...</p>
            </div>
          ) : googleAdsList.length === 0 ? (
            <div className="bg-slate-900/20 border border-white/5 rounded-2xl p-12 text-center space-y-3">
              <div className="mx-auto w-12 h-12 rounded-full bg-slate-950 flex items-center justify-center border border-white/5">
                <Code className="w-5 h-5 text-slate-500" />
              </div>
              <h4 className="text-sm font-bold text-white">No Google Ad Placements Configured</h4>
              <p className="text-xs text-slate-400 max-w-sm mx-auto">
                Paste Google AdSense, Ad Manager, or custom scripts to render interactive responsive ad units on your dashboard.
              </p>
              <button
                onClick={() => handleOpenAdModal()}
                className="bg-purple-600/10 hover:bg-purple-600/20 text-purple-400 border border-purple-500/10 px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Configure First Campaign
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {googleAdsList
                .filter((ad) => {
                  const matchesSearch =
                    ad.adName.toLowerCase().includes(adSearchQuery.toLowerCase()) ||
                    ad.placementName.toLowerCase().includes(adSearchQuery.toLowerCase()) ||
                    ad.pageLocation.toLowerCase().includes(adSearchQuery.toLowerCase());
                  const matchesType = adTypeFilter === "all" || ad.adType === adTypeFilter;
                  return matchesSearch && matchesType;
                })
                .map((ad) => (
                  <div
                    key={ad.id}
                    className="bg-slate-900/40 border border-white/5 rounded-2xl p-4 flex flex-col justify-between hover:border-purple-500/20 transition-all relative group"
                  >
                    <div className="space-y-3">
                      <div className="flex justify-between items-start">
                        <div className="space-y-1">
                          <h4 className="font-extrabold text-sm text-white">{ad.adName}</h4>
                          <div className="flex flex-wrap gap-1.5">
                            <span className="text-[9px] font-bold bg-purple-500/15 border border-purple-500/10 text-purple-300 rounded px-1.5 py-0.5">
                              {ad.adType}
                            </span>
                            <span className="text-[9px] font-bold bg-blue-500/15 border border-blue-500/10 text-blue-300 rounded px-1.5 py-0.5 flex items-center gap-1">
                              <MapPin className="w-2.5 h-2.5 shrink-0" /> {ad.pageLocation}
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={() => handleToggleGoogleAd(ad)}
                          className={`text-xs flex items-center cursor-pointer transition-all ${
                            ad.status === "enabled" ? "text-emerald-400 hover:text-emerald-300" : "text-slate-500 hover:text-slate-400"
                          }`}
                        >
                          {ad.status === "enabled" ? (
                            <ToggleRight className="w-8 h-8" />
                          ) : (
                            <ToggleLeft className="w-8 h-8" />
                          )}
                        </button>
                      </div>

                      <div className="bg-slate-950/60 border border-white/5 p-2.5 rounded-xl text-[10px] font-mono space-y-1">
                        <div className="flex justify-between text-slate-500 font-semibold text-[9px] uppercase">
                          <span>Placement Identifier</span>
                        </div>
                        <span className="text-slate-300 block select-all truncate">{ad.placementName}</span>
                      </div>
                    </div>

                    <div className="flex justify-between items-center pt-3 border-t border-white/5 mt-4">
                      <span className="text-[10px] text-slate-500 font-mono">
                        Added: {new Date(ad.createdAt).toLocaleDateString()}
                      </span>

                      <div className="flex gap-1.5 text-xs font-bold">
                        <button
                          onClick={() => setPreviewAd(ad)}
                          className="p-1.5 bg-slate-950/40 hover:bg-slate-800 text-slate-300 rounded-lg hover:text-white transition-all cursor-pointer border border-white/5"
                          title="Preview Code"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleOpenAdModal(ad)}
                          className="p-1.5 bg-slate-950/40 hover:bg-slate-800 text-slate-300 rounded-lg hover:text-white transition-all cursor-pointer border border-white/5"
                          title="Edit"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteGoogleAd(ad.id)}
                          className="p-1.5 bg-red-950/10 hover:bg-red-950/40 text-red-400 hover:text-red-300 rounded-lg transition-all cursor-pointer border border-red-900/20"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      )}

      {activeSubTab === "adsterra" && (
        <AdminAdsterraManagement addToast={addToast} />
      )}

      {/* ========================================================== */}
      {/* 5. MODAL FORM: CREATE / EDIT PROVIDER */}
      {/* ========================================================== */}
      {isProviderModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-white/10 w-full max-w-md rounded-2xl p-6 space-y-4 animate-[scaleIn_0.2s_ease-out] shadow-2xl">
            <div className="border-b border-white/5 pb-3 flex justify-between items-center">
              <h3 className="font-bold text-sm text-white">
                {editingProvider ? "Edit Ad Partner Network" : "Integrate Ad Partner Network"}
              </h3>
              <button
                onClick={() => setIsProviderModalOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer text-xs font-bold"
              >
                ✕ Close
              </button>
            </div>

            <form onSubmit={handleSaveProvider} className="space-y-4 text-xs text-left">
              <div className="space-y-1">
                <label className="block text-slate-400 font-semibold">Network/Provider Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Unity Ads Main, Google Ads SDK"
                  value={providerForm.name}
                  onChange={(e) => setProviderForm({ ...providerForm, name: e.target.value })}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:ring-1 focus:ring-purple-500"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-slate-400 font-semibold">Type Classification</label>
                <select
                  value={providerForm.type}
                  onChange={(e) => setProviderForm({ ...providerForm, type: e.target.value })}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:ring-1 focus:ring-purple-500"
                >
                  <option value="Google Ad Manager">Google Ad Manager</option>
                  <option value="Unity Ads">Unity Ads</option>
                  <option value="ironSource">ironSource</option>
                  <option value="Offerwall Provider">Offerwall Provider</option>
                  <option value="Survey Provider">Survey Provider</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-slate-400 font-semibold">Status state</label>
                <select
                  value={providerForm.status}
                  onChange={(e) => setProviderForm({ ...providerForm, status: e.target.value })}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:ring-1 focus:ring-purple-500"
                >
                  <option value="enabled">Online / Enabled</option>
                  <option value="disabled">Offline / Disabled</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-slate-400 font-semibold">Supplemental Notes</label>
                <textarea
                  rows={2}
                  placeholder="Supplementary configurations, URLs or access tokens..."
                  value={providerForm.notes}
                  onChange={(e) => setProviderForm({ ...providerForm, notes: e.target.value })}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:ring-1 focus:ring-purple-500"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsProviderModalOpen(false)}
                  className="w-1/2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold py-2.5 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 bg-purple-600 hover:bg-purple-700 text-white font-bold py-2.5 rounded-xl cursor-pointer"
                >
                  {editingProvider ? "Update Network" : "Spawn Network"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================== */}
      {/* 6. MODAL FORM: CREATE / EDIT PLACEMENT */}
      {/* ========================================================== */}
      {isPlacementModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-white/10 w-full max-w-md rounded-2xl p-6 space-y-4 animate-[scaleIn_0.2s_ease-out] shadow-2xl">
            <div className="border-b border-white/5 pb-3 flex justify-between items-center">
              <h3 className="font-bold text-sm text-white">
                {editingPlacement ? "Edit Placement Format" : "Configure Ad Placement Format"}
              </h3>
              <button
                onClick={() => setIsPlacementModalOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer text-xs font-bold"
              >
                ✕ Close
              </button>
            </div>

            <form onSubmit={handleSavePlacement} className="space-y-4 text-xs text-left">
              <div className="space-y-1">
                <label className="block text-slate-400 font-semibold">Link to Ad Network</label>
                <select
                  value={placementForm.providerId}
                  onChange={(e) => setPlacementForm({ ...placementForm, providerId: e.target.value })}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none"
                >
                  <option value="">No Network / Standard</option>
                  {providers.map((p) => (
                    <option key={p.id} value={String(p.id)}>
                      {p.name} ({p.type})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="block text-slate-400 font-semibold">Format Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Main High-CPM Rewarded, Daily Task survey"
                  value={placementForm.name}
                  onChange={(e) => setPlacementForm({ ...placementForm, name: e.target.value })}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:ring-1 focus:ring-purple-500"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-slate-400 font-semibold">Placement ID (API String)</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. placement_video_standard_01, survey_form_948"
                  value={placementForm.placementId}
                  onChange={(e) => setPlacementForm({ ...placementForm, placementId: e.target.value })}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:ring-1 focus:ring-purple-500 font-mono"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-slate-400 font-semibold">Ad Type</label>
                  <select
                    value={placementForm.adType}
                    onChange={(e) => setPlacementForm({ ...placementForm, adType: e.target.value })}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none"
                  >
                    <option value="Rewarded Video">Rewarded Video</option>
                    <option value="Premium Rewarded Video">Premium Rewarded Video</option>
                    <option value="Offerwall">Offerwall</option>
                    <option value="Survey">Survey</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-slate-400 font-semibold">Coins Reward Payout</label>
                  <input
                    type="number"
                    required
                    value={placementForm.rewardCoins}
                    onChange={(e) => setPlacementForm({ ...placementForm, rewardCoins: e.target.value })}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-slate-400 font-semibold">Status state</label>
                <select
                  value={placementForm.status}
                  onChange={(e) => setPlacementForm({ ...placementForm, status: e.target.value })}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none"
                >
                  <option value="enabled">Active / Enabled</option>
                  <option value="disabled">Suspended / Disabled</option>
                </select>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsPlacementModalOpen(false)}
                  className="w-1/2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold py-2.5 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 bg-purple-600 hover:bg-purple-700 text-white font-bold py-2.5 rounded-xl cursor-pointer"
                >
                  {editingPlacement ? "Save Format" : "Spawn Format"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================== */}
      {/* 7. MODAL FORM: CREATE / EDIT GOOGLE AD CAMPAIGN */}
      {/* ========================================================== */}
      {isAdModalOpen && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-white/10 w-full max-w-lg rounded-2xl p-6 space-y-4 animate-[scaleIn_0.2s_ease-out] shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="border-b border-white/5 pb-3 flex justify-between items-center">
              <h3 className="font-bold text-sm text-white">
                {editingAd ? "Edit Google Ad Campaign" : "Configure Google Ad Placement"}
              </h3>
              <button
                onClick={() => setIsAdModalOpen(false)}
                className="text-slate-400 hover:text-white cursor-pointer text-xs font-bold"
              >
                ✕ Close
              </button>
            </div>

            <form onSubmit={handleSaveGoogleAd} className="space-y-4 text-xs text-left">
              <div className="space-y-1">
                <label className="block text-slate-400 font-semibold">Campaign Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. AdSense Responsive Banner, Top Leaderboard"
                  value={adForm.adName}
                  onChange={(e) => setAdForm({ ...adForm, adName: e.target.value })}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:ring-1 focus:ring-purple-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block text-slate-400 font-semibold">Ad Unit Type</label>
                  <select
                    value={adForm.adType}
                    onChange={(e) => setAdForm({ ...adForm, adType: e.target.value })}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none"
                  >
                    <option value="Banner Ad">Banner Ad</option>
                    <option value="Responsive Display Ad">Responsive Display Ad</option>
                    <option value="In-Article Ad">In-Article Ad</option>
                    <option value="In-Feed Ad">In-Feed Ad</option>
                    <option value="Multiplex Ad">Multiplex Ad</option>
                    <option value="Anchor Ad">Anchor Ad</option>
                    <option value="Vignette Ad">Vignette Ad</option>
                    <option value="Rewarded Ad">Rewarded Ad</option>
                    <option value="Custom HTML Ad Code">Custom HTML Ad Code</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-slate-400 font-semibold">Placement Location</label>
                  <select
                    value={adForm.pageLocation}
                    onChange={(e) => setAdForm({ ...adForm, pageLocation: e.target.value })}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none"
                  >
                    <option value="Homepage Top">Homepage Top</option>
                    <option value="Homepage Middle">Homepage Middle</option>
                    <option value="Homepage Bottom">Homepage Bottom</option>
                    <option value="Dashboard Top">Dashboard Top</option>
                    <option value="Dashboard Sidebar">Dashboard Sidebar</option>
                    <option value="Dashboard Footer">Dashboard Footer</option>
                    <option value="Profile Page">Profile Page</option>
                    <option value="Rewards Page">Rewards Page</option>
                    <option value="Withdrawal Page">Withdrawal Page</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-slate-400 font-semibold">Custom Placement Identifier</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. ca-pub-XXXXX / slot-YYYYY"
                  value={adForm.placementName}
                  onChange={(e) => setAdForm({ ...adForm, placementName: e.target.value })}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:ring-1 focus:ring-purple-500 font-mono"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-slate-400 font-semibold">Google Ad Code (HTML / JS)</label>
                <textarea
                  required
                  rows={6}
                  placeholder={`<script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js"></script>\n<ins class="adsbygoogle"\n     style="display:block"\n     data-ad-client="ca-pub-1234"\n     data-ad-slot="5678"\n     data-ad-format="auto"></ins>\n<script>\n     (adsbygoogle = window.adsbygoogle || []).push({});\n</script>`}
                  value={adForm.adCode}
                  onChange={(e) => setAdForm({ ...adForm, adCode: e.target.value })}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none focus:ring-1 focus:ring-purple-500 font-mono text-[10px]"
                />
                <p className="text-[9px] text-yellow-500 font-medium">⚠️ Secure scripting input: Ad scripts are rendered inside sanitized sandboxed HTML blocks on the frontend.</p>
              </div>

              <div className="space-y-1">
                <label className="block text-slate-400 font-semibold">Campaign Status</label>
                <select
                  value={adForm.status}
                  onChange={(e) => setAdForm({ ...adForm, status: e.target.value })}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white focus:outline-none"
                >
                  <option value="enabled">Active / Enabled</option>
                  <option value="disabled">Suspended / Disabled</option>
                </select>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAdModalOpen(false)}
                  className="w-1/2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold py-2.5 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="w-1/2 bg-purple-600 hover:bg-purple-700 text-white font-bold py-2.5 rounded-xl cursor-pointer"
                >
                  {editingAd ? "Save Changes" : "Create Campaign"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================== */}
      {/* 8. CODE PREVIEW DIALOG */}
      {/* ========================================================== */}
      {previewAd && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-white/10 w-full max-w-2xl rounded-2xl p-6 space-y-4 animate-[scaleIn_0.2s_ease-out] shadow-2xl">
            <div className="border-b border-white/5 pb-3 flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Code className="w-4 h-4 text-purple-400" />
                <h3 className="font-bold text-sm text-white">
                  Preview Campaign Code: <span className="text-purple-400">{previewAd.adName}</span>
                </h3>
              </div>
              <button
                onClick={() => setPreviewAd(null)}
                className="text-slate-400 hover:text-white cursor-pointer text-xs font-bold"
              >
                ✕ Close
              </button>
            </div>

            <div className="space-y-4">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">Raw Embedded Script Block</span>
                <div className="bg-slate-950 border border-white/5 rounded-xl p-4 font-mono text-[10px] text-slate-300 overflow-x-auto max-h-48 select-all">
                  <pre>{previewAd.adCode}</pre>
                </div>
              </div>

              <div className="space-y-2 border-t border-white/5 pt-4">
                <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">Mock Frontend Representation</span>
                <div className="bg-slate-950/40 border border-white/5 rounded-xl p-6 text-center space-y-3 relative overflow-hidden">
                  <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-purple-500/5 via-transparent to-transparent pointer-events-none"></div>
                  <span className="text-[9px] font-bold text-slate-500 uppercase tracking-wider block">Render Slot: {previewAd.pageLocation}</span>
                  <div className="max-w-md mx-auto border border-dashed border-purple-500/20 bg-purple-500/5 rounded-lg p-4 font-mono text-[9px] text-purple-300">
                    [Google Ad container: {previewAd.adType} is active]
                    <div className="mt-2 text-slate-500 break-all select-none">
                      {previewAd.placementName}
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-400">
                    This unit will automatically fetch from Google and mount live inside the <span className="text-purple-400 font-bold">{previewAd.pageLocation}</span> slot.
                  </p>
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  onClick={() => setPreviewAd(null)}
                  className="bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold py-2 px-6 rounded-xl cursor-pointer text-xs"
                >
                  Close Preview
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
