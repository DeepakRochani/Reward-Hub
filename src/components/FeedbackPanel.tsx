import React, { useState, useEffect } from "react";
import { 
  MessageSquare, 
  Send, 
  Star, 
  AlertTriangle, 
  Sparkles, 
  CheckCircle2, 
  HelpCircle, 
  ThumbsUp, 
  SlidersHorizontal, 
  Search, 
  User, 
  Clock, 
  Eye, 
  RefreshCw 
} from "lucide-react";
import { User as UserType } from "../types.ts";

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
  userVoted: boolean;
}

interface FeedbackPanelProps {
  user: UserType | null;
  addToast: (msg: string, type: "success" | "error" | "info") => void;
  onClose: () => void;
}

export default function FeedbackPanel({ user, addToast, onClose }: FeedbackPanelProps) {
  const [activeTab, setActiveTab] = useState<"submit" | "browse">("browse");
  const [feedbackList, setFeedbackList] = useState<FeedbackItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [votingId, setVotingId] = useState<number | null>(null);

  // Form states
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<"bug" | "feature" | "experience" | "other">("feature");
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);

  // Filter/Sort states
  const [filterCategory, setFilterCategory] = useState<string>("");
  const [filterStatus, setFilterStatus] = useState<string>("");
  const [sortBy, setSortBy] = useState<string>("votes");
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

  const fetchFeedback = async () => {
    setLoading(true);
    try {
      const headers = await getAuthHeaders();
      const params = new URLSearchParams();
      if (filterCategory) params.append("category", filterCategory);
      if (filterStatus) params.append("status", filterStatus);
      if (sortBy) params.append("sort", sortBy);

      const res = await fetch(`/api/feedback?${params.toString()}`, { headers });
      if (res.ok) {
        const data = await res.json();
        setFeedbackList(data);
      } else {
        addToast("Failed to load feedback entries.", "error");
      }
    } catch (err: any) {
      console.error("Error loading feedback:", err);
      addToast("Network connection error.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFeedback();
  }, [filterCategory, filterStatus, sortBy]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) {
      addToast("Please fill out all required fields.", "error");
      return;
    }

    setSubmitting(true);
    try {
      const headers = await getAuthHeaders();
      const body: Record<string, any> = {
        title: title.trim(),
        description: description.trim(),
        category,
      };

      if (category === "experience") {
        body.rating = rating;
      }

      const res = await fetch("/api/feedback", {
        method: "POST",
        headers,
        body: JSON.stringify(body),
      });

      if (res.ok) {
        addToast("Feedback submitted successfully! Thank you.", "success");
        setTitle("");
        setDescription("");
        setCategory("feature");
        setRating(5);
        setActiveTab("browse");
        fetchFeedback();
      } else {
        const errData = await res.json();
        addToast(errData.error || "Submission failed.", "error");
      }
    } catch (err: any) {
      console.error(err);
      addToast("An error occurred during submission.", "error");
    } finally {
      setSubmitting(false);
    }
  };

  const handleVote = async (id: number) => {
    if (votingId !== null) return;
    setVotingId(id);

    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/feedback/${id}/vote`, {
        method: "POST",
        headers,
      });

      if (res.ok) {
        const data = await res.json();
        // Update local list state
        setFeedbackList(prev => 
          prev.map(item => 
            item.id === id 
              ? { ...item, userVoted: data.voted, votesCount: data.votesCount } 
              : item
          )
        );
        addToast(data.voted ? "Feature upvoted successfully!" : "Upvote removed.", "info");
      } else {
        addToast("Failed to register vote.", "error");
      }
    } catch (err: any) {
      console.error(err);
      addToast("Voting connection error.", "error");
    } finally {
      setVotingId(null);
    }
  };

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
      case "bug":
        return <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />;
      case "feature":
        return <Sparkles className="w-3.5 h-3.5 text-amber-400" />;
      case "experience":
        return <Star className="w-3.5 h-3.5 text-cyan-400 fill-cyan-400" />;
      default:
        return <HelpCircle className="w-3.5 h-3.5 text-slate-400" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "planned":
        return (
          <span className="bg-blue-500/10 border border-blue-500/20 text-blue-300 text-[9px] font-bold uppercase py-0.5 px-2 rounded-full">
            Planned
          </span>
        );
      case "in_progress":
        return (
          <span className="bg-yellow-500/10 border border-yellow-500/20 text-yellow-300 text-[9px] font-bold uppercase py-0.5 px-2 rounded-full animate-pulse">
            In Progress
          </span>
        );
      case "completed":
        return (
          <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-[9px] font-bold uppercase py-0.5 px-2 rounded-full">
            Completed
          </span>
        );
      case "declined":
        return (
          <span className="bg-rose-500/10 border border-rose-500/20 text-rose-300 text-[9px] font-bold uppercase py-0.5 px-2 rounded-full">
            Declined
          </span>
        );
      default:
        return (
          <span className="bg-slate-500/10 border border-slate-500/20 text-slate-400 text-[9px] font-bold uppercase py-0.5 px-2 rounded-full">
            Pending Review
          </span>
        );
    }
  };

  // Filter list based on search query
  const filteredFeedback = feedbackList.filter(item => {
    if (!searchQuery.trim()) return true;
    const query = searchQuery.toLowerCase();
    return (
      item.title.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query) ||
      (item.creatorName && item.creatorName.toLowerCase().includes(query))
    );
  });

  return (
    <div className="space-y-6">
      {/* Dynamic Header */}
      <div className="flex justify-between items-center border-b border-white/5 pb-4">
        <div className="space-y-1">
          <h2 className="font-display font-extrabold text-xl text-white flex items-center gap-2">
            <MessageSquare className="w-5.5 h-5.5 text-purple-400" />
            Feedback & Feature Center
          </h2>
          <p className="text-xs text-slate-400">
            Suggest features, upvote others, report app bugs, or rate your experience!
          </p>
        </div>
      </div>

      {/* Tabs selector */}
      <div className="flex bg-slate-950 p-1 rounded-xl border border-white/5">
        <button
          onClick={() => setActiveTab("browse")}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
            activeTab === "browse"
              ? "bg-purple-600/20 text-purple-300 border border-purple-500/20"
              : "text-slate-400 hover:text-white"
          }`}
        >
          Browse Features & Bug Reports
        </button>
        <button
          onClick={() => setActiveTab("submit")}
          className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
            activeTab === "submit"
              ? "bg-purple-600/20 text-purple-300 border border-purple-500/20"
              : "text-slate-400 hover:text-white"
          }`}
        >
          Submit Feedback / Report Bug
        </button>
      </div>

      {/* View renders */}
      {activeTab === "submit" ? (
        <form onSubmit={handleSubmit} className="space-y-4 animate-[fadeIn_0.15s_ease-out]">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-300 block">Feedback Category</label>
              <select
                value={category}
                onChange={(e: any) => setCategory(e.target.value)}
                className="w-full bg-slate-950 border border-white/10 rounded-xl p-3 text-white text-xs cursor-pointer focus:border-purple-500 focus:outline-none"
              >
                <option value="feature">✨ Suggest a Feature</option>
                <option value="bug">🐛 Report an App Bug</option>
                <option value="experience">⭐ Rate App Experience</option>
                <option value="other">💬 General Feedback / Other</option>
              </select>
            </div>

            {category === "experience" && (
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-slate-300 block">Experience Star Rating</label>
                <div className="flex items-center gap-2 py-2">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      type="button"
                      key={star}
                      onClick={() => setRating(star)}
                      onMouseEnter={() => setHoverRating(star)}
                      onMouseLeave={() => setHoverRating(null)}
                      className="cursor-pointer transition-transform hover:scale-110"
                    >
                      <Star 
                        className={`w-6 h-6 ${
                          star <= (hoverRating !== null ? hoverRating : rating)
                            ? "text-yellow-400 fill-yellow-400"
                            : "text-slate-600"
                        }`}
                      />
                    </button>
                  ))}
                  <span className="text-xs font-mono text-slate-400 ml-2">
                    {rating === 5 ? "Excellent! 🔥" : rating === 4 ? "Very Good! 👍" : rating === 3 ? "Good" : rating === 2 ? "Needs Work" : "Poor 😢"}
                  </span>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300 block">Title / Heading</label>
            <input
              type="text"
              placeholder={
                category === "feature" 
                  ? "e.g., Add Daily Coin Spin Wheel" 
                  : category === "bug" 
                  ? "e.g., Rewarded video fails to grant coins" 
                  : "Brief summary heading..."
              }
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              maxLength={80}
              required
              className="w-full bg-slate-950 border border-white/10 rounded-xl p-3 text-white text-xs focus:border-purple-500 focus:outline-none placeholder-slate-600"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-300 block">Detailed Description</label>
            <textarea
              placeholder={
                category === "feature" 
                  ? "Describe the feature, why it will benefit the community, and how you imagine it working..." 
                  : category === "bug" 
                  ? "Describe the bug, step-by-step how to reproduce it, and what happens instead of expected behavior..." 
                  : "Tell us what you like or how we can improve RewardHub..."
              }
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              maxLength={1000}
              required
              className="w-full bg-slate-950 border border-white/10 rounded-xl p-3 text-white text-xs resize-none focus:border-purple-500 focus:outline-none placeholder-slate-600"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-purple-600 hover:bg-purple-500 disabled:bg-purple-800 text-white font-bold text-xs rounded-xl cursor-pointer transition-all flex items-center justify-center gap-2 shadow-lg shadow-purple-600/15"
          >
            {submitting ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Send className="w-3.5 h-3.5" />
            )}
            Submit Feedback Record
          </button>
        </form>
      ) : (
        <div className="space-y-4 animate-[fadeIn_0.15s_ease-out]">
          
          {/* Controls Panel: Search & Filters */}
          <div className="bg-slate-950/50 border border-white/5 p-4 rounded-xl space-y-3">
            
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3.5" />
              <input
                type="text"
                placeholder="Search feedback keywords or authors..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950 border border-white/5 rounded-xl py-2.5 pl-10 pr-4 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-purple-500/50"
              />
            </div>

            {/* Dropdown Filters & Sorts */}
            <div className="grid grid-cols-3 gap-2">
              <select
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="bg-slate-950/80 border border-white/5 rounded-lg p-2 text-[11px] text-slate-400 focus:outline-none cursor-pointer"
              >
                <option value="">All Categories</option>
                <option value="feature">Features</option>
                <option value="bug">Bugs</option>
                <option value="experience">Ratings</option>
                <option value="other">Other</option>
              </select>

              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="bg-slate-950/80 border border-white/5 rounded-lg p-2 text-[11px] text-slate-400 focus:outline-none cursor-pointer"
              >
                <option value="">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="planned">Planned</option>
                <option value="in_progress">In Progress</option>
                <option value="completed">Completed</option>
                <option value="declined">Declined</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-slate-950/80 border border-white/5 rounded-lg p-2 text-[11px] text-slate-400 focus:outline-none cursor-pointer"
              >
                <option value="votes">Most Voted</option>
                <option value="newest">Newest</option>
                <option value="oldest">Oldest</option>
              </select>
            </div>
          </div>

          {/* Feedback list */}
          {loading ? (
            <div className="flex flex-col items-center justify-center py-12 space-y-2">
              <RefreshCw className="w-6 h-6 text-purple-400 animate-spin" />
              <p className="text-[11px] text-slate-500 font-mono">Synchronizing community ledger...</p>
            </div>
          ) : filteredFeedback.length === 0 ? (
            <div className="text-center py-16 bg-slate-950/20 border border-white/5 rounded-2xl">
              <MessageSquare className="w-8 h-8 text-slate-600 mx-auto mb-2" />
              <p className="text-slate-400 text-xs">No feedback matches your query.</p>
              <button 
                onClick={() => { setActiveTab("submit"); }} 
                className="mt-3 py-1.5 px-4 bg-slate-900 border border-white/5 rounded-xl text-purple-300 text-xs font-bold hover:bg-slate-800 transition cursor-pointer"
              >
                Submit First Record!
              </button>
            </div>
          ) : (
            <div className="space-y-3 max-h-[40vh] overflow-y-auto pr-1">
              {filteredFeedback.map((item) => (
                <div 
                  key={item.id} 
                  className="bg-slate-950/40 border border-white/5 hover:border-white/10 transition-all p-4 rounded-2xl flex justify-between gap-4 items-start"
                >
                  <div className="space-y-2.5 flex-1 min-w-0">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="inline-flex items-center gap-1 py-0.5 px-2 bg-slate-900/80 border border-white/5 rounded-lg text-[10px] font-bold font-mono">
                          {getCategoryIcon(item.category)}
                          <span className="capitalize">{item.category}</span>
                        </span>
                        {getStatusBadge(item.status)}
                      </div>

                      <h3 className="text-xs font-bold text-white truncate leading-snug">{item.title}</h3>
                    </div>

                    <p className="text-[11px] text-slate-400 leading-relaxed font-sans break-words whitespace-pre-wrap">
                      {item.description}
                    </p>

                    {item.rating !== null && (
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star 
                            key={star} 
                            className={`w-3.5 h-3.5 ${
                              star <= (item.rating || 0) 
                                ? "text-yellow-400 fill-yellow-400" 
                                : "text-slate-700"
                            }`} 
                          />
                        ))}
                      </div>
                    )}

                    <div className="flex items-center gap-3 text-[9px] text-slate-500 font-mono">
                      <span className="flex items-center gap-1">
                        <User className="w-3 h-3 text-slate-600" />
                        {item.creatorName || "Anonymous User"}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3 text-slate-600" />
                        {new Date(item.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>

                  {/* Voting component (strictly for feature requests or any categorized suggestions) */}
                  <div className="shrink-0 flex flex-col items-center">
                    <button
                      onClick={() => handleVote(item.id)}
                      disabled={votingId === item.id}
                      className={`flex flex-col items-center gap-1 p-2 rounded-xl border transition-all cursor-pointer ${
                        item.userVoted
                          ? "bg-purple-600/10 border-purple-500/30 text-purple-400 font-bold"
                          : "bg-slate-900/60 border-white/5 text-slate-500 hover:text-slate-300"
                      }`}
                      style={{ minWidth: "48px" }}
                    >
                      <ThumbsUp className={`w-3.5 h-3.5 ${item.userVoted ? "fill-purple-400 animate-bounce" : ""}`} />
                      <span className="text-[10px] font-mono font-bold leading-none">{item.votesCount}</span>
                    </button>
                    {item.category === "feature" && (
                      <span className="text-[8px] text-slate-600 font-mono uppercase tracking-wider mt-1">Upvote</span>
                    )}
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
