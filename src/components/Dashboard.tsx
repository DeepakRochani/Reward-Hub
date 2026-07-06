import React, { useState } from "react";
import { Wallet as WalletType, Notification as NotificationType } from "../types.ts";
import GoogleAdContainer from "./ads/GoogleAdContainer.tsx";
import AdsterraAdContainer from "./ads/AdsterraAdContainer.tsx";
import {
  Coins,
  Video,
  Award,
  Calendar,
  Sparkles,
  ChevronRight,
  TrendingUp,
  AlertCircle,
  Play,
  Volume2,
  VolumeX,
} from "lucide-react";

interface DashboardProps {
  wallet: WalletType | null;
  dailyBonusCoins: number;
  adPayouts: { short: number; standard: number; premium: number };
  onClaimDailyBonus: () => Promise<void>;
  onWatchAd: (adType: "short" | "standard" | "premium") => Promise<void>;
  addToast: (msg: string, type: "success" | "error" | "info") => void;
  setActiveTab: (tab: string) => void;
  loading: boolean;
  user: any;
}

export default function Dashboard({
  wallet,
  dailyBonusCoins,
  adPayouts,
  onClaimDailyBonus,
  onWatchAd,
  addToast,
  setActiveTab,
  loading,
  user,
}: DashboardProps) {
  const [claimingDaily, setClaimingDaily] = useState(false);
  const [adPlaying, setAdPlaying] = useState<"short" | "standard" | "premium" | null>(null);
  const [adTimer, setAdTimer] = useState(0);
  const [isMuted, setIsMuted] = useState(false);

  const handleClaimDaily = async () => {
    setClaimingDaily(true);
    try {
      await onClaimDailyBonus();
    } catch (e) {
      console.error(e);
    } finally {
      setClaimingDaily(false);
    }
  };

  const startAdPlayback = (type: "short" | "standard" | "premium") => {
    setAdPlaying(type);
    const duration = type === "short" ? 15 : type === "standard" ? 30 : 60;
    setAdTimer(duration);

    // Audio cue
    playTone(440, 0.1);

    const interval = setInterval(() => {
      setAdTimer((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        // Random tone during ad simulation for retro arcade feel
        if (prev % 5 === 0 && !isMuted) {
          playTone(554, 0.05);
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Sound Synthesizer for high craftsmanship & custom interactions
  const playTone = (freq: number, duration: number) => {
    if (isMuted) return;
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const oscillator = audioCtx.createOscillator();
      const gainNode = audioCtx.createGain();

      oscillator.type = "sine";
      oscillator.frequency.setValueAtTime(freq, audioCtx.currentTime);
      gainNode.gain.setValueAtTime(0.05, audioCtx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration);

      oscillator.connect(gainNode);
      gainNode.connect(audioCtx.destination);

      oscillator.start();
      oscillator.stop(audioCtx.currentTime + duration);
    } catch (err) {
      // Audio context may be blocked by user gesture limits
    }
  };

  const handleAdFinished = async () => {
    if (!adPlaying) return;
    const type = adPlaying;
    setAdPlaying(null);
    try {
      await onWatchAd(type);
      playTone(880, 0.3); // success chime
    } catch (err: any) {
      console.error(err);
    }
  };

  return (
    <div className="space-y-6 max-w-xl mx-auto pb-24">
      {/* 1. Header welcome */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-display font-bold text-white tracking-tight flex items-center gap-1.5">
            Hello, {user?.name || "Member"} <Sparkles className="w-4 h-4 text-emerald-400 animate-pulse" />
          </h2>
          <p className="text-slate-400 text-xs">Let's claim some rewards today!</p>
        </div>
        {user?.role === "admin" && (
          <button
            onClick={() => setActiveTab("admin")}
            className="text-xs bg-emerald-500/15 border border-emerald-500/20 text-emerald-400 px-2.5 py-1 rounded-full font-medium transition-all hover:bg-emerald-500/30"
          >
            Admin Panel
          </button>
        )}
      </div>

      <GoogleAdContainer location="Homepage Top" />
      <AdsterraAdContainer location="Homepage Top" />
      <GoogleAdContainer location="Dashboard Top" />
      <AdsterraAdContainer location="Dashboard Top" />

      {/* 2. Glassmorphic Coins Wallet Panel */}
      <div className="glass-card rounded-2xl p-6 relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-600/10 rounded-full blur-2xl"></div>
        <div className="absolute bottom-0 left-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl"></div>

        <div className="flex justify-between items-start">
          <div>
            <span className="text-xs text-slate-400 font-medium">Your Current Balance</span>
            <div className="flex items-center gap-2 mt-1.5">
              <div className="w-8 h-8 rounded-full bg-yellow-500/20 flex items-center justify-center animate-bounce">
                <Coins className="w-5 h-5 text-yellow-400" />
              </div>
              <span className="text-3xl font-display font-bold text-white tracking-tight">
                {wallet ? wallet.balance.toLocaleString() : "..."}
              </span>
              <span className="text-xs text-slate-400 font-mono self-end mb-1">COINS</span>
            </div>
            <p className="text-slate-400 text-xs mt-1 font-mono">
              Value: <span className="text-emerald-400 font-semibold">₹{(wallet ? wallet.balance / 100 : 0.0).toFixed(2)}</span> / <span className="text-purple-400 font-semibold">${(wallet ? wallet.balance / 1000 : 0.0).toFixed(2)}</span>
            </p>
          </div>
          <button
            onClick={() => setActiveTab("rewards")}
            className="bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all shadow-lg shadow-purple-600/25 flex items-center gap-1 cursor-pointer"
          >
            Redeem <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-6 pt-5 border-t border-white/5">
          <div>
            <span className="text-[10px] uppercase tracking-wider text-slate-500 block">Total Earned</span>
            <span className="text-sm font-semibold text-slate-300 font-mono">
              {wallet ? wallet.lifetimeEarned.toLocaleString() : "0"} coins
            </span>
          </div>
          <div>
            <span className="text-[10px] uppercase tracking-wider text-slate-500 block">Total Redeemed</span>
            <span className="text-sm font-semibold text-slate-300 font-mono">
              {wallet ? wallet.lifetimeRedeemed.toLocaleString() : "0"} coins
            </span>
          </div>
        </div>
      </div>

      {/* 3. Daily Bonus Tracker Widget */}
      <div className="glass-card rounded-2xl p-5 border border-purple-500/10 flex items-center justify-between relative overflow-hidden shadow-md">
        <div className="flex items-center gap-3.5 z-10">
          <div className="w-11 h-11 bg-purple-500/10 rounded-xl flex items-center justify-center border border-purple-500/15">
            <Calendar className="w-5.5 h-5.5 text-purple-400" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-white">Daily Check-In Reward</h4>
            <p className="text-xs text-slate-400 mt-0.5">Claim +{dailyBonusCoins} coins every 24 hours</p>
          </div>
        </div>

        <button
          onClick={handleClaimDaily}
          disabled={claimingDaily || loading}
          className="z-10 text-xs font-bold px-4 py-2 rounded-xl bg-purple-600 hover:bg-purple-700 disabled:bg-slate-800 disabled:text-slate-500 disabled:border-transparent text-white transition-all shadow-md cursor-pointer"
        >
          {claimingDaily ? "Claiming..." : "Claim Now"}
        </button>
      </div>

      {/* 4. Earn Coins Section (Video Ads Playlists) */}
      <div className="space-y-3">
        <h3 className="font-display font-semibold text-sm uppercase tracking-wider text-slate-400">Rewarded Videos</h3>
        
        <div className="grid grid-cols-1 gap-3.5">
          {/* Ad Short */}
          <div className="glass-card rounded-2xl p-4 flex items-center justify-between hover:border-white/10 transition-all shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-400">
                <Video className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs bg-emerald-500/15 text-emerald-400 px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider block w-max">
                  Short Video
                </span>
                <h4 className="text-sm font-semibold text-white mt-1">15s Rewarded Ad</h4>
                <p className="text-[11px] text-slate-400">Watch short video campaign to earn</p>
              </div>
            </div>
            <button
              onClick={() => startAdPlayback("short")}
              className="bg-emerald-500/15 border border-emerald-500/20 hover:bg-emerald-500 text-emerald-400 hover:text-slate-950 font-bold text-xs px-3.5 py-2 rounded-xl transition-all flex items-center gap-1 cursor-pointer font-mono"
            >
              +{adPayouts.short} <Coins className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Ad Standard */}
          <div className="glass-card rounded-2xl p-4 flex items-center justify-between hover:border-white/10 transition-all shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-400">
                <Video className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs bg-blue-500/15 text-blue-400 px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider block w-max">
                  Standard Video
                </span>
                <h4 className="text-sm font-semibold text-white mt-1">30s Rewarded Ad</h4>
                <p className="text-[11px] text-slate-400">Watch standard sponsor ad to earn</p>
              </div>
            </div>
            <button
              onClick={() => startAdPlayback("standard")}
              className="bg-blue-500/15 border border-blue-500/20 hover:bg-blue-500 text-blue-400 hover:text-slate-950 font-bold text-xs px-3.5 py-2 rounded-xl transition-all flex items-center gap-1 cursor-pointer font-mono"
            >
              +{adPayouts.standard} <Coins className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Ad Premium */}
          <div className="glass-card rounded-2xl p-4 flex items-center justify-between hover:border-white/10 transition-all shadow-sm">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-500/10 rounded-xl flex items-center justify-center text-purple-400">
                <Video className="w-5 h-5" />
              </div>
              <div>
                <span className="text-xs bg-purple-500/15 text-purple-400 px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase tracking-wider block w-max">
                  Premium Video
                </span>
                <h4 className="text-sm font-semibold text-white mt-1">60s Premium Ad</h4>
                <p className="text-[11px] text-slate-400">Watch high-paying premium ad campaign</p>
              </div>
            </div>
            <button
              onClick={() => startAdPlayback("premium")}
              className="bg-purple-500/15 border border-purple-500/20 hover:bg-purple-500 text-purple-400 hover:text-slate-950 font-bold text-xs px-3.5 py-2 rounded-xl transition-all flex items-center gap-1 cursor-pointer font-mono"
            >
              +{adPayouts.premium} <Coins className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      <GoogleAdContainer location="Homepage Middle" />
      <AdsterraAdContainer location="Homepage Middle" />
      <GoogleAdContainer location="Dashboard Sidebar" />
      <AdsterraAdContainer location="Dashboard Sidebar" />

      {/* 5. Rapid Access Banner - Offerwall & Surveys */}
      <div className="grid grid-cols-2 gap-3.5">
        <div
          onClick={() => setActiveTab("earn")}
          className="glass-card rounded-2xl p-4 text-center cursor-pointer hover:border-white/15 transition-all shadow-sm"
        >
          <div className="w-10 h-10 bg-yellow-500/10 rounded-xl flex items-center justify-center text-yellow-400 mx-auto mb-2">
            <Award className="w-5.5 h-5.5" />
          </div>
          <h4 className="text-xs font-bold text-white">Offerwall Tasks</h4>
          <span className="text-[10px] text-slate-400 block mt-1">Earn up to 1000+ coins</span>
        </div>
        <div
          onClick={() => setActiveTab("earn")}
          className="glass-card rounded-2xl p-4 text-center cursor-pointer hover:border-white/15 transition-all shadow-sm"
        >
          <div className="w-10 h-10 bg-purple-500/10 rounded-xl flex items-center justify-center text-purple-400 mx-auto mb-2">
            <TrendingUp className="w-5.5 h-5.5" />
          </div>
          <h4 className="text-xs font-bold text-white">Paid Surveys</h4>
          <span className="text-[10px] text-slate-400 block mt-1">Earn 100-300 coins</span>
        </div>
      </div>

      {/* Polish Indicator */}
      <div className="flex items-center gap-2 bg-slate-900/60 border border-white/5 p-3 rounded-xl text-[11px] text-slate-400">
        <AlertCircle className="w-4 h-4 text-purple-400 flex-shrink-0" />
        <span>Withdrawals are processed manually by administrators within 24 hours.</span>
      </div>

      <GoogleAdContainer location="Homepage Bottom" />
      <AdsterraAdContainer location="Homepage Bottom" />
      <GoogleAdContainer location="Dashboard Footer" />
      <AdsterraAdContainer location="Dashboard Footer" />

      {/* Interactive fullscreen ad simulation player */}
      {adPlaying && (
        <div className="fixed inset-0 bg-slate-950 z-[100] flex flex-col justify-between p-6">
          {/* Header */}
          <div className="flex items-center justify-between">
            <span className="text-[11px] bg-white/10 text-white font-mono px-3 py-1.5 rounded-full uppercase tracking-wider">
              Sponsor Video Campaign
            </span>
            <button
              onClick={() => setIsMuted(!isMuted)}
              className="text-white bg-white/10 hover:bg-white/20 p-2.5 rounded-full transition-all"
            >
              {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            </button>
          </div>

          {/* Interactive Player Simulation Visuals */}
          <div className="my-auto text-center space-y-6">
            <div className="relative w-28 h-28 mx-auto flex items-center justify-center">
              {/* Outer pulsing ring */}
              <div className="absolute inset-0 bg-gradient-to-tr from-purple-600 to-emerald-400 rounded-full animate-spin opacity-40 blur-[4px]"></div>
              <div className="absolute inset-2 bg-slate-950 rounded-full flex items-center justify-center z-10">
                <Play className="w-10 h-10 text-purple-400 fill-current animate-pulse" />
              </div>
            </div>

            <div className="space-y-2">
              <h3 className="font-display font-bold text-xl text-white tracking-tight">
                Simulating Interactive Partner Ad
              </h3>
              <p className="text-xs text-slate-400 max-w-xs mx-auto">
                Please watch this advertisement completely. Closing earlier will void coin earnings.
              </p>
            </div>

            {/* Simulated advertisement progress bar */}
            <div className="w-full max-w-xs mx-auto bg-slate-900 h-2.5 rounded-full overflow-hidden border border-white/5">
              <div
                className="bg-gradient-to-r from-purple-500 to-emerald-400 h-full transition-all duration-1000 ease-linear"
                style={{
                  width: `${
                    ((adPlaying === "short" ? 15 : adPlaying === "standard" ? 30 : 60) - adTimer) /
                    (adPlaying === "short" ? 15 : adPlaying === "standard" ? 30 : 60) * 100
                  }%`,
                }}
              ></div>
            </div>
          </div>

          {/* Bottom Countdown & Action */}
          <div className="flex flex-col items-center gap-3">
            {adTimer > 0 ? (
              <span className="font-mono text-sm text-slate-400">
                Reward available in <strong className="text-white text-lg">{adTimer}s</strong>
              </span>
            ) : (
              <span className="text-emerald-400 text-sm font-bold flex items-center gap-1.5 animate-bounce">
                🎉 Reward Unlocked!
              </span>
            )}

            <button
              id="claim-ad-reward-btn"
              disabled={adTimer > 0}
              onClick={handleAdFinished}
              className="w-full max-w-xs bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold rounded-2xl py-3.5 transition-all text-sm shadow-xl cursor-pointer"
            >
              {adTimer > 0 ? "Watch to Unlock Coins" : "Claim Coin Reward Now"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
