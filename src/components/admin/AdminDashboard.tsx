import React from "react";
import { Users, Coins, ArrowUpRight, CheckCircle2, AlertCircle, Sparkles, TrendingUp, RefreshCw } from "lucide-react";

interface AdminDashboardProps {
  stats: any;
  onRefresh: () => void;
  loading: boolean;
}

export default function AdminDashboard({ stats, onRefresh, loading }: AdminDashboardProps) {
  if (!stats) {
    return (
      <div className="flex flex-col items-center justify-center py-20 space-y-4">
        <RefreshCw className="w-8 h-8 text-purple-400 animate-spin" />
        <p className="text-slate-400 text-sm">Gathering live system telemetry...</p>
      </div>
    );
  }

  // Calculate some simple visualization ratios
  const maxDailyValue = Math.max(...(stats.dailyAnalytics || []).map((d: any) => d.earnings || 1), 1);
  const maxSignupValue = Math.max(...(stats.dailyAnalytics || []).map((d: any) => d.signups || 1), 1);

  return (
    <div className="space-y-6">
      {/* Header Panel */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-slate-900/40 border border-white/5 p-4 rounded-2xl">
        <div>
          <h2 className="text-lg font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-400 animate-pulse" /> Live Telemetry
          </h2>
          <p className="text-xs text-slate-400">Real-time system transaction metrics & coin distributions.</p>
        </div>
        <button
          onClick={onRefresh}
          disabled={loading}
          className="flex items-center gap-1.5 bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all shadow-md shadow-purple-600/10 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
          Refresh Stats
        </button>
      </div>

      {/* Grid: Six Stats Card Deck */}
      <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
        {/* Total Members */}
        <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-4.5 flex flex-col justify-between hover:border-purple-500/20 transition-all shadow-lg relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-purple-500/5 rounded-full blur-2xl group-hover:bg-purple-500/10 transition-all"></div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Users</span>
            <div className="w-8 h-8 bg-purple-500/10 rounded-xl flex items-center justify-center text-purple-400 border border-purple-500/10">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-2xl font-extrabold text-white font-mono">{stats.totalUsers}</div>
            <p className="text-[10px] text-emerald-400 flex items-center gap-0.5 mt-1 font-medium">
              <ArrowUpRight className="w-3 h-3" />
              +{stats.newUsersToday} created today
            </p>
          </div>
        </div>

        {/* Active Earners */}
        <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-4.5 flex flex-col justify-between hover:border-blue-500/20 transition-all shadow-lg relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-2xl group-hover:bg-blue-500/10 transition-all"></div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Active Earners</span>
            <div className="w-8 h-8 bg-blue-500/10 rounded-xl flex items-center justify-center text-blue-400 border border-blue-500/10">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-2xl font-extrabold text-white font-mono">{stats.activeUsers}</div>
            <p className="text-[10px] text-slate-400 mt-1 font-mono">
              Participated in transactions
            </p>
          </div>
        </div>

        {/* Total Coins Issued */}
        <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-4.5 flex flex-col justify-between hover:border-yellow-500/20 transition-all shadow-lg relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-yellow-500/5 rounded-full blur-2xl group-hover:bg-yellow-500/10 transition-all"></div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Coins Issued</span>
            <div className="w-8 h-8 bg-yellow-500/10 rounded-xl flex items-center justify-center text-yellow-400 border border-yellow-500/10">
              <Coins className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-2xl font-extrabold text-yellow-400 font-mono">
              {stats.totalCoinsDistributed.toLocaleString()}
            </div>
            <p className="text-[10px] text-slate-400 mt-1">
              Lifetime earning metrics
            </p>
          </div>
        </div>

        {/* Total Coins Redeemed */}
        <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-4.5 flex flex-col justify-between hover:border-emerald-500/20 transition-all shadow-lg relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/10 transition-all"></div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Coins Redeemed</span>
            <div className="w-8 h-8 bg-emerald-500/10 rounded-xl flex items-center justify-center text-emerald-400 border border-emerald-500/10">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-2xl font-extrabold text-emerald-400 font-mono">
              {stats.totalCoinsRedeemed ? stats.totalCoinsRedeemed.toLocaleString() : 0}
            </div>
            <p className="text-[10px] text-slate-400 mt-1 font-mono">
              ₹{stats.totalCashWithdrawn ? stats.totalCashWithdrawn.toFixed(1) : "0.0"} Cash Transferred
            </p>
          </div>
        </div>

        {/* Pending Withdrawals */}
        <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-4.5 flex flex-col justify-between hover:border-red-500/20 transition-all shadow-lg relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/5 rounded-full blur-2xl group-hover:bg-red-500/10 transition-all"></div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Pending Cashouts</span>
            <div className="w-8 h-8 bg-red-500/10 rounded-xl flex items-center justify-center text-red-400 border border-red-500/10">
              <AlertCircle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-2xl font-extrabold text-red-400 font-mono">
              {stats.pendingWithdrawalsCount}
            </div>
            <p className="text-[10px] text-slate-400 mt-1">
              Awaiting verification review
            </p>
          </div>
        </div>

        {/* Referral Statistics */}
        <div className="bg-slate-900/60 border border-white/5 rounded-2xl p-4.5 flex flex-col justify-between hover:border-pink-500/20 transition-all shadow-lg relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-24 h-24 bg-pink-500/5 rounded-full blur-2xl group-hover:bg-pink-500/10 transition-all"></div>
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Referrals</span>
            <div className="w-8 h-8 bg-pink-500/10 rounded-xl flex items-center justify-center text-pink-400 border border-pink-500/10">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-4">
            <div className="text-2xl font-extrabold text-pink-400 font-mono">
              {stats.referralStatistics?.totalReferrals || 0}
            </div>
            <p className="text-[10px] text-slate-400 mt-1 font-mono">
              {stats.referralStatistics?.totalReferralBonusPaid || 0} bonus coins paid
            </p>
          </div>
        </div>
      </div>

      {/* Analytics Visualization Panel */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* User Growth & Signup Bar Chart */}
        <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 space-y-4 shadow-lg">
          <div>
            <h4 className="text-sm font-bold text-white">Daily Signups (Last 7 Days)</h4>
            <p className="text-[10px] text-slate-400">New user registrations grouped by calendar date.</p>
          </div>

          <div className="flex items-end justify-between h-40 pt-4 px-2">
            {(stats.dailyAnalytics || []).map((day: any) => {
              const heightPct = (day.signups / maxSignupValue) * 100;
              return (
                <div key={day.date} className="flex flex-col items-center flex-1 group">
                  <span className="text-[9px] font-mono text-purple-400 font-bold opacity-0 group-hover:opacity-100 transition-all pb-1">
                    {day.signups}
                  </span>
                  <div className="w-5 bg-purple-600/20 border-t-2 border-purple-500 rounded-t-md group-hover:bg-purple-600/40 transition-all" style={{ height: `${Math.max(heightPct, 5)}%` }}></div>
                  <span className="text-[9px] font-mono text-slate-500 mt-2">{day.dayName}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Earning & Coin distribution Trend */}
        <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 space-y-4 shadow-lg">
          <div>
            <h4 className="text-sm font-bold text-white">Coin Earning Analytics</h4>
            <p className="text-[10px] text-slate-400">Trend of aggregate coins earned from surveys & task offers.</p>
          </div>

          <div className="flex items-end justify-between h-40 pt-4 px-2">
            {(stats.dailyAnalytics || []).map((day: any) => {
              const heightPct = (day.earnings / maxDailyValue) * 100;
              return (
                <div key={day.date} className="flex flex-col items-center flex-1 group">
                  <span className="text-[9px] font-mono text-yellow-400 font-bold opacity-0 group-hover:opacity-100 transition-all pb-1">
                    {day.earnings}
                  </span>
                  <div className="w-5 bg-yellow-500/10 border-t-2 border-yellow-500/60 rounded-t-md group-hover:bg-yellow-500/30 transition-all" style={{ height: `${Math.max(heightPct, 5)}%` }}></div>
                  <span className="text-[9px] font-mono text-slate-500 mt-2">{day.dayName}</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Top Referrers & System Health Status */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Top Invite Referrers */}
        <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 space-y-4 shadow-lg">
          <div>
            <h4 className="text-sm font-bold text-white">Top Influencers / Referrers</h4>
            <p className="text-[10px] text-slate-400">Leading promoters sorted by successful invitations.</p>
          </div>

          <div className="space-y-2 max-h-[180px] overflow-y-auto pr-1">
            {!stats.topReferrers || stats.topReferrers.length === 0 ? (
              <div className="text-center py-6">
                <p className="text-xs text-slate-500">No referral links registered yet.</p>
              </div>
            ) : (
              stats.topReferrers.map((row: any, idx: number) => (
                <div key={row.referrerId} className="flex items-center justify-between p-2 rounded-xl bg-slate-900/20 border border-white/5 text-xs">
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-md bg-purple-500/10 border border-purple-500/20 text-purple-400 flex items-center justify-center font-mono font-bold text-[10px]">
                      {idx + 1}
                    </span>
                    <div>
                      <h5 className="font-semibold text-white truncate max-w-[120px]">{row.referrerName || "No Name"}</h5>
                      <p className="text-[9px] font-mono text-slate-500">{row.referrerEmail}</p>
                    </div>
                  </div>
                  <div className="text-right font-mono">
                    <div className="text-white font-bold">{row.referralCount} users</div>
                    <div className="text-[9px] text-pink-400">{row.totalCoinsEarned} Coins</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* System Health status card */}
        <div className="bg-slate-900/40 border border-white/5 rounded-2xl p-5 flex flex-col justify-between shadow-lg">
          <div>
            <h4 className="text-sm font-bold text-white">Cloud Node Status</h4>
            <p className="text-[10px] text-slate-400">General cloud host system diagnostic details.</p>
          </div>

          <div className="py-4 space-y-3.5">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-400">Security Gateways</span>
              <span className="text-emerald-400 font-bold font-mono uppercase tracking-wide flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                {stats.systemHealthStatus || "Healthy"}
              </span>
            </div>
            <div className="flex justify-between items-center text-xs border-t border-white/5 pt-3">
              <span className="text-slate-400">Database Driver</span>
              <span className="text-slate-300 font-mono">Drizzle-ORM (pg)</span>
            </div>
            <div className="flex justify-between items-center text-xs border-t border-white/5 pt-3">
              <span className="text-slate-400">Auth Server</span>
              <span className="text-slate-300 font-mono">Firebase Admin</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
