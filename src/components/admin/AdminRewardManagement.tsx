import React, { useState, useEffect } from "react";
import { Plus, Gift, Edit2, Trash2, CheckCircle, XCircle, RefreshCw, Layers, Coins, Landmark, CreditCard, Sparkles } from "lucide-react";

interface AdminRewardManagementProps {
  addToast: (msg: string, type: "success" | "error" | "info") => void;
}

export default function AdminRewardManagement({ addToast }: AdminRewardManagementProps) {
  const [rewardsList, setRewardsList] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);

  // Form states
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formName, setFormName] = useState("");
  const [formDescription, setFormDescription] = useState("");
  const [formCoinCost, setFormCoinCost] = useState("");
  const [formCategory, setFormCategory] = useState("UPI"); // UPI, GiftCard, GooglePlay, Crypto
  const [formStatus, setFormStatus] = useState("enabled"); // enabled, disabled
  const [formImage, setFormImage] = useState("");

  const getAuthHeaders = async () => {
    const user = (window as any).firebaseUser || null;
    if (!user) return {};
    const token = await user.getIdToken();
    return {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
  };

  const loadRewards = async () => {
    setLoading(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/rewards", { headers });
      const data = await res.json();
      if (res.ok) {
        setRewardsList(data);
      } else {
        addToast("Failed to fetch administrative rewards catalog.", "error");
      }
    } catch (e: any) {
      addToast(e.message, "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRewards();
  }, []);

  const handleEditClick = (reward: any) => {
    setEditingId(reward.id);
    setFormName(reward.name);
    setFormDescription(reward.description);
    setFormCoinCost(String(reward.coinCost));
    setFormCategory(reward.category);
    setFormStatus(reward.status);
    setFormImage(reward.image || "");
    setShowForm(true);
  };

  const handleCreateNewClick = () => {
    setEditingId(null);
    setFormName("");
    setFormDescription("");
    setFormCoinCost("");
    setFormCategory("UPI");
    setFormStatus("enabled");
    setFormImage("");
    setShowForm(true);
  };

  const handleSaveReward = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/admin/rewards", {
        method: "POST",
        headers,
        body: JSON.stringify({
          id: editingId,
          name: formName,
          description: formDescription,
          coinCost: formCoinCost,
          category: formCategory,
          status: formStatus,
          image: formImage,
        }),
      });

      if (res.ok) {
        addToast(editingId ? "Reward modified successfully!" : "Reward item cataloged successfully!", "success");
        setShowForm(false);
        loadRewards();
      } else {
        addToast("Failed to save reward item.", "error");
      }
    } catch (err: any) {
      addToast(err.message, "error");
    }
  };

  const handleDeleteReward = async (rewardId: number) => {
    if (!window.confirm("Are you sure you want to permanently delete this reward item?")) return;
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/rewards/${rewardId}/delete`, {
        method: "POST",
        headers,
      });

      if (res.ok) {
        addToast("Reward item deleted successfully.", "success");
        loadRewards();
      } else {
        addToast("Deletion failed.", "error");
      }
    } catch (err: any) {
      addToast(err.message, "error");
    }
  };

  const handleToggleStatus = async (reward: any) => {
    const nextStatus = reward.status === "enabled" ? "disabled" : "enabled";
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/rewards/${reward.id}/toggle`, {
        method: "POST",
        headers,
        body: JSON.stringify({ status: nextStatus }),
      });

      if (res.ok) {
        addToast(`Reward status updated to ${nextStatus.toUpperCase()}`, "success");
        loadRewards();
      } else {
        addToast("Failed to toggle reward status.", "error");
      }
    } catch (err: any) {
      addToast(err.message, "error");
    }
  };

  // Helper to get category icon
  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "UPI":
        return <Landmark className="w-4 h-4 text-emerald-400" />;
      case "GiftCard":
        return <Gift className="w-4 h-4 text-orange-400" />;
      case "GooglePlay":
        return <CreditCard className="w-4 h-4 text-blue-400" />;
      default:
        return <Gift className="w-4 h-4 text-purple-400" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Upper controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900/40 border border-white/5 p-4 rounded-2xl">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-400" /> Reward Catalog
          </h2>
          <p className="text-xs text-slate-400">Configure catalog options and voucher coin costs.</p>
        </div>
        <button
          onClick={handleCreateNewClick}
          className="flex items-center gap-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold px-4 py-2.5 rounded-xl transition-all shadow-md shadow-purple-600/10 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Catalog Reward
        </button>
      </div>

      {/* Editor Drawer overlay */}
      {showForm && (
        <form onSubmit={handleSaveReward} className="bg-slate-900/60 border border-purple-500/15 p-5 rounded-2xl space-y-4">
          <h3 className="text-xs font-bold text-purple-400 uppercase tracking-wider">
            {editingId ? "Edit Catalog Item" : "Create New Catalog Item"}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="block text-slate-400 mb-1">Reward Name</label>
              <input
                type="text"
                required
                placeholder="e.g. UPI ₹100 Transfer"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white"
              />
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Coin Cost</label>
              <input
                type="number"
                required
                placeholder="e.g. 10000"
                value={formCoinCost}
                onChange={(e) => setFormCoinCost(e.target.value)}
                className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white font-mono"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block text-slate-400 mb-1">Category</label>
              <select
                value={formCategory}
                onChange={(e) => setFormCategory(e.target.value)}
                className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white"
              >
                <option value="UPI">UPI Transfer</option>
                <option value="GiftCard">Gift Card</option>
                <option value="GooglePlay">Google Play Code</option>
                <option value="Crypto">Crypto Asset</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Catalog Status</label>
              <select
                value={formStatus}
                onChange={(e) => setFormStatus(e.target.value)}
                className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white"
              >
                <option value="enabled">Enabled (Active)</option>
                <option value="disabled">Disabled (Hidden)</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-400 mb-1">Representative Icon/Image URL</label>
              <input
                type="text"
                placeholder="Optional URL (or leave blank)"
                value={formImage}
                onChange={(e) => setFormImage(e.target.value)}
                className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white"
              />
            </div>
          </div>

          <div className="text-xs">
            <label className="block text-slate-400 mb-1">Brief Description</label>
            <textarea
              required
              rows={2}
              placeholder="Voucher details, delivery speed, requirements..."
              value={formDescription}
              onChange={(e) => setFormDescription(e.target.value)}
              className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white"
            />
          </div>

          <div className="flex justify-end gap-2 text-xs pt-1">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="py-2 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold rounded-xl cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="py-2 px-5 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl shadow-md shadow-purple-600/10 cursor-pointer"
            >
              Save Reward Item
            </button>
          </div>
        </form>
      )}

      {/* Rewards Grid catalog */}
      {loading ? (
        <div className="text-center py-12 flex flex-col items-center justify-center space-y-2">
          <RefreshCw className="w-6 h-6 text-purple-400 animate-spin" />
          <p className="text-xs text-slate-500">Querying catalog database...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {rewardsList.length === 0 ? (
            <div className="col-span-full text-center py-12 bg-slate-900/10 border border-dashed border-white/5 rounded-2xl">
              <p className="text-slate-500 text-xs">No catalog rewards added yet. Click Add Catalog Reward to begin.</p>
            </div>
          ) : (
            rewardsList.map((reward) => (
              <div
                key={reward.id}
                className={`bg-slate-900/40 border rounded-2xl p-4.5 flex flex-col justify-between hover:border-white/10 transition-all ${
                  reward.status === "disabled" ? "border-red-500/10 opacity-75" : "border-white/5"
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex justify-between items-start">
                    <span className="flex items-center gap-1 bg-slate-950/60 border border-white/5 px-2.5 py-1 rounded-xl text-[10px] font-semibold text-slate-300 uppercase tracking-wide">
                      {getCategoryIcon(reward.category)} {reward.category}
                    </span>
                    <span
                      onClick={() => handleToggleStatus(reward)}
                      className={`text-[9px] font-bold px-2 py-0.5 rounded-full border cursor-pointer select-none transition-all ${
                        reward.status === "enabled"
                          ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                          : "bg-red-500/10 border-red-500/20 text-red-400"
                      }`}
                    >
                      {reward.status.toUpperCase()}
                    </span>
                  </div>

                  <div>
                    <h4 className="font-bold text-sm text-white truncate">{reward.name}</h4>
                    <p className="text-[10px] text-slate-400 leading-relaxed mt-1 line-clamp-2">{reward.description}</p>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-white/5 flex items-center justify-between text-xs">
                  <div className="flex items-center gap-1 font-mono font-bold text-yellow-400">
                    <Coins className="w-3.5 h-3.5" />
                    {reward.coinCost.toLocaleString()} Coins
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      onClick={() => handleEditClick(reward)}
                      className="p-1.5 bg-slate-800 hover:bg-slate-750 border border-white/5 text-slate-300 hover:text-white rounded-lg transition-all cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteReward(reward.id)}
                      className="p-1.5 bg-red-950/10 hover:bg-red-950/20 border border-red-900/10 text-red-400 hover:text-red-300 rounded-lg transition-all cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
