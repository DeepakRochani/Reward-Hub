import React, { useState, useEffect } from "react";
import { Mail, HelpCircle, MessageSquare, AlertCircle, CheckCircle, Send, RefreshCw, Phone, History, Tag, Clock, ChevronRight, ArrowLeft, Loader2, User, Shield, CheckCircle2, X } from "lucide-react";

interface ContactUsProps {
  user: any;
  addToast: (msg: string, type: "success" | "error" | "info") => void;
  onClose?: () => void;
}

export default function ContactUs({ user, addToast, onClose }: ContactUsProps) {
  // Tabs: "new" (Create Ticket) vs "history" (My Tickets)
  const [activeTab, setActiveTab] = useState<"new" | "history">("new");
  
  // Create ticket states
  const [form, setForm] = useState({
    subject: "Withdrawal Delay Inquiry",
    category: "withdrawal", // withdrawal, offers, account, other
    message: "",
    priority: "normal",
    telegram: "",
  });
  const [sending, setSending] = useState(false);
  const [ticketCreated, setTicketCreated] = useState<any>(null);

  // Tickets list states
  const [ticketsList, setTicketsList] = useState<any[]>([]);
  const [loadingTickets, setLoadingTickets] = useState(false);

  // Selected conversation thread
  const [selectedTicket, setSelectedTicket] = useState<any | null>(null);
  const [repliesList, setRepliesList] = useState<any[]>([]);
  const [loadingReplies, setLoadingReplies] = useState(false);
  const [newReplyMessage, setNewReplyMessage] = useState("");
  const [sendingReply, setSendingReply] = useState(false);

  const getAuthHeaders = async () => {
    const userObj = (window as any).firebaseUser || null;
    if (!userObj) return {};
    const token = await userObj.getIdToken();
    return {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
  };

  // Load User's tickets
  const loadUserTickets = async () => {
    setLoadingTickets(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/support/tickets", { headers });
      if (res.ok) {
        const data = await res.json();
        setTicketsList(data);
      }
    } catch (err) {
      console.error("Error loading tickets:", err);
    } finally {
      setLoadingTickets(false);
    }
  };

  // Load replies for a selected ticket
  const loadTicketReplies = async (ticketId: number) => {
    setLoadingReplies(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/support/tickets/${ticketId}/replies`, { headers });
      if (res.ok) {
        const data = await res.json();
        setRepliesList(data);
      }
    } catch (err) {
      console.error("Error loading replies:", err);
    } finally {
      setLoadingReplies(false);
    }
  };

  useEffect(() => {
    if (activeTab === "history" && !selectedTicket) {
      loadUserTickets();
    }
  }, [activeTab, selectedTicket]);

  const handleSubmitTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.message.trim()) {
      addToast("Please write a detailed explanation before submitting.", "error");
      return;
    }

    setSending(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch("/api/support/ticket", {
        method: "POST",
        headers,
        body: JSON.stringify({
          subject: form.subject,
          category: form.category,
          message: form.message,
          priority: form.priority,
          telegram: form.telegram,
          email: user?.email || "anonymous@rewardhub.com",
          name: user?.name || "Anonymous Member"
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setTicketCreated(data.ticket);
        addToast("Support ticket registered successfully!", "success");
        setForm({
          subject: "Withdrawal Delay Inquiry",
          category: "withdrawal",
          message: "",
          priority: "normal",
          telegram: "",
        });
      } else {
        const err = await res.json();
        addToast(err.error || "Failed to create support ticket.", "error");
      }
    } catch (err: any) {
      addToast("Network error submitting support request.", "error");
    } finally {
      setSending(false);
    }
  };

  const handleSendReplySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReplyMessage.trim() || !selectedTicket) return;

    setSendingReply(true);
    try {
      const headers = await getAuthHeaders();
      const res = await fetch(`/api/support/tickets/${selectedTicket.id}/reply`, {
        method: "POST",
        headers,
        body: JSON.stringify({ message: newReplyMessage.trim() }),
      });

      if (res.ok) {
        setNewReplyMessage("");
        await loadTicketReplies(selectedTicket.id);
        addToast("Message sent to helpdesk.", "success");
      } else {
        addToast("Failed to post message.", "error");
      }
    } catch (err) {
      addToast("Network error sending reply.", "error");
    } finally {
      setSendingReply(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "closed":
        return <span className="bg-red-500/10 border border-red-500/20 text-red-400 text-[9px] font-bold px-2 py-0.5 rounded">CLOSED</span>;
      case "pending":
        return <span className="bg-orange-500/10 border border-orange-500/20 text-orange-400 text-[9px] font-bold px-2 py-0.5 rounded animate-pulse">PENDING AGENT</span>;
      default:
        return <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[9px] font-bold px-2 py-0.5 rounded">OPEN</span>;
    }
  };

  return (
    <div className="space-y-6 max-w-xl mx-auto p-1 text-slate-300">
      {/* 1. Header Bar with Tabs */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/5 pb-4.5">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-purple-500/10 border border-purple-500/20 rounded-xl flex items-center justify-center text-purple-400 animate-pulse">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-extrabold text-white text-base tracking-tight">Helpdesk Support</h3>
            <p className="text-[11px] text-slate-400">Raise issues, track solutions, and chat directly with administrators</p>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex bg-slate-950 p-1 rounded-xl w-full sm:w-auto">
          <button
            onClick={() => {
              setSelectedTicket(null);
              setActiveTab("new");
            }}
            className={`flex-1 sm:flex-initial text-center px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              activeTab === "new"
                ? "bg-purple-600 text-white shadow-md shadow-purple-600/15"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            New Ticket
          </button>
          <button
            onClick={() => {
              setSelectedTicket(null);
              setActiveTab("history");
            }}
            className={`flex-1 sm:flex-initial text-center px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-all ${
              activeTab === "history"
                ? "bg-purple-600 text-white shadow-md shadow-purple-600/15"
                : "text-slate-400 hover:text-slate-200"
            }`}
          >
            My Tickets
          </button>
        </div>
      </div>

      {/* VIEW 1: SELECTED CONVERSATION TICKET */}
      {selectedTicket ? (
        <div className="space-y-4 animate-[fadeIn_0.15s_ease-out]">
          {/* Back button and ticket status header */}
          <div className="flex justify-between items-center bg-slate-950 border border-white/5 p-3.5 rounded-2xl">
            <button
              onClick={() => setSelectedTicket(null)}
              className="flex items-center gap-1 text-slate-400 hover:text-white font-semibold text-xs cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" /> Back to List
            </button>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-mono text-slate-500">#{selectedTicket.id}</span>
              {getStatusBadge(selectedTicket.status)}
            </div>
          </div>

          {/* Ticket Information summary card */}
          <div className="bg-slate-900/40 border border-white/5 p-4 rounded-2xl space-y-2">
            <div className="flex justify-between">
              <span className="text-slate-500 text-[10px] uppercase font-mono tracking-wide">Subject</span>
              <span className="text-slate-400 text-[10px] font-mono uppercase tracking-wider bg-slate-950 px-2 py-0.5 rounded border border-white/5">
                {selectedTicket.category.toUpperCase()}
              </span>
            </div>
            <h4 className="font-bold text-sm text-white">{selectedTicket.subject}</h4>
          </div>

          {/* Chat Message Bubble thread */}
          <div className="bg-slate-950/40 border border-white/5 rounded-2xl p-4.5 min-h-[220px] max-h-[350px] overflow-y-auto space-y-4">
            {loadingReplies ? (
              <div className="flex flex-col items-center justify-center h-full py-10 text-xs text-slate-500 gap-2">
                <Loader2 className="w-6 h-6 text-purple-400 animate-spin" />
                <span>Synchronizing secure communications...</span>
              </div>
            ) : repliesList.length === 0 ? (
              <div className="text-center py-10 text-slate-600 text-xs font-semibold">
                No replies loaded.
              </div>
            ) : (
              repliesList.map((r) => {
                const isAdmin = r.isAdmin;
                return (
                  <div
                    key={r.id}
                    className={`flex flex-col space-y-1 ${isAdmin ? "items-start" : "items-end"}`}
                  >
                    {/* Sender Identity */}
                    <span className="text-[9px] font-mono text-slate-500 flex items-center gap-1 px-1">
                      {isAdmin ? <Shield className="w-3 h-3 text-purple-400" /> : <User className="w-3 h-3 text-emerald-400" />}
                      {r.senderName} • {new Date(r.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>

                    {/* Chat Bubble card */}
                    <div className={`p-3.5 rounded-2xl text-[11.5px] leading-relaxed max-w-[85%] border ${
                      isAdmin 
                        ? "bg-purple-950/15 border-purple-500/15 text-slate-200 rounded-tl-none" 
                        : "bg-slate-900 border-white/5 text-slate-200 rounded-tr-none"
                    }`}>
                      {r.message}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Reply Form Footer */}
          {selectedTicket.status !== "closed" ? (
            <form onSubmit={handleSendReplySubmit} className="flex gap-2">
              <input
                type="text"
                required
                placeholder="Type your reply message here..."
                value={newReplyMessage}
                onChange={(e) => setNewReplyMessage(e.target.value)}
                className="flex-1 bg-slate-950 border border-white/10 rounded-xl py-3 px-4 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-purple-500/50"
              />
              <button
                type="submit"
                disabled={sendingReply || !newReplyMessage.trim()}
                className="bg-purple-600 hover:bg-purple-700 disabled:bg-slate-900 disabled:text-slate-600 p-3 rounded-xl text-white transition-all cursor-pointer shadow-md flex-shrink-0"
              >
                {sendingReply ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              </button>
            </form>
          ) : (
            <div className="bg-red-950/10 border border-red-500/10 p-3 rounded-xl text-center text-[10.5px] text-red-400 font-medium">
              This ticket thread has been closed by administration. If you have new inquiries, please create a new ticket.
            </div>
          )}
        </div>
      ) : activeTab === "history" ? (
        /* VIEW 2: HISTORY LIST OF USER TICKETS */
        <div className="space-y-3.5 animate-[fadeIn_0.15s_ease-out]">
          {loadingTickets ? (
            <div className="py-16 text-center flex flex-col items-center justify-center gap-3 text-xs text-slate-500">
              <RefreshCw className="w-6 h-6 text-purple-400 animate-spin" />
              <span>Querying helpdesk ticket index...</span>
            </div>
          ) : ticketsList.length === 0 ? (
            <div className="py-14 text-center border border-dashed border-white/5 rounded-2xl bg-slate-900/10 space-y-2">
              <History className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-slate-400 text-xs font-semibold">No tickets logged yet.</p>
              <p className="text-slate-600 text-[10px]">Your inquiries will be tracked permanently in this log</p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {ticketsList.map((t) => (
                <div
                  key={t.id}
                  onClick={() => {
                    setSelectedTicket(t);
                    loadTicketReplies(t.id);
                  }}
                  className="group bg-slate-900/30 border border-white/5 hover:border-purple-500/15 p-4 rounded-2xl flex justify-between items-center transition-all cursor-pointer hover:scale-[1.005]"
                >
                  <div className="space-y-1.5 min-w-0 pr-4">
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] font-mono text-slate-500">#{t.id}</span>
                      <span className="text-[9px] bg-slate-950 border border-white/5 px-1.5 py-0.5 rounded text-slate-400 uppercase font-mono font-bold tracking-wider">
                        {t.category}
                      </span>
                      {getStatusBadge(t.status)}
                    </div>
                    <h4 className="font-bold text-xs text-white truncate group-hover:text-purple-300 transition-all">{t.subject}</h4>
                    <span className="text-[9px] text-slate-500 block font-mono">
                      Last update: {new Date(t.updatedAt || t.createdAt).toLocaleDateString()} at {new Date(t.updatedAt || t.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <ChevronRight className="w-4 h-4 text-slate-600 shrink-0 group-hover:text-slate-400 transition-all" />
                </div>
              ))}
            </div>
          )}
        </div>
      ) : (
        /* VIEW 3: NEW TICKET CREATION FORM */
        <div className="space-y-4 animate-[fadeIn_0.15s_ease-out]">
          {ticketCreated ? (
            <div className="bg-emerald-950/20 border border-emerald-500/10 rounded-2xl p-6 text-center space-y-4">
              <div className="w-11 h-11 bg-emerald-500/15 text-emerald-400 rounded-full flex items-center justify-center mx-auto shadow-md">
                <CheckCircle className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h4 className="font-extrabold text-white text-sm">Support Ticket Registered!</h4>
                <p className="text-xs text-slate-400 max-w-md mx-auto leading-relaxed">
                  Your inquiry has been assigned tracking identifier <span className="font-mono font-bold text-purple-400 bg-slate-950 px-1.5 py-0.5 rounded">#TKT-{ticketCreated.id}</span> and queued for review.
                </p>
              </div>

              <div className="bg-slate-950/60 p-4 rounded-xl text-left border border-white/5 text-[11px] font-mono space-y-2 max-w-sm mx-auto">
                <div>
                  <span className="text-slate-500">SUBJECT:</span> <span className="text-white font-semibold">{ticketCreated.subject}</span>
                </div>
                <div>
                  <span className="text-slate-500">CATEGORY:</span> <span className="text-purple-400 font-bold uppercase">{ticketCreated.category}</span>
                </div>
                <div>
                  <span className="text-slate-500">QUEUE STATUS:</span> <span className="text-emerald-400 font-semibold uppercase">{ticketCreated.status}</span>
                </div>
              </div>

              <div className="flex gap-2 justify-center max-w-xs mx-auto">
                <button
                  onClick={() => setTicketCreated(null)}
                  className="flex-1 bg-slate-900 border border-white/5 hover:bg-slate-850 hover:text-white text-slate-300 font-bold text-xs py-2.5 px-4 rounded-xl transition duration-150 cursor-pointer"
                >
                  Create Another
                </button>
                <button
                  onClick={() => {
                    setTicketCreated(null);
                    setActiveTab("history");
                    loadUserTickets();
                  }}
                  className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs py-2.5 px-4 rounded-xl transition duration-150 cursor-pointer shadow-md shadow-purple-600/10"
                >
                  View My Tickets
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmitTicket} className="space-y-4 text-xs">
              {/* User Identity Display */}
              <div className="bg-slate-950 border border-white/5 p-3 rounded-xl flex items-center justify-between text-[11px] font-mono text-slate-400">
                <div>
                  <span className="text-slate-500">SENDER:</span> <strong className="text-slate-200">{user?.name || "Member Account"}</strong>
                </div>
                <div>
                  <span className="text-slate-500">EMAIL:</span> <strong className="text-slate-200">{user?.email || "Linked"}</strong>
                </div>
              </div>

              {/* Subject Selection */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">Inquiry Subject</label>
                  <select
                    value={form.subject}
                    onChange={(e) => {
                      let mappedCat = "other";
                      if (e.target.value.includes("Withdrawal")) mappedCat = "withdrawal";
                      if (e.target.value.includes("Offer")) mappedCat = "offers";
                      if (e.target.value.includes("Account") || e.target.value.includes("Referral")) mappedCat = "account";
                      
                      setForm({ ...form, subject: e.target.value, category: mappedCat });
                    }}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white"
                  >
                    <option value="Withdrawal Delay Inquiry">Withdrawal Delay / Pendency</option>
                    <option value="Offer Credit Dispute">Offer Wall Credit Dispute</option>
                    <option value="Survey Tech Error">Survey Disqualification or Error</option>
                    <option value="Ad Video Playing Bug">Video Reward Glitch</option>
                    <option value="Referral Code Issue">Referral Credit Issue</option>
                    <option value="Other Support Query">Other Support Request</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">Priority Level</label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white"
                  >
                    <option value="low">Low (Standard Review)</option>
                    <option value="normal">Normal Priority</option>
                    <option value="high">Urgent Priority (Critical Bug)</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white"
                  >
                    <option value="withdrawal">Withdrawal / Payout</option>
                    <option value="offers">Offers / Surveys</option>
                    <option value="account">Account / Referrals</option>
                    <option value="other">General / Others</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 mb-1 font-semibold">Telegram Handle / Contact (Optional)</label>
                  <input
                    type="text"
                    placeholder="@username or mobile info"
                    value={form.telegram}
                    onChange={(e) => setForm({ ...form, telegram: e.target.value })}
                    className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-400 mb-1 font-semibold">Detailed Description (Minimum 10 chars)</label>
                <textarea
                  required
                  rows={4}
                  placeholder="Explain your issue comprehensively. Include transaction references, dates, or wall provider names so our dispatch team can credit you quickly."
                  value={form.message}
                  onChange={(e) => setForm({ ...form, message: e.target.value })}
                  className="w-full bg-slate-950 border border-white/10 rounded-xl p-2.5 text-white font-sans leading-relaxed text-xs focus:ring-1 focus:ring-purple-500 focus:outline-none focus:border-transparent"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="submit"
                  disabled={sending}
                  className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-bold py-3 rounded-xl transition duration-150 flex items-center justify-center gap-1.5 shadow-lg shadow-purple-500/5 cursor-pointer"
                >
                  {sending ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" /> Logging Ticket...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" /> Submit Help Ticket
                    </>
                  )}
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Support Info Grid Footer */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 border-t border-white/5 pt-5 text-[11px] font-mono text-slate-500">
        <div className="flex items-center gap-2.5">
          <Mail className="w-4 h-4 text-purple-400 shrink-0 animate-pulse" />
          <span>Support Email: <strong className="text-slate-400">help@rewardhub.com</strong></span>
        </div>
        <div className="flex items-center gap-2.5">
          <Phone className="w-4 h-4 text-emerald-400 shrink-0 animate-pulse" />
          <span>Average Response SLA: <strong className="text-slate-400">&lt; 12 Business Hours</strong></span>
        </div>
      </div>
    </div>
  );
}
