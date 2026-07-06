import React, { useState, useEffect } from "react";
import { User, Withdrawal } from "../types.ts";
import GoogleAdContainer from "./ads/GoogleAdContainer.tsx";
import AdsterraAdContainer from "./ads/AdsterraAdContainer.tsx";
import FAQ from "./FAQ.tsx";
import ContactUs from "./ContactUs.tsx";
import PrivacyPolicy from "./PrivacyPolicy.tsx";
import TermsAndConditions from "./TermsAndConditions.tsx";
import FeedbackPanel from "./FeedbackPanel.tsx";
import {
  User as UserIcon,
  LogOut,
  Share2,
  Copy,
  Users,
  Coins,
  History,
  AlertCircle,
  Clock,
  CheckCircle,
  XCircle,
  Smartphone,
  Check,
  HelpCircle,
  ShieldCheck,
  FileText,
  MessageSquare,
  ChevronRight,
  X,
} from "lucide-react";

interface ProfileSectionProps {
  user: User | null;
  withdrawals: Withdrawal[];
  onLogout: () => Promise<void>;
  addToast: (msg: string, type: "success" | "error" | "info") => void;
  loading: boolean;
  onFetchReferrals: () => Promise<any>;
}

export default function ProfileSection({
  user,
  withdrawals,
  onLogout,
  addToast,
  loading,
  onFetchReferrals,
}: ProfileSectionProps) {
  const [copied, setCopied] = useState(false);
  const [referralsCount, setReferralsCount] = useState(0);
  const [referralList, setReferralList] = useState([]);
  const [fetchingReferrals, setFetchingReferrals] = useState(false);
  
  // Modal tracking states
  const [activeModal, setActiveModal] = useState<"faq" | "contact" | "privacy" | "terms" | "feedback" | null>(null);

  useEffect(() => {
    if (user) {
      setFetchingReferrals(true);
      onFetchReferrals()
        .then((res) => {
          setReferralsCount(res.referrals?.length || 0);
          setReferralList(res.referrals || []);
        })
        .catch((e) => console.error(e))
        .finally(() => setFetchingReferrals(false));
    }
  }, [user, onFetchReferrals]);

  useEffect(() => {
    const handleOpenSupport = () => {
      setActiveModal("contact");
    };
    window.addEventListener("open-support-contact", handleOpenSupport);
    return () => window.removeEventListener("open-support-contact", handleOpenSupport);
  }, []);

  const handleCopyCode = () => {
    if (!user) return;
    navigator.clipboard.writeText(user.referralCode);
    setCopied(true);
    addToast("Referral code copied to clipboard!", "success");
    setTimeout(() => setCopied(false), 2000);
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold font-mono uppercase bg-emerald-500/15 text-emerald-400 px-2 py-0.5 rounded-full">
            <CheckCircle className="w-3 h-3" /> Approved
          </span>
        );
      case "rejected":
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold font-mono uppercase bg-red-500/15 text-red-400 px-2 py-0.5 rounded-full">
            <XCircle className="w-3 h-3" /> Rejected
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 text-[10px] font-bold font-mono uppercase bg-yellow-500/15 text-yellow-400 px-2 py-0.5 rounded-full">
            <Clock className="w-3 h-3 animate-pulse" /> Pending
          </span>
        );
    }
  };

  const getDeviceUuid = () => {
    return localStorage.getItem("RH_DEVICE_UUID") || "Unknown Device";
  };

  return (
    <div className="space-y-6 max-w-xl mx-auto pb-24">
      {/* 1. Profile Core Details */}
      <div className="glass-card rounded-2xl p-6 relative overflow-hidden shadow-xl flex items-center gap-4">
        <div className="w-14 h-14 rounded-full bg-purple-600/15 border-2 border-purple-500 flex items-center justify-center text-purple-400 font-bold font-mono text-xl shadow-md">
          {user?.name ? user.name.substring(0, 2).toUpperCase() : "ME"}
        </div>
        <div>
          <h3 className="font-display font-bold text-lg text-white">{user?.name || "Member"}</h3>
          <p className="text-slate-400 text-xs">{user?.email}</p>
          <span className="inline-block text-[10px] bg-slate-900 border border-white/5 text-slate-500 px-2 py-0.5 rounded mt-2 font-mono uppercase">
            Joined: {user ? new Date(user.createdAt).toLocaleDateString() : "..."}
          </span>
        </div>
      </div>

      {/* 2. Referral Sharing Panel */}
      <div className="glass-card rounded-2xl p-5 border border-purple-500/15 relative overflow-hidden shadow-md space-y-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-purple-500/10 rounded-xl flex items-center justify-center text-purple-400">
            <Share2 className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-display font-bold text-sm text-white">Referral Program</h4>
            <p className="text-xs text-slate-400 mt-0.5">Invite your friends and earn +100 coins each!</p>
          </div>
        </div>

        <div className="flex bg-slate-900/60 p-2 rounded-xl border border-white/5 justify-between items-center">
          <div className="pl-2">
            <span className="text-[10px] text-slate-500 uppercase block">Your Code</span>
            <span className="text-sm font-bold text-white tracking-widest font-mono">
              {user ? user.referralCode : "..."}
            </span>
          </div>

          <button
            onClick={handleCopyCode}
            className="bg-purple-600 hover:bg-purple-700 text-white p-2.5 rounded-lg transition-all cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>

        <div className="flex justify-between pt-2">
          <span className="text-xs text-slate-400 flex items-center gap-1 font-semibold">
            <Users className="w-4 h-4 text-purple-400" /> Invited Friends:
          </span>
          <span className="text-sm font-bold text-white font-mono">{referralsCount}</span>
        </div>
      </div>

      {/* 3. Help, Support & Legal Hub (Requested additions) */}
      <div className="glass-card rounded-2xl p-4 border border-white/5 space-y-3 shadow-md">
        <h4 className="text-xs uppercase font-bold tracking-wider text-slate-400 flex items-center gap-1.5">
          <HelpCircle className="w-4 h-4 text-purple-400" /> Information & Support Helpdesk
        </h4>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
          <button
            onClick={() => setActiveModal("faq")}
            className="flex items-center justify-between p-3 rounded-xl bg-slate-900/50 hover:bg-slate-900 border border-white/5 text-slate-300 hover:text-white transition cursor-pointer text-left"
          >
            <div className="flex items-center gap-2.5">
              <HelpCircle className="w-4 h-4 text-purple-400 shrink-0" />
              <span>FAQ Knowledgebase</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
          </button>

          <button
            onClick={() => setActiveModal("contact")}
            className="flex items-center justify-between p-3 rounded-xl bg-slate-900/50 hover:bg-slate-900 border border-white/5 text-slate-300 hover:text-white transition cursor-pointer text-left"
          >
            <div className="flex items-center gap-2.5">
              <MessageSquare className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Contact Support</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
          </button>

          <button
            onClick={() => setActiveModal("feedback")}
            className="flex items-center justify-between p-3 rounded-xl bg-slate-900/50 hover:bg-slate-900 border border-white/5 text-slate-300 hover:text-white transition cursor-pointer text-left"
          >
            <div className="flex items-center gap-2.5">
              <MessageSquare className="w-4 h-4 text-purple-400 shrink-0" />
              <span>Feedback & Feature Suggestions</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
          </button>

          <button
            onClick={() => setActiveModal("privacy")}
            className="flex items-center justify-between p-3 rounded-xl bg-slate-900/50 hover:bg-slate-900 border border-white/5 text-slate-300 hover:text-white transition cursor-pointer text-left"
          >
            <div className="flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-purple-400 shrink-0" />
              <span>Privacy Policy</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
          </button>

          <button
            onClick={() => setActiveModal("terms")}
            className="flex items-center justify-between p-3 rounded-xl bg-slate-900/50 hover:bg-slate-900 border border-white/5 text-slate-300 hover:text-white transition cursor-pointer text-left"
          >
            <div className="flex items-center gap-2.5">
              <FileText className="w-4 h-4 text-amber-400 shrink-0" />
              <span>Terms & Conditions</span>
            </div>
            <ChevronRight className="w-3.5 h-3.5 text-slate-600" />
          </button>
        </div>
      </div>

      {/* 4. Security device tracking indicators */}
      <div className="glass-card rounded-2xl p-4 border border-white/5 space-y-3 shadow-sm">
        <h4 className="text-xs uppercase font-bold tracking-wider text-slate-500 flex items-center gap-1.5">
          <Smartphone className="w-4 h-4" /> Security Device Signature
        </h4>
        <div className="grid grid-cols-2 gap-2 text-[11px] font-mono">
          <div>
            <span className="text-slate-500 block">DEVICE ID:</span>
            <span className="text-slate-300 truncate block max-w-[150px]">{getDeviceUuid()}</span>
          </div>
          <div>
            <span className="text-slate-500 block">FRAUD GUARD:</span>
            <span className="text-emerald-400 font-bold block">● SECURED</span>
          </div>
        </div>
      </div>

      {/* 5. Withdrawals List History */}
      <div className="space-y-3">
        <h3 className="font-display font-semibold text-sm uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
          <History className="w-4 h-4 text-purple-400" /> Withdrawal History
        </h3>

        {withdrawals.length === 0 ? (
          <div className="text-center py-10 glass-card rounded-2xl border border-white/5">
            <AlertCircle className="w-7 h-7 text-slate-500 mx-auto mb-1.5" />
            <p className="text-slate-400 text-xs">No withdrawals requested yet.</p>
          </div>
        ) : (
          <div className="space-y-2.5">
            {withdrawals.map((w) => (
              <div
                key={w.id}
                className="glass-card rounded-xl p-4 border border-white/5 space-y-3 shadow-sm"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-xs font-bold text-white uppercase tracking-wider">
                      {w.paymentMethod.toUpperCase()} Redemption
                    </h4>
                    <span className="text-[10px] text-slate-500 font-mono">
                      Ref: W-00{w.id} • {new Date(w.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  {getStatusBadge(w.status)}
                </div>

                <div className="flex justify-between items-center text-xs font-mono border-t border-white/5 pt-2.5">
                  <div>
                    <span className="text-slate-500 text-[10px] block">Coins Deducted</span>
                    <span className="text-yellow-400 font-semibold">-{w.amountCoins} coins</span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-500 text-[10px] block">Cash Amount</span>
                    <span className="text-emerald-400 font-bold">₹{w.amountCash.toFixed(2)}</span>
                  </div>
                </div>

                {w.adminNotes && (
                  <div className="bg-slate-900/40 border border-white/5 p-2 rounded text-[10px] text-slate-400 mt-2.5">
                    <strong>Admin response:</strong> {w.adminNotes}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 6. Logout Button */}
      <button
        onClick={onLogout}
        className="w-full bg-red-950/20 hover:bg-red-950/35 border border-red-900/10 hover:border-red-500/20 text-red-400 font-bold rounded-xl py-3 transition-all text-sm flex items-center justify-center gap-1.5 cursor-pointer shadow-md mt-6"
      >
        <LogOut className="w-4 h-4" /> Sign Out from RewardHub
      </button>

      <GoogleAdContainer location="Profile Page" />
      <AdsterraAdContainer location="Profile Page" />

      {/* Beautiful Glassmorphic Modal overlay */}
      {activeModal && (
        <div className="fixed inset-0 bg-slate-950/85 backdrop-blur-md z-50 flex items-center justify-center p-4 animate-[fadeIn_0.2s_ease-out]">
          <div className="bg-slate-900 border border-white/10 rounded-2xl w-full max-w-2xl max-h-[85vh] flex flex-col shadow-2xl relative">
            {/* Close button top right */}
            <button
              onClick={() => setActiveModal(null)}
              className="absolute top-4 right-4 p-1.5 hover:bg-slate-850 rounded-lg text-slate-400 hover:text-white transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="overflow-y-auto p-6 md:p-8">
              {activeModal === "faq" && <FAQ onClose={() => setActiveModal(null)} />}
              {activeModal === "contact" && (
                <ContactUs user={user} addToast={addToast} onClose={() => setActiveModal(null)} />
              )}
              {activeModal === "feedback" && (
                <FeedbackPanel user={user} addToast={addToast} onClose={() => setActiveModal(null)} />
              )}
              {activeModal === "privacy" && <PrivacyPolicy onClose={() => setActiveModal(null)} />}
              {activeModal === "terms" && <TermsAndConditions onClose={() => setActiveModal(null)} />}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
