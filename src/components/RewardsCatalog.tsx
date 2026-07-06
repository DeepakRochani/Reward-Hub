import React, { useState, useEffect } from "react";
import { Wallet as WalletType } from "../types.ts";
import { Coins, Gift, Landmark, CreditCard, ChevronRight, CheckCircle2, ShieldCheck, HelpCircle, Search, Tag, History, ArrowLeft, Loader2, RefreshCw, Sparkles, X, Check, Inbox } from "lucide-react";
import GoogleAdContainer from "./ads/GoogleAdContainer.tsx";
import AdsterraAdContainer from "./ads/AdsterraAdContainer.tsx";

interface RewardsCatalogProps {
  wallet: WalletType | null;
  minWithdrawalCoins: number;
  coinsPerRupee: number;
  onSubmitWithdrawal: (amountCoins: number, method: string, details: string) => Promise<void>;
  addToast: (msg: string, type: "success" | "error" | "info") => void;
  loading: boolean;
  firebaseUser: any;
  onSyncUser: () => void;
}

export default function RewardsCatalog({
  wallet,
  minWithdrawalCoins,
  coinsPerRupee,
  onSubmitWithdrawal,
  addToast,
  loading,
  firebaseUser,
  onSyncUser,
}: RewardsCatalogProps) {
  // Top level tabs: catalog (Browse Rewards) vs history (My Claims)
  const [activeSubTab, setActiveSubTab] = useState<"catalog" | "history">("catalog");
  
  // Catalog states
  const [rewardsList, setRewardsList] = useState<any[]>([]);
  const [catalogLoading, setCatalogLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");

  // Claim/Redeem state
  const [selectedReward, setSelectedReward] = useState<any | null>(null);
  const [deliveryDetails, setDeliveryDetails] = useState("");
  const [submittingRedeem, setSubmittingRedeem] = useState(false);

  // History states
  const [claimsList, setClaimsList] = useState<any[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const categories = ["All", "UPI", "GiftCard", "GooglePlay", "Crypto"];

  const getAuthHeaders = async () => {
    if (!firebaseUser) return {};
    const token = await firebaseUser.getIdToken();
    return {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
  };

  // 1. Load rewards from API
  const fetchRewards = async () => {
    setCatalogLoading(true);
    try {
      const res = await fetch("/api/rewards");
      if (res.ok) {
        const data = await res.json();
        setRewardsList(data);
      } else {
        addToast("Unable to load dynamic rewards. Showing local fallback.", "info");
      }
    } catch (err) {
      console.error("Error fetching rewards:", err);
    } finally {
      setCatalogLoading(false);
    }
  };

  // 2. Load withdrawals/claims from API
  const fetchClaimsHistory = async () => {
    if (!firebaseUser) return;
    setHistoryLoading(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/withdrawals", { headers });
      if (res.ok) {
        const data = await res.json();
        setClaimsList(data);
      }
    } catch (err) {
      console.error("Error fetching claims:", err);
    } finally {
      setHistoryLoading(false);
    }
  };

  useEffect(() => {
    fetchRewards();
    fetchClaimsHistory();
  }, [firebaseUser]);

  // Handle reward redemption request
  const handleRedeemSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) {
      addToast("Please log in to redeem rewards.", "error");
      return;
    }
    if (!selectedReward) return;

    if (!wallet || wallet.balance < selectedReward.coinCost) {
      addToast("Insufficient coins in your wallet.", "error");
      return;
    }

    if (!deliveryDetails || deliveryDetails.trim() === "") {
      addToast("Please enter valid redemption or delivery details.", "error");
      return;
    }

    // Basic validators
    if (selectedReward.category === "UPI" && !deliveryDetails.includes("@") && deliveryDetails.length < 10) {
      addToast("Please provide a valid UPI ID (e.g. upiname@bank) or Phone Number.", "error");
      return;
    }
    if ((selectedReward.category === "GiftCard" || selectedReward.category === "GooglePlay") && !deliveryDetails.includes("@")) {
      addToast("Please enter a valid email address for digital code dispatch.", "error");
      return;
    }

    setSubmittingRedeem(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/rewards/${selectedReward.id}/redeem`, {
        method: "POST",
        headers,
        body: JSON.stringify({ deliveryDetails: deliveryDetails.trim() }),
      });

      const data = await res.json();
      if (res.ok) {
        addToast(`Successfully claimed: ${selectedReward.name}!`, "success");
        setSelectedReward(null);
        setDeliveryDetails("");
        onSyncUser(); // sync balance
        fetchClaimsHistory(); // update history
        setActiveSubTab("history"); // show them the claim progress
      } else {
        addToast(data.error || "Failed to submit redemption claim.", "error");
      }
    } catch (err) {
      addToast("Error communicating with dispatch server.", "error");
    } finally {
      setSubmittingRedeem(false);
    }
  };

  // Helper to resolve category badge & icons
  const getCategoryDetails = (cat: string) => {
    switch (cat) {
      case "UPI":
        return {
          icon: <Landmark className="w-4 h-4 text-emerald-400" />,
          label: "UPI Instant",
          badgeClass: "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
        };
      case "GiftCard":
        return {
          icon: <Gift className="w-4 h-4 text-orange-400" />,
          label: "Gift Card",
          badgeClass: "bg-orange-500/10 border-orange-500/20 text-orange-400"
        };
      case "GooglePlay":
        return {
          icon: <CreditCard className="w-4 h-4 text-blue-400" />,
          label: "Play Code",
          badgeClass: "bg-blue-500/10 border-blue-500/20 text-blue-400"
        };
      case "Crypto":
        return {
          icon: <Coins className="w-4 h-4 text-yellow-400" />,
          label: "Crypto",
          badgeClass: "bg-yellow-500/10 border-yellow-500/20 text-yellow-400"
        };
      default:
        return {
          icon: <Gift className="w-4 h-4 text-purple-400" />,
          label: "Reward",
          badgeClass: "bg-purple-500/10 border-purple-500/20 text-purple-400"
        };
    }
  };

  // Filter rewards list
  const filteredRewards = rewardsList.filter((r) => {
    const matchesSearch = r.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          r.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "All" || r.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="space-y-6 max-w-xl mx-auto pb-24">
      {/* 1. Header and navigation tabs */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-xl font-display font-extrabold text-white tracking-tight flex items-center gap-2">
            Reward Catalog <Gift className="w-5 h-5 text-purple-400 animate-pulse" />
          </h3>
          <p className="text-slate-400 text-xs mt-0.5">Convert your accrued coins into high-value codes & instant cashouts</p>
        </div>

        {/* Catalog vs History Tabs */}
        <div className="flex bg-slate-900/80 border border-white/5 p-1 rounded-xl w-full sm:w-auto">
          <button
            onClick={() => setActiveSubTab("catalog")}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeSubTab === "catalog"
                ? "bg-purple-600 text-white shadow-md shadow-purple-600/10"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Vouchers
          </button>
          <button
            onClick={() => {
              setActiveSubTab("history");
              fetchClaimsHistory();
            }}
            className={`flex-1 sm:flex-initial flex items-center justify-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeSubTab === "history"
                ? "bg-purple-600 text-white shadow-md shadow-purple-600/10"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            <History className="w-3.5 h-3.5" />
            My Claims
            {claimsList.filter(c => c.status === "pending").length > 0 && (
              <span className="w-2 h-2 bg-emerald-400 rounded-full animate-ping"></span>
            )}
          </button>
        </div>
      </div>

      {/* 2. Mini Wallet Info Widget */}
      <div className="bg-slate-900/50 border border-white/5 p-4 rounded-2xl flex justify-between items-center backdrop-blur-sm">
        <div className="space-y-1">
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Available Balance</span>
          <span className="text-xl font-bold text-white font-mono flex items-center gap-1.5">
            <Coins className="w-5 h-5 text-yellow-400" /> {wallet ? wallet.balance.toLocaleString() : "..."} <span className="text-xs text-slate-400 font-sans">coins</span>
          </span>
        </div>
        <div className="text-right space-y-1">
          <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider block">Est. cash worth</span>
          <span className="text-sm font-semibold text-emerald-400 font-mono">
            ₹{wallet ? (wallet.balance / coinsPerRupee).toFixed(2) : "0.00"} INR
          </span>
        </div>
      </div>

      {/* SUB-TAB 1: BROWSE CATALOG */}
      {activeSubTab === "catalog" && (
        <div className="space-y-5 animate-fadeIn">
          {/* Search and category filters */}
          <div className="space-y-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder="Search rewards catalog..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-900/60 border border-white/5 rounded-xl py-3 pl-10 pr-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500/40 transition-all shadow-inner"
              />
            </div>

            {/* Categories horizontal scroll */}
            <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3 py-1.5 rounded-lg text-[11px] font-semibold transition-all border shrink-0 cursor-pointer ${
                    selectedCategory === cat
                      ? "bg-white/10 text-white border-white/10"
                      : "bg-slate-900/30 text-slate-400 border-white/5 hover:text-slate-300"
                  }`}
                >
                  {cat === "All" ? "★ All Vouchers" : cat}
                </button>
              ))}
            </div>
          </div>

          {/* Catalog grid */}
          {catalogLoading ? (
            <div className="py-20 text-center flex flex-col items-center justify-center space-y-3">
              <RefreshCw className="w-8 h-8 text-purple-400 animate-spin" />
              <p className="text-xs text-slate-500 font-medium">Retrieving active reward catalog...</p>
            </div>
          ) : filteredRewards.length === 0 ? (
            <div className="py-16 text-center border border-dashed border-white/5 rounded-2xl bg-slate-900/10 space-y-2">
              <Inbox className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-slate-400 text-xs font-semibold">No voucher codes matching filter.</p>
              <p className="text-slate-600 text-[10px]">Try adjusting your search criteria or changing category</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3">
              {filteredRewards.map((reward) => {
                const details = getCategoryDetails(reward.category);
                const hasBalance = wallet && wallet.balance >= reward.coinCost;
                
                return (
                  <div
                    key={reward.id}
                    onClick={() => {
                      setSelectedReward(reward);
                      setDeliveryDetails("");
                    }}
                    className="group bg-slate-900/40 border border-white/5 hover:border-purple-500/15 rounded-2xl p-4 flex justify-between items-center transition-all cursor-pointer hover:scale-[1.005] hover:bg-slate-900/60"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      {/* Image representation */}
                      <div className="w-12 h-12 rounded-xl border border-white/5 overflow-hidden bg-slate-950 flex-shrink-0 relative">
                        {reward.image ? (
                          <img
                            src={reward.image}
                            alt={reward.name}
                            className="w-full h-full object-cover object-center group-hover:scale-105 transition-all"
                            referrerPolicy="no-referrer"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center">
                            {details.icon}
                          </div>
                        )}
                      </div>

                      {/* Info */}
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className={`text-[9px] border px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wider ${details.badgeClass}`}>
                            {details.label}
                          </span>
                        </div>
                        <h4 className="text-xs font-bold text-white truncate group-hover:text-purple-300 transition-all">{reward.name}</h4>
                        <p className="text-[10px] text-slate-400 truncate leading-relaxed">{reward.description}</p>
                      </div>
                    </div>

                    {/* Cost and Actions */}
                    <div className="flex flex-col items-end gap-2 pl-4 flex-shrink-0">
                      <span className="text-xs font-mono font-bold text-yellow-400 flex items-center gap-1">
                        <Coins className="w-3.5 h-3.5" />
                        {reward.coinCost.toLocaleString()}
                      </span>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                        hasBalance ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/10" : "bg-red-500/10 text-red-400 border border-red-500/10"
                      }`}>
                        {hasBalance ? "CLAIMABLE" : "NEED COINS"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* SUB-TAB 2: CLAIMS HISTORY */}
      {activeSubTab === "history" && (
        <div className="space-y-4 animate-fadeIn">
          {historyLoading ? (
            <div className="py-20 text-center flex flex-col items-center justify-center space-y-3">
              <RefreshCw className="w-8 h-8 text-purple-400 animate-spin" />
              <p className="text-xs text-slate-500">Syncing claims history ledger...</p>
            </div>
          ) : claimsList.length === 0 ? (
            <div className="py-16 text-center border border-dashed border-white/5 rounded-2xl bg-slate-900/10 space-y-2">
              <History className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-slate-400 text-xs font-semibold">No voucher redemptions placed yet.</p>
              <p className="text-slate-600 text-[10px]">Redeem items from catalog to see progress updates here</p>
            </div>
          ) : (
            <div className="space-y-3">
              {claimsList.map((claim) => {
                // Determine if this is a catalog claim or standard cashout
                const isCatalogReward = claim.paymentMethod.startsWith("reward:");
                const statusStr = claim.status || "pending";
                
                return (
                  <div
                    key={claim.id}
                    className="bg-slate-900/30 border border-white/5 rounded-2xl p-4 space-y-3 hover:border-white/10 transition-all"
                  >
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <h4 className="text-xs font-bold text-white flex items-center gap-1.5">
                          {isCatalogReward ? (
                            <Gift className="w-3.5 h-3.5 text-purple-400" />
                          ) : (
                            <Landmark className="w-3.5 h-3.5 text-emerald-400" />
                          )}
                          {claim.adminNotes || `Requested ${claim.paymentMethod.toUpperCase()}`}
                        </h4>
                        <span className="text-[9px] font-mono text-slate-500 mt-0.5 block">
                          Claim ID: #{claim.id} • {new Date(claim.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      {/* Status Badging */}
                      <span className={`text-[9px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                        statusStr === "approved" 
                          ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/10"
                          : statusStr === "rejected"
                          ? "bg-red-500/10 text-red-400 border border-red-500/10"
                          : "bg-orange-500/10 text-orange-400 border border-orange-500/10 animate-pulse"
                      }`}>
                        {statusStr === "approved" ? "Dispatched" : statusStr}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[10px] bg-slate-950/40 p-2.5 rounded-xl border border-white/5">
                      <div>
                        <span className="text-slate-500 block">Redeemed Coins</span>
                        <span className="font-mono font-bold text-yellow-400 flex items-center gap-0.5">
                          <Coins className="w-3 h-3" /> {claim.amountCoins.toLocaleString()}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-500 block">Destination Details</span>
                        <span className="text-slate-300 font-medium truncate block max-w-full">
                          {claim.paymentDetails}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 3. Sliding / Drawer Redemption Form Modal */}
      {selectedReward && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-[110] flex items-end justify-center animate-fadeIn p-4">
          <div className="w-full max-w-md bg-slate-900 border border-purple-500/15 rounded-3xl p-6 space-y-5 animate-[slideUp_0.3s_ease-out] shadow-2xl relative">
            
            {/* Top decorative gradient */}
            <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-purple-500 via-transparent to-emerald-400 rounded-t-3xl"></div>

            {/* Close button */}
            <button
              onClick={() => setSelectedReward(null)}
              className="absolute top-4 right-4 p-1.5 bg-slate-800 hover:bg-slate-750 text-slate-400 hover:text-white rounded-full transition-all cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header info */}
            <div className="text-center space-y-1.5 pt-2">
              <span className="inline-flex items-center gap-1 text-[9px] bg-purple-500/10 border border-purple-500/10 px-2 py-0.5 rounded-full font-bold uppercase text-purple-400">
                Confirm Claim
              </span>
              <h4 className="text-sm font-extrabold text-white">{selectedReward.name}</h4>
              <p className="text-[11px] text-slate-400 max-w-xs mx-auto leading-relaxed">{selectedReward.description}</p>
            </div>

            {/* Coin Cost Box */}
            <div className="bg-slate-950/60 rounded-2xl p-4 text-center border border-white/5">
              <span className="text-[10px] text-slate-500 uppercase tracking-wide block font-semibold">Voucher Coin Cost</span>
              <span className="text-lg font-mono font-black text-yellow-400 flex items-center justify-center gap-1.5 mt-1">
                <Coins className="w-5 h-5 text-yellow-400 animate-pulse" />
                {selectedReward.coinCost.toLocaleString()} Coins
              </span>
            </div>

            {/* Validation warning */}
            {wallet && wallet.balance < selectedReward.coinCost ? (
              <div className="bg-red-950/20 border border-red-500/10 p-3.5 rounded-xl text-[10px] text-red-300 flex items-start gap-2">
                <X className="w-4 h-4 text-red-400 flex-shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold block">Insufficient Balance</span>
                  You require { (selectedReward.coinCost - wallet.balance).toLocaleString() } more coins to redeem this voucher item.
                </div>
              </div>
            ) : (
              <form onSubmit={handleRedeemSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-slate-400">
                    {selectedReward.category === "UPI" 
                      ? "Your UPI ID or Mobile Number" 
                      : "Delivery Email Address"}
                  </label>
                  <input
                    type="text"
                    required
                    placeholder={selectedReward.category === "UPI" 
                      ? "e.g. paytmnumber@paytm or upiid@upi" 
                      : "e.g. name@gmail.com for code receipt"}
                    value={deliveryDetails}
                    onChange={(e) => setDeliveryDetails(e.target.value)}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl py-3 px-4 text-xs text-white focus:outline-none focus:border-purple-500 focus:ring-1 focus:ring-purple-500 transition-all"
                  />
                  <p className="text-[9px] text-slate-500 leading-normal">
                    {selectedReward.category === "UPI"
                      ? "Ensure correct bank linking details. Approved transfers are sent instantly."
                      : "Digital reward codes will be dispatched to this email address within 12 hours."}
                  </p>
                </div>

                <div className="flex gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedReward(null)}
                    className="flex-1 bg-slate-800 hover:bg-slate-750 text-slate-300 font-semibold py-3 rounded-xl text-xs cursor-pointer transition-all"
                  >
                    Cancel
                  </button>
                  <button
                    id="submit-redeem-btn"
                    type="submit"
                    disabled={submittingRedeem}
                    className="flex-1 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-bold py-3 rounded-xl text-xs shadow-lg shadow-purple-600/20 cursor-pointer flex items-center justify-center gap-1 transition-all"
                  >
                    {submittingRedeem ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        Verifying...
                      </>
                    ) : (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        Redeem Code
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Safety Shield */}
      <div className="flex items-center gap-3.5 bg-purple-950/15 border border-purple-900/10 p-4 rounded-2xl text-[10px] text-purple-300 backdrop-blur-sm">
        <ShieldCheck className="w-5 h-5 text-emerald-400 flex-shrink-0 animate-pulse" />
        <span className="leading-relaxed">All vouchers are checked against anti-fraud ledgers. Any modification attempts or simulated coin injection claims will result in immediate machine bans.</span>
      </div>

      <GoogleAdContainer location="Rewards Page" />
      <AdsterraAdContainer location="Rewards Page" />
    </div>
  );
}
