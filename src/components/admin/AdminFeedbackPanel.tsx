import React, { useState, useEffect } from "react";
import { 
  MessageSquare, 
  Sparkles, 
  AlertTriangle, 
  Star, 
  ThumbsUp, 
  User, 
  Clock, 
  Download, 
  Trash2, 
  Filter, 
  CheckCircle2, 
  RefreshCw, 
  TrendingUp, 
  BarChart3, 
  CheckSquare, 
  AlertOctagon,
  Eye,
  Settings,
  ChevronDown,
  Search
} from "lucide-react";

interface FeedbackItem {
  id: number;
  userId: number;
  title: string;
  description: string;
  category: string;
  rating: number | null;
  status: string;
  votesCount: number;
  createdAt: string;
  updatedAt: string;
  creatorName: string | null;
  creatorEmail: string | null;
}

interface FeedbackAnalytics {
  totalFeedback: number;
  categories: { bug: number; feature: number; experience: number; other: number };
  statuses: { pending: number; planned: number; in_progress: number; completed: number; declined: number };
  satisfaction: {
    average: number;
    totalRatings: number;
    breakdown: { "1": number; "2": number; "3": number; "4": number; "5": number };
    trends: Array<{ date: string; avgRating: number; count: number }>;
  };
  bugs: {
    trends: Array<{ date: string; submitted: number; completed: number }>;
  };
  mostRequestedFeatures: Array<{
    id: number;
    title: string;
    description: string;
    votesCount: number;
    status: string;
    createdAt: string;
    creatorName: string | null;
  }>;
}

interface AdminFeedbackPanelProps {
  addToast: (msg: string, type: "success" | "error" | "info") => void;
}

export default function AdminFeedbackPanel({ addToast }: AdminFeedbackPanelProps) {
  const [activeSubTab, setActiveSubTab] = useState<"dashboard" | "moderator">("dashboard");
  const [feedbackList, setFeedbackList] = useState<FeedbackItem[]>([]);
  const [analytics, setAnalytics] = useState<FeedbackAnalytics | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<number | null>(null);

  // Filter/Sort states for moderator list
  const [categoryFilter, setCategoryFilter] = useState<string>("");
  const [statusFilter, setStatusFilter] = useState<string>("");
  const [searchQuery, setSearchQuery] = useState("");

  const getAuthHeaders = async () => {
    const firebaseUser = (window as any).firebaseUser || null;
    if (!firebaseUser) return {};
    const token = await firebaseUser.getIdToken();
    return {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const headers = await getAuthHeaders();
      
      // Fetch moderator feedback list
      const resList = await fetch("/api/admin/feedback", { headers });
      if (resList.ok) {
        const listData = await resList.json();
        setFeedbackList(listData);
      }

      // Fetch analytics payload
      const resAnalytics = await fetch("/api/admin/feedback/analytics", { headers });
      if (resAnalytics.ok) {
        const analyticsData = await resAnalytics.json();
        setAnalytics(analyticsData);
      } else {
        addToast("Failed to fetch analytics aggregates.", "error");
      }
    } catch (err: any) {
      console.error(err);
      addToast("Network connection error.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [activeSubTab]);

  const handleUpdateStatus = async (id: number, status: string) => {
    setActionLoadingId(id);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/feedback/${id}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ status }),
      });

      if (res.ok) {
        addToast(`Feedback status updated to ${status.replace("_", " ")}!`, "success");
        // Update local state directly
        setFeedbackList(prev => 
          prev.map(item => item.id === id ? { ...item, status } : item)
        );
      } else {
        addToast("Failed to update status.", "error");
      }
    } catch (err: any) {
      console.error(err);
      addToast("Connection error.", "error");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleUpdateCategory = async (id: number, category: string) => {
    setActionLoadingId(id);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/feedback/${id}`, {
        method: "PATCH",
        headers,
        body: JSON.stringify({ category }),
      });

      if (res.ok) {
        addToast(`Feedback category updated to ${category}!`, "success");
        setFeedbackList(prev => 
          prev.map(item => item.id === id ? { ...item, category } : item)
        );
      } else {
        addToast("Failed to update category.", "error");
      }
    } catch (err: any) {
      console.error(err);
      addToast("Connection error.", "error");
    } finally {
      setActionLoadingId(null);
    }
  };

  const handleDeleteFeedback = async (id: number) => {
    if (!window.confirm("Are you sure you want to permanently delete this feedback entry?")) {
      return;
    }
    setActionLoadingId(id);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/admin/feedback/${id}`, {
        method: "DELETE",
        headers,
      });

      if (res.ok) {
        addToast("Feedback item deleted successfully.", "success");
        setFeedbackList(prev => prev.filter(item => item.id !== id));
      } else {
        addToast("Failed to delete item.", "error");
      }
    } catch (err: any) {
      console.error(err);
      addToast("Connection error.", "error");
    } finally {
      setActionLoadingId(null);
    }
  };

  // CSV Report Exporter
  const handleExportCSV = () => {
    if (feedbackList.length === 0) {
      addToast("No feedback records available to export.", "error");
      return;
    }

    try {
      const headers = ["ID", "Creator Name", "Creator Email", "Title", "Description", "Category", "Rating", "Status", "Upvotes", "Created At"];
      const rows = feedbackList.map(item => [
        item.id,
        item.creatorName || "Anonymous",
        item.creatorEmail || "N/A",
        `"${item.title.replace(/"/g, '""')}"`,
        `"${item.description.replace(/"/g, '""')}"`,
        item.category,
        item.rating || "",
        item.status,
        item.votesCount,
        new Date(item.createdAt).toLocaleString()
      ]);

      const csvContent = "data:text/csv;charset=utf-8," 
        + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");

      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `feedback_report_${new Date().toISOString().split("T")[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      addToast("Feedback CSV Report generated & downloaded!", "success");
    } catch (err: any) {
      console.error("Export error:", err);
      addToast("Failed to generate report file.", "error");
    }
  };

  // Filter lists based on search query and controls
  const filteredList = feedbackList.filter(item => {
    const matchCategory = !categoryFilter || item.category === categoryFilter;
    const matchStatus = !statusFilter || item.status === statusFilter;
    
    let matchQuery = true;
    if (searchQuery.trim()) {
      const query = searchQuery.toLowerCase();
      matchQuery = (
        item.title.toLowerCase().includes(query) ||
        item.description.toLowerCase().includes(query) ||
        (item.creatorEmail && item.creatorEmail.toLowerCase().includes(query)) ||
        (item.creatorName && item.creatorName.toLowerCase().includes(query))
      );
    }

    return matchCategory && matchStatus && matchQuery;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "planned": return "bg-blue-500/10 border-blue-500/20 text-blue-400";
      case "in_progress": return "bg-yellow-500/10 border-yellow-500/20 text-yellow-400";
      case "completed": return "bg-emerald-500/10 border-emerald-500/20 text-emerald-400";
      case "declined": return "bg-rose-500/10 border-rose-500/20 text-rose-400";
      default: return "bg-slate-500/10 border-white/5 text-slate-400";
    }
  };

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case "bug": return "bg-rose-500/10 border-rose-500/20 text-rose-400";
      case "feature": return "bg-amber-500/10 border-amber-500/20 text-amber-400";
      case "experience": return "bg-cyan-500/10 border-cyan-500/20 text-cyan-400";
      default: return "bg-slate-500/10 border-white/5 text-slate-400";
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Tab Header Panel */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/5 pb-4">
        <div>
          <h2 className="font-display font-extrabold text-lg text-white flex items-center gap-2">
            <MessageSquare className="w-5.5 h-5.5 text-purple-400" />
            Feedback Moderator Hub
          </h2>
          <p className="text-xs text-slate-400">
            Analyze customer satisfaction, handle feature requests, and resolve bug logs.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex gap-2">
          <button
            onClick={() => setActiveSubTab(activeSubTab === "dashboard" ? "moderator" : "dashboard")}
            className="px-3.5 py-1.5 bg-slate-900 hover:bg-slate-800 border border-white/5 text-xs font-bold text-slate-300 rounded-xl transition-all cursor-pointer flex items-center gap-1.5"
          >
            {activeSubTab === "dashboard" ? (
              <>
                <Settings className="w-3.5 h-3.5 text-purple-400" />
                Moderator View ({feedbackList.length})
              </>
            ) : (
              <>
                <TrendingUp className="w-3.5 h-3.5 text-purple-400" />
                Analytics Dashboard
              </>
            )}
          </button>

          <button
            onClick={handleExportCSV}
            className="px-3.5 py-1.5 bg-purple-600 hover:bg-purple-500 text-xs font-bold text-white rounded-xl transition-all cursor-pointer flex items-center gap-1.5 shadow-md shadow-purple-600/10"
          >
            <Download className="w-3.5 h-3.5" />
            Export Report
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-20 space-y-3">
          <RefreshCw className="w-8 h-8 text-purple-400 animate-spin" />
          <p className="text-xs text-slate-500 font-mono">Aggregating telemetry logs...</p>
        </div>
      ) : activeSubTab === "dashboard" && analytics ? (
        <div className="space-y-6 animate-[fadeIn_0.15s_ease-out]">
          
          {/* Analytics Key Metrics Row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            
            <div className="glass-card rounded-2xl p-4 border border-white/5 space-y-1.5">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Total Feedback</span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-white font-mono">{analytics.totalFeedback}</span>
                <span className="text-[9px] text-emerald-400 font-bold font-mono">100% logs</span>
              </div>
            </div>

            <div className="glass-card rounded-2xl p-4 border border-white/5 space-y-1.5">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">User Satisfaction</span>
              <div className="flex items-center gap-1.5">
                <span className="text-2xl font-extrabold text-white font-mono">{analytics.satisfaction.average}</span>
                <div className="flex items-center">
                  <Star className="w-4 h-4 text-yellow-400 fill-yellow-400" />
                </div>
                <span className="text-[9px] text-slate-500 font-mono">({analytics.satisfaction.totalRatings})</span>
              </div>
            </div>

            <div className="glass-card rounded-2xl p-4 border border-white/5 space-y-1.5">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Pending Actions</span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-amber-400 font-mono">
                  {analytics.statuses.pending}
                </span>
                <span className="text-[9px] text-slate-500 font-mono">items</span>
              </div>
            </div>

            <div className="glass-card rounded-2xl p-4 border border-white/5 space-y-1.5">
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Bug Reports</span>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-extrabold text-rose-400 font-mono">{analytics.categories.bug}</span>
                <span className="text-[9px] text-emerald-400 font-bold font-mono">
                  {analytics.categories.bug + analytics.categories.feature > 0 
                    ? `${Math.round((analytics.categories.bug / (analytics.categories.bug + analytics.categories.feature)) * 100)}%` 
                    : "0%"} ratio
                </span>
              </div>
            </div>

          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            
            {/* Satisfaction Trends SVG Line Chart */}
            <div className="glass-card rounded-2xl p-5 border border-white/5 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <TrendingUp className="w-4 h-4 text-purple-400" />
                  Satisfaction Trend (7 Days)
                </h3>
                <span className="text-[10px] text-emerald-400 font-mono font-bold">Avg {analytics.satisfaction.average} Stars</span>
              </div>

              {/* Responsive custom SVG Line Graph */}
              <div className="h-44 w-full flex items-end relative pt-4">
                <div className="absolute inset-0 flex flex-col justify-between text-[9px] font-mono text-slate-600 pointer-events-none pb-6">
                  <div className="border-b border-white/5 w-full pb-1 flex justify-between"><span>5.0 ★</span></div>
                  <div className="border-b border-white/5 w-full pb-1 flex justify-between"><span>3.0 ★</span></div>
                  <div className="border-b border-white/5 w-full pb-1 flex justify-between"><span>1.0 ★</span></div>
                </div>

                <svg className="w-full h-32 overflow-visible z-10" viewBox="0 0 400 100" preserveAspectRatio="none">
                  {(() => {
                    const trends = analytics.satisfaction.trends;
                    if (trends.length < 2) return null;
                    const points = trends.map((item, index) => {
                      const x = (index / (trends.length - 1)) * 400;
                      // Max rating is 5, scale coordinate: 0 maps to 100, 5 maps to 0
                      const y = 100 - (item.avgRating / 5) * 100;
                      return `${x},${y}`;
                    }).join(" ");

                    return (
                      <>
                        {/* Gradient Fill under line */}
                        <path
                          d={`M 0,100 L ${points} L 400,100 Z`}
                          fill="url(#satisfaction-grad)"
                          opacity="0.15"
                        />
                        {/* Smooth Line */}
                        <polyline
                          fill="none"
                          stroke="#a855f7"
                          strokeWidth="2.5"
                          points={points}
                        />
                        {/* Tooltip circles */}
                        {trends.map((item, index) => {
                          const x = (index / (trends.length - 1)) * 400;
                          const y = 100 - (item.avgRating / 5) * 100;
                          return (
                            <g key={index} className="group cursor-pointer">
                              <circle
                                cx={x}
                                cy={y}
                                r="4"
                                fill="#ffffff"
                                stroke="#a855f7"
                                strokeWidth="2"
                              />
                            </g>
                          );
                        })}
                        {/* SVG Definitions */}
                        <defs>
                          <linearGradient id="satisfaction-grad" x1="0%" y1="0%" x2="0%" y2="100%">
                            <stop offset="0%" stopColor="#a855f7" />
                            <stop offset="100%" stopColor="#a855f7" stopOpacity="0" />
                          </linearGradient>
                        </defs>
                      </>
                    );
                  })()}
                </svg>
              </div>

              {/* Labels */}
              <div className="flex justify-between text-[9px] font-mono text-slate-500 border-t border-white/5 pt-2">
                {analytics.satisfaction.trends.map((t, i) => (
                  <span key={i}>{t.date.split("-")[2]}</span>
                ))}
              </div>
            </div>

            {/* Bug Trends SVG Bar Chart */}
            <div className="glass-card rounded-2xl p-5 border border-white/5 space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <AlertOctagon className="w-4 h-4 text-rose-400" />
                  Bug Submission Logs (7 Days)
                </h3>
                <span className="text-[10px] text-rose-400 font-mono font-bold">Total {analytics.categories.bug} Bugs</span>
              </div>

              {/* Custom SVG Bar Chart */}
              <div className="h-44 w-full flex items-end relative pt-4">
                <div className="absolute inset-0 flex flex-col justify-between text-[9px] font-mono text-slate-600 pointer-events-none pb-6">
                  <div className="border-b border-white/5 w-full pb-1"></div>
                  <div className="border-b border-white/5 w-full pb-1"></div>
                  <div className="border-b border-white/5 w-full pb-1"></div>
                </div>

                <div className="w-full h-32 flex justify-between items-end px-2 z-10">
                  {analytics.bugs.trends.map((day, idx) => {
                    // Normalize height based on max bugs seen
                    const maxBugs = Math.max(...analytics.bugs.trends.map(d => d.submitted), 4);
                    const submittedH = day.submitted > 0 ? (day.submitted / maxBugs) * 100 : 0;
                    const completedH = day.completed > 0 ? (day.completed / maxBugs) * 100 : 0;

                    return (
                      <div key={idx} className="flex flex-col items-center flex-1 space-y-1">
                        <div className="w-full h-24 flex items-end justify-center gap-1">
                          {/* Submitted Bug Bar */}
                          <div 
                            className="w-2.5 bg-rose-500 rounded-t-sm transition-all duration-500"
                            style={{ height: `${submittedH}%` }}
                            title={`${day.submitted} Bugs submitted`}
                          ></div>
                          {/* Resolved Bug Bar */}
                          <div 
                            className="w-2.5 bg-emerald-500 rounded-t-sm transition-all duration-500"
                            style={{ height: `${completedH}%` }}
                            title={`${day.completed} Bugs completed`}
                          ></div>
                        </div>
                        <span className="text-[9px] font-mono text-slate-500">{day.date.split("-")[2]}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Chart Legend */}
              <div className="flex gap-4 justify-center text-[10px] font-mono border-t border-white/5 pt-2.5">
                <span className="flex items-center gap-1 text-slate-400">
                  <span className="w-2 h-2 bg-rose-500 rounded-full block"></span> Submitted
                </span>
                <span className="flex items-center gap-1 text-slate-400">
                  <span className="w-2 h-2 bg-emerald-500 rounded-full block"></span> Resolved
                </span>
              </div>
            </div>

          </div>

          {/* Most Requested Features & Status Summary Grid */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
            
            {/* Left Col: Most Requested Features (Votes rank) */}
            <div className="md:col-span-8 glass-card rounded-2xl p-5 border border-white/5 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-400" />
                Most Requested Community Features
              </h3>

              {analytics.mostRequestedFeatures.length === 0 ? (
                <div className="text-center py-10">
                  <p className="text-slate-500 text-xs">No feature requests submitted yet.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {analytics.mostRequestedFeatures.map((f, idx) => (
                    <div 
                      key={f.id} 
                      className="flex items-center justify-between p-3.5 bg-slate-950/40 border border-white/5 rounded-xl gap-4 hover:border-white/10 transition"
                    >
                      <div className="flex items-start gap-3 min-w-0">
                        <span className="w-6 h-6 rounded-lg bg-purple-600/10 text-purple-400 font-mono font-bold text-xs flex items-center justify-center shrink-0">
                          #{idx + 1}
                        </span>
                        <div className="min-w-0">
                          <h4 className="text-xs font-bold text-white truncate">{f.title}</h4>
                          <p className="text-[10px] text-slate-400 truncate max-w-sm">{f.description}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 shrink-0">
                        {getStatusColor(f.status) && (
                          <span className={`text-[8px] font-bold uppercase py-0.5 px-2 rounded-full border ${getStatusColor(f.status)}`}>
                            {f.status}
                          </span>
                        )}

                        <div className="flex items-center gap-1.5 py-1 px-2.5 bg-slate-900 border border-white/5 rounded-lg text-xs font-bold font-mono text-purple-400">
                          <ThumbsUp className="w-3.5 h-3.5" />
                          {f.votesCount}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Right Col: Category & Status Breakdown Progress blocks */}
            <div className="md:col-span-4 glass-card rounded-2xl p-5 border border-white/5 space-y-4">
              <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                <CheckSquare className="w-4 h-4 text-purple-400" />
                Category Demographics
              </h3>

              <div className="space-y-3.5 text-xs font-mono">
                {Object.entries(analytics.categories).map(([cat, val]) => {
                  const pct = analytics.totalFeedback > 0 ? ((val as number) / analytics.totalFeedback) * 100 : 0;
                  return (
                    <div key={cat} className="space-y-1">
                      <div className="flex justify-between text-[11px]">
                        <span className="capitalize text-slate-400 font-sans font-medium">{cat}</span>
                        <span className="text-white font-bold">{val} ({Math.round(pct)}%)</span>
                      </div>
                      <div className="w-full bg-slate-950 h-1.5 rounded-full overflow-hidden border border-white/5">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${
                            cat === "bug" ? "bg-rose-500" : cat === "feature" ? "bg-amber-500" : "bg-purple-500"
                          }`}
                          style={{ width: `${pct}%` }}
                        ></div>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="border-t border-white/5 pt-4 space-y-2">
                <h4 className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Resolution Progress</h4>
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-slate-400">Bugs Resolved:</span>
                  <span className="text-emerald-400 font-bold">
                    {analytics.categories.bug > 0 
                      ? `${Math.round((analytics.bugs.trends.reduce((sum, d) => sum + d.completed, 0) / analytics.categories.bug) * 100)}%` 
                      : "100%"}
                  </span>
                </div>
              </div>
            </div>

          </div>

        </div>
      ) : (
        /* Moderator Management List View */
        <div className="space-y-4 animate-[fadeIn_0.15s_ease-out]">
          
          {/* Controls: Searches & Dropdowns */}
          <div className="bg-slate-950/40 border border-white/5 p-4 rounded-xl flex flex-col md:flex-row gap-3">
            
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input
                type="text"
                placeholder="Search feedback keywords, authors, or email signatures..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950 border border-white/5 rounded-xl py-2 pl-10 pr-4 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-purple-500/50"
              />
            </div>

            <div className="flex gap-2 shrink-0">
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                className="bg-slate-950 border border-white/5 rounded-xl p-2 px-3 text-xs text-slate-400 focus:outline-none cursor-pointer"
              >
                <option value="">All Categories</option>
                <option value="feature">Features</option>
                <option value="bug">Bugs</option>
                <option value="experience">Ratings</option>
                <option value="other">Other</option>
              </select>

              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-slate-950 border border-white/5 rounded-xl p-2 px-3 text-xs text-slate-400 focus:outline-none cursor-pointer"
              >
                <option value="">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="planned">Planned</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="declined">Declined</option>
              </select>
            </div>

          </div>

          {/* Table list */}
          {filteredList.length === 0 ? (
            <div className="text-center py-20 bg-slate-950/20 border border-white/5 rounded-2xl">
              <MessageSquare className="w-8 h-8 text-slate-600 mx-auto mb-2" />
              <p className="text-slate-400 text-xs">No feedback matches the filter constraints.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredList.map((item) => (
                <div 
                  key={item.id} 
                  className="bg-slate-950/40 border border-white/5 hover:border-white/10 transition-all p-5 rounded-2xl space-y-4"
                >
                  <div className="flex justify-between gap-4 items-start">
                    <div className="space-y-1.5 flex-1 min-w-0">
                      
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className={`text-[9px] font-bold uppercase py-0.5 px-2 rounded-full border ${getCategoryColor(item.category)}`}>
                          {item.category}
                        </span>
                        
                        <span className={`text-[9px] font-bold uppercase py-0.5 px-2 rounded-full border ${getStatusColor(item.status)}`}>
                          {item.status.replace("_", " ")}
                        </span>

                        <span className="text-[9px] font-mono text-slate-500">Ref: F-00{item.id}</span>
                      </div>

                      <h3 className="text-xs font-bold text-white leading-snug">{item.title}</h3>
                      <p className="text-slate-400 text-[11px] leading-relaxed break-words whitespace-pre-wrap">{item.description}</p>
                    
                      {item.rating && (
                        <div className="flex items-center gap-1 pt-1">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star 
                              key={star} 
                              className={`w-3.5 h-3.5 ${star <= (item.rating || 0) ? "text-yellow-400 fill-yellow-400" : "text-slate-700"}`} 
                            />
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Upvotes badge */}
                    <div className="shrink-0 flex items-center gap-1.5 py-1.5 px-3 bg-slate-900 border border-white/5 rounded-xl text-xs font-bold font-mono text-purple-400">
                      <ThumbsUp className="w-3.5 h-3.5" />
                      {item.votesCount}
                    </div>
                  </div>

                  {/* Creator Info & Action Row */}
                  <div className="border-t border-white/5 pt-3.5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-[10px] font-mono text-slate-500">
                    
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                      <span className="flex items-center gap-1.5">
                        <User className="w-3.5 h-3.5 text-slate-600" />
                        {item.creatorName || "Anonymous User"} ({item.creatorEmail || "No Email"})
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-slate-600" />
                        {new Date(item.createdAt).toLocaleString()}
                      </span>
                    </div>

                    {/* Moderator action controls */}
                    <div className="flex gap-1.5 w-full sm:w-auto justify-end flex-wrap">
                      
                      {/* Update Category Dropdown */}
                      <div className="relative group">
                        <select
                          disabled={actionLoadingId === item.id}
                          value={item.category}
                          onChange={(e) => handleUpdateCategory(item.id, e.target.value)}
                          className="bg-slate-900 hover:bg-slate-850 border border-white/5 text-[10px] font-bold rounded-lg p-1.5 px-3 focus:outline-none cursor-pointer text-slate-300"
                        >
                          <option value="feature">Category: Feature</option>
                          <option value="bug">Category: Bug</option>
                          <option value="experience">Category: Rating</option>
                          <option value="other">Category: Other</option>
                        </select>
                      </div>

                      {/* Update Status Dropdown */}
                      <select
                        disabled={actionLoadingId === item.id}
                        value={item.status}
                        onChange={(e) => handleUpdateStatus(item.id, e.target.value)}
                        className="bg-slate-900 hover:bg-slate-850 border border-white/5 text-[10px] font-bold rounded-lg p-1.5 px-3 focus:outline-none cursor-pointer text-slate-300"
                      >
                        <option value="pending">Status: Pending</option>
                        <option value="planned">Status: Planned</option>
                        <option value="in_progress">Status: In Progress</option>
                        <option value="completed">Status: Completed</option>
                        <option value="declined">Status: Declined</option>
                      </select>

                      {/* Delete Action */}
                      <button
                        onClick={() => handleDeleteFeedback(item.id)}
                        disabled={actionLoadingId === item.id}
                        className="p-1.5 bg-rose-950/20 hover:bg-rose-950/40 border border-rose-900/15 rounded-lg text-rose-400 cursor-pointer transition-all flex items-center justify-center shrink-0"
                        title="Delete Feedback"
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

    </div>
  );
}
