import React, { useState, useEffect } from "react";
import { auth } from "./lib/firebase.ts";
import { onAuthStateChanged, signOut } from "firebase/auth";
import {
  Coins,
  Award,
  Gift,
  Trophy,
  User as UserIcon,
  Flame,
  X,
  Bell,
  Volume2,
  VolumeX,
  ShieldCheck,
} from "lucide-react";

// Imports of custom sub-views
import AuthView from "./components/AuthView.tsx";
import Dashboard from "./components/Dashboard.tsx";
import EarnSection from "./components/EarnSection.tsx";
import RewardsCatalog from "./components/RewardsCatalog.tsx";
import Leaderboard from "./components/Leaderboard.tsx";
import ProfileSection from "./components/ProfileSection.tsx";
import AdminPanel from "./components/AdminPanel.tsx";
import NotificationCenter from "./components/NotificationCenter.tsx";

import { User, Wallet, Withdrawal, Offer, Survey } from "./types.ts";

export default function App() {
  const [firebaseUser, setFirebaseUser] = useState<any | null>(null);
  const [authChecked, setAuthChecked] = useState(false);
  const [activeTab, setActiveTab] = useState<string>("dashboard");
  const [loading, setLoading] = useState(false);

  // Core synchronized profile data states
  const [userProfile, setUserProfile] = useState<User | null>(null);
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [offers, setOffers] = useState<Offer[]>([]);
  const [surveys, setSurveys] = useState<Survey[]>([]);
  const [withdrawals, setWithdrawals] = useState<Withdrawal[]>([]);

  // Config settings state
  const [settings, setSettings] = useState<any>({
    min_withdrawal_coins: 1000,
    coins_per_rupee: 100,
    daily_bonus_coins: 50,
    ad_payout_short: 10,
    ad_payout_standard: 25,
    ad_payout_premium: 60,
    maintenance_mode: false,
    announcement_enabled: false,
    announcement_text: "",
    announcement_type: "info",
    feature_toggles: {
      withdrawals: true,
      ads: true,
      surveys: true,
      referrals: true,
      daily_rewards: true,
      offers: true,
    }
  });

  // Custom Toast state
  const [toasts, setToasts] = useState<Array<{ id: number; msg: string; type: "success" | "error" | "info" }>>([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [unreadNotificationsCount, setUnreadNotificationsCount] = useState(0);

  const addToast = (msg: string, type: "success" | "error" | "info" = "info") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, msg, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  // Setup auth state observer
  useEffect(() => {
    if (window.location.pathname === "/admin") {
      setActiveTab("admin");
    }
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      (window as any).firebaseUser = user; // Expose globally for AdminPanel/Auth helpers if needed
      if (user) {
        setLoading(true);
        try {
          await syncUserData(user);
        } catch (err) {
          console.error("Auth sync error:", err);
        } finally {
          setLoading(false);
        }
      } else {
        // Reset states
        setUserProfile(null);
        setWallet(null);
        setOffers([]);
        setSurveys([]);
        setWithdrawals([]);
      }
      setAuthChecked(true);
    });
    return unsubscribe;
  }, []);

  // Sync user profile, wallet, offers, surveys, settings and withdrawals
  const syncUserData = async (currentUser: any) => {
    try {
      const token = await currentUser.getIdToken();
      const headers = {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "x-device-id": localStorage.getItem("RH_DEVICE_ID") || "web_default",
        "x-referred-by": localStorage.getItem("RH_REFERRED_BY") || "",
      };

      // 1. Fetch User details (creates user if not exists)
      const meRes = await fetch("/api/me", { headers });
      if (!meRes.ok) throw new Error("Failed to sync profile");
      const meData = await meRes.json();
      setUserProfile(meData.user);

      // Once successfully synced, clear temporary local referral trigger
      localStorage.removeItem("RH_REFERRED_BY");

      // 2. Fetch Wallet
      const walletRes = await fetch("/api/wallet", { headers });
      if (walletRes.ok) {
        const walletData = await walletRes.json();
        setWallet(walletData.wallet);
      }

      // 3. Fetch Settings
      const settingsRes = await fetch("/api/settings");
      if (settingsRes.ok) {
        const settingsData = await settingsRes.json();
        setSettings({
          min_withdrawal_coins: settingsData.min_withdrawal_coins || 1000,
          coins_per_rupee: settingsData.coins_per_rupee || 100,
          daily_bonus_coins: settingsData.daily_bonus_coins || 50,
          ad_payout_short: settingsData.ad_payout_short || 10,
          ad_payout_standard: settingsData.ad_payout_standard || 25,
          ad_payout_premium: settingsData.ad_payout_premium || 60,
          maintenance_mode: settingsData.maintenance_mode || false,
          announcement_enabled: settingsData.announcement_enabled || false,
          announcement_text: settingsData.announcement_text || "",
          announcement_type: settingsData.announcement_type || "info",
          feature_toggles: settingsData.feature_toggles || {
            withdrawals: true,
            ads: true,
            surveys: true,
            referrals: true,
            daily_rewards: true,
            offers: true,
          }
        });
      }

      // 4. Fetch Offers
      const offersRes = await fetch("/api/offers", { headers });
      if (offersRes.ok) {
        const offersData = await offersRes.json();
        setOffers(offersData);
      }

      // 5. Fetch Surveys
      const surveysRes = await fetch("/api/surveys", { headers });
      if (surveysRes.ok) {
        const surveysData = await surveysRes.json();
        setSurveys(surveysData);
      }

      // 6. Fetch Withdrawals History
      const withdrawalsRes = await fetch("/api/withdrawals", { headers });
      if (withdrawalsRes.ok) {
        const withdrawalsData = await withdrawalsRes.json();
        setWithdrawals(withdrawalsData);
      }

      // 7. Fetch Notifications Count
      const notificationsRes = await fetch("/api/notifications", { headers });
      if (notificationsRes.ok) {
        const notificationsData = await notificationsRes.json();
        const unreadCount = notificationsData.filter((n: any) => !n.isRead).length;
        setUnreadNotificationsCount(unreadCount);
      }
    } catch (err: any) {
      console.error(err);
      addToast("Failed to synchronize account data with server.", "error");
    }
  };

  // Claims Daily Check-In Bonus
  const handleClaimDailyBonus = async () => {
    if (!firebaseUser) return;
    setLoading(true);
    try {
      const token = await firebaseUser.getIdToken();
      const res = await fetch("/api/daily-bonus", {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        addToast(data.message || `Claimed +${settings.daily_bonus_coins} check-in coins!`, "success");
        await syncUserData(firebaseUser);
      } else {
        addToast(data.error || "You have already claimed your check-in bonus today.", "error");
      }
    } catch (err: any) {
      addToast("Error claiming daily bonus.", "error");
    } finally {
      setLoading(false);
    }
  };

  // Watch Ad Coins Reward
  const handleWatchAd = async (adType: "short" | "standard" | "premium") => {
    if (!firebaseUser) return;
    setLoading(true);
    try {
      const token = await firebaseUser.getIdToken();
      const res = await fetch("/api/watch-ad", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ adType }),
      });
      const data = await res.json();
      if (res.ok) {
        addToast(data.message || `Earned coin reward!`, "success");
        await syncUserData(firebaseUser);
      } else {
        addToast(data.error || "Failed to reward coins.", "error");
      }
    } catch (err) {
      addToast("Error completing ad reward.", "error");
    } finally {
      setLoading(false);
    }
  };

  // Complete task offer
  const handleCompleteOffer = async (offerId: number) => {
    if (!firebaseUser) return;
    setLoading(true);
    try {
      const token = await firebaseUser.getIdToken();
      const res = await fetch(`/api/offers/${offerId}/complete`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) {
        addToast(data.message || "Task validated & reward credited!", "success");
        await syncUserData(firebaseUser);
      } else {
        addToast(data.error || "Failed to complete task.", "error");
      }
    } catch (err) {
      addToast("Error validating task offer.", "error");
    } finally {
      setLoading(false);
    }
  };

  // Submit Survey Answers
  const handleCompleteSurvey = async (surveyId: number, answers: any) => {
    if (!firebaseUser) return;
    setLoading(true);
    try {
      const token = await firebaseUser.getIdToken();
      const res = await fetch(`/api/surveys/${surveyId}/complete`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ answers }),
      });
      const data = await res.json();
      if (res.ok) {
        addToast(data.message || "Survey submitted! Coins credited.", "success");
        await syncUserData(firebaseUser);
      } else {
        addToast(data.error || "Failed to submit survey answers.", "error");
      }
    } catch (err) {
      addToast("Error submitting survey.", "error");
    } finally {
      setLoading(false);
    }
  };

  // Submit Cashout Withdrawal Request
  const handleSubmitWithdrawal = async (amountCoins: number, method: string, details: string) => {
    if (!firebaseUser) return;
    setLoading(true);
    try {
      const token = await firebaseUser.getIdToken();
      const res = await fetch("/api/withdrawals", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amountCoins,
          paymentMethod: method,
          paymentDetails: details,
        }),
      });
      const data = await res.json();
      if (res.ok) {
        addToast("Withdrawal cashout request submitted successfully!", "success");
        await syncUserData(firebaseUser);
      } else {
        addToast(data.error || "Failed to submit cashout.", "error");
      }
    } catch (err) {
      addToast("Error requesting cashout.", "error");
    } finally {
      setLoading(false);
    }
  };

  // Fetch Leaderboard Standings
  const handleFetchLeaderboard = async (period: "weekly" | "monthly") => {
    try {
      const res = await fetch(`/api/leaderboard?period=${period}`);
      if (res.ok) {
        return await res.json();
      }
      return [];
    } catch (err) {
      console.error(err);
      return [];
    }
  };

  // Fetch Referral Program List
  const handleFetchReferrals = async () => {
    if (!firebaseUser) return { referrals: [] };
    try {
      const token = await firebaseUser.getIdToken();
      const res = await fetch("/api/referrals", {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        return await res.json();
      }
      return { referrals: [] };
    } catch (err) {
      console.error(err);
      return { referrals: [] };
    }
  };

  // Handles Logout
  const handleLogout = async () => {
    setLoading(true);
    try {
      await signOut(auth);
      addToast("You have been signed out.", "info");
    } catch (err) {
      addToast("Failed to sign out.", "error");
    } finally {
      setLoading(false);
    }
  };

  // If Auth states have not been checked yet
  if (!authChecked) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-center items-center">
        <Trophy className="w-12 h-12 text-purple-500 animate-bounce mb-4" />
        <p className="text-slate-400 font-medium text-sm">Synchronizing Secure Tokens...</p>
      </div>
    );
  }

  // If user is not logged in, show Auth Screen
  if (!firebaseUser) {
    return (
      <>
        <AuthView onAuthSuccess={() => syncUserData(auth.currentUser)} addToast={addToast} />

        {/* Global Floating Toasts Container */}
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-[1000] w-full max-w-sm px-4 space-y-2">
          {toasts.map((t) => (
            <div
              key={t.id}
              className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center justify-between shadow-xl backdrop-blur-md animate-[slideUp_0.3s_ease-out] ${
                t.type === "success"
                  ? "bg-emerald-950/85 border-emerald-500/20 text-emerald-300"
                  : t.type === "error"
                  ? "bg-red-950/85 border-red-500/20 text-red-300"
                  : "bg-slate-900/90 border-white/10 text-slate-300"
              }`}
            >
              <span>{t.msg}</span>
              <button
                onClick={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))}
                className="text-slate-500 hover:text-white transition-all pl-2.5"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </>
    );
  }

  const isAdmin = userProfile && ["admin", "super_admin", "moderator"].includes(userProfile.role);

  if (settings.maintenance_mode && !isAdmin) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col items-center justify-center p-6 relative overflow-hidden">
        <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-900/10 rounded-full blur-[100px] pointer-events-none animate-pulse"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-amber-900/10 rounded-full blur-[100px] pointer-events-none animate-pulse"></div>

        <div className="max-w-md w-full bg-slate-900/40 border border-white/5 rounded-3xl p-8 space-y-6 text-center backdrop-blur-xl shadow-2xl relative z-10 animate-[fadeIn_0.3s_ease-out]">
          <div className="mx-auto w-16 h-16 bg-amber-500/15 border border-amber-500/25 text-amber-400 rounded-2xl flex items-center justify-center animate-bounce">
            <Flame className="w-8 h-8 text-amber-400 fill-current" />
          </div>
          
          <div className="space-y-2">
            <h1 className="text-xl font-extrabold font-display tracking-tight text-white">System Under Upgrade</h1>
            <p className="text-xs text-slate-400 leading-relaxed">
              RewardHub is currently undergoing planned database schema synchronization and high-speed ledger optimizations.
            </p>
          </div>

          <div className="p-4 bg-slate-950/50 border border-white/5 rounded-2xl text-[11px] text-slate-400 font-mono space-y-1.5 text-left">
            <div className="flex justify-between">
              <span>Status:</span>
              <span className="text-amber-400 font-bold">Planned Maintenance</span>
            </div>
            <div className="flex justify-between">
              <span>Expected Duration:</span>
              <span className="text-white">~45 minutes</span>
            </div>
            <div className="flex justify-between">
              <span>Your Coins & Balances:</span>
              <span className="text-emerald-400">100% Secured ✓</span>
            </div>
          </div>

          <div className="space-y-2 text-xs pt-2">
            <a 
              href="https://t.me/RewardHubSupport" 
              target="_blank" 
              rel="noopener noreferrer" 
              className="w-full py-3 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl transition-all shadow-lg shadow-purple-600/15 flex items-center justify-center gap-1.5"
            >
              Contact Support Channel
            </a>
            <button 
              onClick={() => syncUserData(auth.currentUser)}
              className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl transition-all border border-white/5 flex items-center justify-center gap-1.5 cursor-pointer"
            >
              Refresh App Status
            </button>
          </div>
        </div>

        <p className="text-[10px] text-slate-500 font-mono mt-8 z-10">RewardHub Core v1.2.0 • Secured Security Gateway</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-between relative overflow-hidden">
      {/* Decorative ambient backgrounds */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-purple-900/10 rounded-full blur-[100px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] bg-emerald-900/10 rounded-full blur-[100px] pointer-events-none"></div>

      {/* Admin Maintenance Mode Active Banner Alert */}
      {settings.maintenance_mode && (
        <div className="bg-amber-500 text-slate-950 text-center py-1.5 px-4 text-[10px] font-extrabold tracking-wider uppercase flex items-center justify-center gap-1.5 z-50">
          <span className="w-1.5 h-1.5 bg-slate-950 rounded-full animate-ping"></span>
          Maintenance Mode Active — Client Endpoints are Intercepted
        </div>
      )}

      {/* 1. Global Header Bar */}
      <header className="sticky top-0 bg-slate-950/80 backdrop-blur-md z-40 border-b border-white/5 py-4 px-6 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-tr from-purple-600 to-emerald-400 flex items-center justify-center">
            <Flame className="w-5 h-5 text-slate-950 fill-current" />
          </div>
          <span className="font-display font-bold text-lg tracking-tight text-white">
            RewardHub
          </span>
        </div>

        {/* Header interactive wallet quick-balance */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-slate-900/80 border border-white/5 px-3 py-1.5 rounded-full text-xs font-mono text-yellow-400 font-bold shadow-inner">
            <Coins className="w-3.5 h-3.5 animate-pulse" />{" "}
            {wallet ? wallet.balance.toLocaleString() : "..."}
          </div>
          <button
            onClick={() => setShowNotifications(true)}
            className="relative text-slate-400 hover:text-white p-1 transition-all cursor-pointer"
          >
            <Bell className="w-4.5 h-4.5" />
            {unreadNotificationsCount > 0 && (
              <span className="absolute top-0.5 right-0.5 w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span>
            )}
          </button>
        </div>
      </header>

      {/* Global Live Announcement Banner */}
      {settings.announcement_enabled && settings.announcement_text && (
        <div className={`text-center py-2 px-6 text-xs font-semibold flex items-center justify-center gap-2 border-b border-white/5 z-30 transition-all ${
          settings.announcement_type === "success" 
            ? "bg-emerald-950/60 text-emerald-300 border-emerald-500/10" 
            : settings.announcement_type === "warning"
            ? "bg-amber-950/60 text-amber-300 border-amber-500/10"
            : settings.announcement_type === "error"
            ? "bg-red-950/60 text-red-300 border-red-500/10"
            : "bg-purple-950/60 text-purple-300 border-purple-500/10"
        }`}>
          <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse shrink-0"></span>
          <span className="truncate">{settings.announcement_text}</span>
        </div>
      )}

      {/* 2. Scrollable Body Views */}
      <main className="flex-1 overflow-y-auto px-4 md:px-6 py-6 z-10">
        {activeTab === "dashboard" && (
          <Dashboard
            wallet={wallet}
            dailyBonusCoins={settings.daily_bonus_coins}
            adPayouts={{
              short: settings.ad_payout_short,
              standard: settings.ad_payout_standard,
              premium: settings.ad_payout_premium,
            }}
            onClaimDailyBonus={handleClaimDailyBonus}
            onWatchAd={handleWatchAd}
            addToast={addToast}
            setActiveTab={setActiveTab}
            loading={loading}
            user={userProfile}
          />
        )}

        {activeTab === "earn" && (
          <EarnSection
            offers={offers}
            surveys={surveys}
            onCompleteOffer={handleCompleteOffer}
            onCompleteSurvey={handleCompleteSurvey}
            addToast={addToast}
            loading={loading}
            onSyncUser={() => firebaseUser && syncUserData(firebaseUser)}
          />
        )}

        {activeTab === "rewards" && (
          <RewardsCatalog
            wallet={wallet}
            minWithdrawalCoins={settings.min_withdrawal_coins}
            coinsPerRupee={settings.coins_per_rupee}
            onSubmitWithdrawal={handleSubmitWithdrawal}
            addToast={addToast}
            loading={loading}
            firebaseUser={firebaseUser}
            onSyncUser={() => firebaseUser && syncUserData(firebaseUser)}
          />
        )}

        {activeTab === "leaderboard" && (
          <Leaderboard
            onFetchLeaderboard={handleFetchLeaderboard}
            addToast={addToast}
            loading={loading}
          />
        )}

        {activeTab === "profile" && (
          <ProfileSection
            user={userProfile}
            withdrawals={withdrawals}
            onLogout={handleLogout}
            addToast={addToast}
            loading={loading}
            onFetchReferrals={handleFetchReferrals}
          />
        )}

        {activeTab === "admin" && (
          userProfile ? (
            ["admin", "super_admin", "moderator"].includes(userProfile.role) ? (
              <AdminPanel addToast={addToast} loading={loading} />
            ) : (
              <div className="flex flex-col items-center justify-center py-20 px-6 text-center max-w-md mx-auto space-y-6">
                <div className="w-16 h-16 bg-red-500/10 border border-red-500/25 rounded-2xl flex items-center justify-center text-red-500 animate-bounce">
                  <X className="w-8 h-8" />
                </div>
                <div className="space-y-2">
                  <h2 className="font-display font-extrabold text-2xl text-white tracking-tight">Unauthorized Access</h2>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    Your account (<strong>{userProfile.email}</strong>) has the <strong>{userProfile.role}</strong> role and does not have permission to access the Administrator Panel.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setActiveTab("dashboard");
                    window.history.pushState({}, "", "/");
                  }}
                  className="w-full bg-slate-900 border border-white/5 text-white hover:bg-slate-850 text-sm font-semibold py-3 px-6 rounded-xl transition-all cursor-pointer"
                >
                  Back to Dashboard
                </button>
              </div>
            )
          ) : (
            <div className="flex flex-col items-center justify-center py-20 px-6 text-center max-w-md mx-auto space-y-6">
              <div className="w-16 h-16 bg-purple-500/10 border border-purple-500/25 rounded-2xl flex items-center justify-center text-purple-400">
                <UserIcon className="w-8 h-8" />
              </div>
              <div className="space-y-2">
                <h2 className="font-display font-extrabold text-2xl text-white tracking-tight">Admin Credentials Required</h2>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Please authenticate with an administrator or moderator account to open the control dashboard.
                </p>
              </div>
              <button
                onClick={() => {
                  setActiveTab("profile");
                }}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white text-sm font-semibold py-3 px-6 rounded-xl transition-all shadow-lg shadow-purple-600/10 cursor-pointer"
              >
                Go to Authentication / Profile
              </button>
            </div>
          )
        )}
      </main>

      {/* 3. Global Floating Toasts Container */}
      <div className="fixed bottom-24 left-1/2 -translate-x-1/2 z-[1000] w-full max-w-sm px-4 space-y-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`p-3.5 rounded-xl border text-xs font-semibold flex items-center justify-between shadow-xl backdrop-blur-md animate-[slideUp_0.3s_ease-out] ${
              t.type === "success"
                ? "bg-emerald-950/85 border-emerald-500/20 text-emerald-300"
                : t.type === "error"
                ? "bg-red-950/85 border-red-500/20 text-red-300"
                : "bg-slate-900/90 border-white/10 text-slate-300"
            }`}
          >
            <span>{t.msg}</span>
            <button
              onClick={() => setToasts((prev) => prev.filter((item) => item.id !== t.id))}
              className="text-slate-500 hover:text-white transition-all pl-2.5"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))}
      </div>

      {showNotifications && (
        <NotificationCenter
          firebaseUser={firebaseUser}
          onClose={() => setShowNotifications(false)}
          addToast={addToast}
          onNotificationsCountUpdate={(count) => setUnreadNotificationsCount(count)}
        />
      )}

      {/* 4. Beautiful Bottom Navigation Bar */}
      <nav className="fixed bottom-0 left-0 right-0 bg-slate-950/85 backdrop-blur-lg border-t border-white/5 z-40 pb-safe">
        <div className="max-w-xl mx-auto px-6 py-3.5 flex justify-between items-center text-xs">
          {(() => {
            const navItems = [
              { key: "dashboard", label: "Home", icon: <Flame className="w-5.5 h-5.5" /> },
              { key: "earn", label: "Earn", icon: <Award className="w-5.5 h-5.5" /> },
              { key: "rewards", label: "Redeem", icon: <Gift className="w-5.5 h-5.5" /> },
              { key: "leaderboard", label: "Top List", icon: <Trophy className="w-5.5 h-5.5" /> },
              { key: "profile", label: "Profile", icon: <UserIcon className="w-5.5 h-5.5" /> },
            ];

            if (userProfile && ["admin", "super_admin", "moderator"].includes(userProfile.role)) {
              navItems.push({ key: "admin", label: "Admin", icon: <ShieldCheck className="w-5.5 h-5.5 text-purple-400" /> });
            }

            return navItems.map((item) => (
              <button
                key={item.key}
                onClick={() => {
                  setActiveTab(item.key);
                  window.history.pushState({}, "", item.key === "admin" ? "/admin" : "/");
                }}
                className={`flex flex-col items-center gap-1 transition-all cursor-pointer relative ${
                  activeTab === item.key
                    ? "text-purple-400 font-bold"
                    : "text-slate-500 hover:text-slate-300 font-medium"
                }`}
              >
                {item.icon}
                <span className="text-[10px]">{item.label}</span>
                {activeTab === item.key && (
                  <span className="absolute -top-1 w-1 h-1 bg-purple-400 rounded-full"></span>
                )}
              </button>
            ));
          })()}
        </div>
      </nav>
    </div>
  );
}
