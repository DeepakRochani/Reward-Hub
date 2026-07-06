import React, { useState, useEffect } from "react";
import { Trophy, Coins, Star, ShieldAlert, Award, Medal } from "lucide-react";

interface LeaderboardUser {
  rank: number;
  userId: number;
  name: string;
  coinsEarned: number;
}

interface LeaderboardProps {
  onFetchLeaderboard: (period: "weekly" | "monthly") => Promise<LeaderboardUser[]>;
  addToast: (msg: string, type: "success" | "error" | "info") => void;
  loading: boolean;
}

export default function Leaderboard({
  onFetchLeaderboard,
  addToast,
  loading,
}: LeaderboardProps) {
  const [period, setPeriod] = useState<"weekly" | "monthly">("weekly");
  const [standings, setStandings] = useState<LeaderboardUser[]>([]);
  const [fetching, setFetching] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchLeaderboardData = async () => {
      setFetching(true);
      try {
        const list = await onFetchLeaderboard(period);
        if (active) {
          setStandings(list);
        }
      } catch (err) {
        console.error(err);
        if (active) {
          addToast("Failed to fetch leaderboard standings.", "error");
        }
      } finally {
        if (active) {
          setFetching(false);
        }
      }
    };
    fetchLeaderboardData();
    return () => {
      active = false;
    };
  }, [period, onFetchLeaderboard]);

  // Extract top 3 for podium
  const top3 = standings.slice(0, 3);
  const others = standings.slice(3);

  // Helper to get initials
  const getInitials = (fullName: string) => {
    return fullName.substring(0, 2).toUpperCase();
  };

  return (
    <div className="space-y-6 max-w-xl mx-auto pb-24">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h3 className="text-xl font-display font-bold text-white tracking-tight flex items-center gap-1.5">
            Hall of Fame <Trophy className="w-5 h-5 text-yellow-400" />
          </h3>
          <p className="text-slate-400 text-xs">Top earning members of our community</p>
        </div>
      </div>

      {/* Period Selection Tabs */}
      <div className="flex bg-slate-900/60 p-1 rounded-xl border border-white/5 shadow-md">
        <button
          className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
            period === "weekly" ? "bg-purple-600 text-white" : "text-slate-400 hover:text-white"
          }`}
          onClick={() => setPeriod("weekly")}
        >
          Weekly Earner Limit
        </button>
        <button
          className={`flex-1 py-1.5 text-xs font-semibold rounded-lg transition-all ${
            period === "monthly" ? "bg-purple-600 text-white" : "text-slate-400 hover:text-white"
          }`}
          onClick={() => setPeriod("monthly")}
        >
          Monthly Earner Limit
        </button>
      </div>

      {fetching ? (
        <div className="text-center py-20 glass-card rounded-2xl border border-white/5">
          <Trophy className="w-10 h-10 text-yellow-500 animate-bounce mx-auto mb-3" />
          <p className="text-slate-400 text-sm">Calculating community standings...</p>
        </div>
      ) : standings.length === 0 ? (
        <div className="text-center py-16 glass-card rounded-2xl border border-white/5">
          <ShieldAlert className="w-10 h-10 text-slate-500 mx-auto mb-2" />
          <p className="text-slate-400 text-sm">No leaderboard data found for this period yet.</p>
        </div>
      ) : (
        <div className="space-y-6">
          {/* Podium representation */}
          {top3.length > 0 && (
            <div className="flex justify-center items-end gap-3 md:gap-5 pt-8 pb-4">
              {/* Rank 2 (Left) */}
              {top3[1] && (
                <div className="flex flex-col items-center">
                  <div className="relative">
                    <div className="w-12 h-12 rounded-full bg-slate-700/80 border-2 border-slate-300 flex items-center justify-center text-white text-xs font-bold font-mono shadow-md">
                      {getInitials(top3[1].name)}
                    </div>
                    <div className="absolute -bottom-1.5 -right-1 bg-slate-300 text-slate-950 w-5 h-5 rounded-full flex items-center justify-center font-mono text-[10px] font-bold">
                      2
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-slate-300 mt-2.5 truncate max-w-[80px]">
                    {top3[1].name}
                  </span>
                  <span className="text-[10px] text-yellow-400 font-bold font-mono mt-0.5 flex items-center gap-0.5">
                    {top3[1].coinsEarned} <Coins className="w-3 h-3" />
                  </span>
                  {/* Visual block */}
                  <div className="w-16 h-14 bg-gradient-to-t from-slate-800 to-slate-800/20 rounded-t-lg mt-3 border-t border-slate-700"></div>
                </div>
              )}

              {/* Rank 1 (Center) */}
              {top3[0] && (
                <div className="flex flex-col items-center -translate-y-4">
                  <div className="relative">
                    {/* Crown or Star indicator */}
                    <div className="absolute -top-6 left-1/2 -translate-x-1/2 text-yellow-400 animate-bounce">
                      <Star className="w-5.5 h-5.5 fill-current" />
                    </div>
                    <div className="w-16 h-16 rounded-full bg-yellow-500/10 border-2 border-yellow-400 flex items-center justify-center text-yellow-400 text-sm font-bold font-mono shadow-lg glow-purple">
                      {getInitials(top3[0].name)}
                    </div>
                    <div className="absolute -bottom-1.5 -right-1 bg-yellow-400 text-slate-950 w-6 h-6 rounded-full flex items-center justify-center font-mono text-xs font-bold">
                      1
                    </div>
                  </div>
                  <span className="text-sm font-bold text-white mt-3 truncate max-w-[90px]">
                    {top3[0].name}
                  </span>
                  <span className="text-xs text-yellow-400 font-extrabold font-mono mt-0.5 flex items-center gap-0.5">
                    {top3[0].coinsEarned} <Coins className="w-3.5 h-3.5" />
                  </span>
                  {/* Visual block */}
                  <div className="w-18 h-20 bg-gradient-to-t from-purple-900/60 to-purple-900/10 rounded-t-lg mt-3 border-t border-purple-500"></div>
                </div>
              )}

              {/* Rank 3 (Right) */}
              {top3[2] && (
                <div className="flex flex-col items-center">
                  <div className="relative">
                    <div className="w-12 h-12 rounded-full bg-amber-900/20 border-2 border-amber-600 flex items-center justify-center text-amber-500 text-xs font-bold font-mono shadow-md">
                      {getInitials(top3[2].name)}
                    </div>
                    <div className="absolute -bottom-1.5 -right-1 bg-amber-600 text-slate-950 w-5 h-5 rounded-full flex items-center justify-center font-mono text-[10px] font-bold">
                      3
                    </div>
                  </div>
                  <span className="text-xs font-semibold text-slate-300 mt-2.5 truncate max-w-[80px]">
                    {top3[2].name}
                  </span>
                  <span className="text-[10px] text-yellow-400 font-bold font-mono mt-0.5 flex items-center gap-0.5">
                    {top3[2].coinsEarned} <Coins className="w-3 h-3" />
                  </span>
                  {/* Visual block */}
                  <div className="w-16 h-10 bg-gradient-to-t from-amber-950/40 to-amber-950/10 rounded-t-lg mt-3 border-t border-amber-800"></div>
                </div>
              )}
            </div>
          )}

          {/* Lower ranks list */}
          {others.length > 0 && (
            <div className="space-y-2 pt-2">
              {others.map((row) => (
                <div
                  key={row.userId}
                  className="glass-card rounded-xl px-4 py-3 border border-white/5 flex justify-between items-center shadow-sm"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-xs font-mono font-semibold text-slate-500 w-6">
                      #{row.rank}
                    </span>
                    <div className="w-8 h-8 rounded-full bg-slate-900 border border-white/5 flex items-center justify-center text-slate-300 text-xs font-mono">
                      {getInitials(row.name)}
                    </div>
                    <span className="text-xs font-semibold text-white">{row.name}</span>
                  </div>

                  <span className="text-xs text-yellow-400 font-mono font-bold flex items-center gap-0.5">
                    +{row.coinsEarned} <Coins className="w-3.5 h-3.5" />
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Reward Incentive Info block */}
      <div className="flex items-center gap-2.5 bg-slate-900/60 border border-white/5 p-4 rounded-xl text-[11px] text-slate-400">
        <Award className="w-5.5 h-5.5 text-yellow-500 flex-shrink-0 animate-pulse" />
        <span>Weekly and Monthly leaderboard winners receive additional premium cash multipliers and bonus codes directly to their inboxes.</span>
      </div>
    </div>
  );
}
