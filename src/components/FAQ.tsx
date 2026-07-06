import React, { useState } from "react";
import { HelpCircle, ChevronDown, ChevronUp, Star, ShieldCheck, Award } from "lucide-react";

interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: "general" | "coins" | "withdrawals" | "security";
}

const FAQ_ITEMS: FAQItem[] = [
  {
    id: "g1",
    category: "general",
    question: "What is RewardHub and how does it work?",
    answer: "RewardHub is a premier online loyalty platform that connects users with promotional opportunities, surveys, task offers, and sponsored ad content. By engaging with these tasks, watching videos, or inviting friends, you accrue coins which can be redeemed for real cash value directly paid to your bank account or electronic wallet."
  },
  {
    id: "g2",
    category: "general",
    question: "Is RewardHub free to use?",
    answer: "Yes, RewardHub is 100% free. We will never ask you for membership fees, subscription fees, or security deposits. You earn entirely by participating in offers and viewing sponsored ad material."
  },
  {
    id: "c1",
    category: "coins",
    question: "How do I earn coins?",
    answer: "You can earn coins in several ways: (1) Claiming your Daily Check-in Bonus on the Home dashboard; (2) Watching short, standard, and premium sponsored video/banner placements; (3) Completing custom promotional tasks in the Earn section; (4) Participating in research surveys; (5) Referring friends using your unique referral code."
  },
  {
    id: "c2",
    category: "coins",
    question: "What is the cash value of my coins?",
    answer: "By default, coins are converted at a rate of 100 coins = ₹1.00. For example, 1,000 coins equals ₹10.00. The active exchange rate is shown on the Redemption screen."
  },
  {
    id: "w1",
    category: "withdrawals",
    question: "What is the minimum cashout threshold?",
    answer: "The minimum withdrawal limit is 1,000 coins (₹10.00). Once your wallet balance reaches or exceeds this amount, you can submit a redemption request under the 'Redeem' tab."
  },
  {
    id: "w2",
    category: "withdrawals",
    question: "How long do withdrawal requests take to process?",
    answer: "All withdrawal requests are queued securely for manual auditing by our compliance staff to verify transaction integrity and prevent fraudulent exploitation. This process typically takes between 24 to 72 business hours. You can monitor the live approval status in your Profile tab under 'Withdrawal History'."
  },
  {
    id: "s1",
    category: "security",
    question: "Why was my withdrawal request rejected?",
    answer: "Withdrawals are only rejected in cases of policy violation. Common triggers include: (1) Running multiple accounts on the same mobile phone or computer; (2) Using VPNs, proxy services, or automated bots to click ads; (3) Submitting invalid or deceptive survey response details; (4) Emulating device fingerprints."
  },
  {
    id: "s2",
    category: "security",
    question: "Can I use RewardHub on multiple devices?",
    answer: "You can log into your account from other devices, but you are strictly restricted to one account per physical device and network. Our security layer assigns a unique hardware-based device signature to prevent system abuse."
  }
];

export default function FAQ({ onClose }: { onClose?: () => void }) {
  const [activeCategory, setActiveCategory] = useState<"all" | "general" | "coins" | "withdrawals" | "security">("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  const filteredItems = FAQ_ITEMS.filter(
    (item) => activeCategory === "all" || item.category === activeCategory
  );

  return (
    <div className="space-y-6 max-w-2xl mx-auto p-1 text-slate-300">
      <div className="flex justify-between items-center border-b border-white/5 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-purple-500/10 border border-purple-500/20 rounded-xl flex items-center justify-center text-purple-400">
            <HelpCircle className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-extrabold text-white text-base">Frequently Asked Questions</h3>
            <p className="text-xs text-slate-400 mt-0.5">Everything you need to know about rewards, coins, and security.</p>
          </div>
        </div>
        {onClose && (
          <button
            onClick={onClose}
            className="p-1.5 hover:bg-slate-900 border border-white/5 hover:text-white rounded-lg transition duration-150 cursor-pointer text-slate-500"
          >
            Close
          </button>
        )}
      </div>

      {/* Categories slider */}
      <div className="flex gap-2 overflow-x-auto pb-1.5 scrollbar-thin">
        {[
          { key: "all", label: "All FAQ" },
          { key: "general", label: "General" },
          { key: "coins", label: "Earnings" },
          { key: "withdrawals", label: "Redemptions" },
          { key: "security", label: "Security & Safety" }
        ].map((cat) => (
          <button
            key={cat.key}
            onClick={() => {
              setActiveCategory(cat.key as any);
              setExpandedId(null);
            }}
            className={`py-1.5 px-3.5 rounded-lg border text-xs font-bold transition duration-150 shrink-0 cursor-pointer ${
              activeCategory === cat.key
                ? "bg-purple-500/10 border-purple-500/20 text-purple-400"
                : "bg-slate-950 border-white/5 text-slate-400 hover:text-white"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* Accordion List */}
      <div className="space-y-3">
        {filteredItems.map((item) => {
          const isExpanded = expandedId === item.id;
          return (
            <div
              key={item.id}
              className={`border rounded-xl transition duration-200 overflow-hidden ${
                isExpanded
                  ? "bg-slate-900/40 border-purple-500/30 shadow-md"
                  : "bg-slate-950 border-white/5 hover:border-white/10"
              }`}
            >
              <button
                onClick={() => toggleExpand(item.id)}
                className="w-full py-4 px-4 text-left flex justify-between items-center gap-3 cursor-pointer"
              >
                <span className="font-semibold text-white text-xs sm:text-sm leading-snug">{item.question}</span>
                {isExpanded ? (
                  <ChevronUp className="w-4 h-4 text-purple-400 shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-slate-500 shrink-0" />
                )}
              </button>
              {isExpanded && (
                <div className="px-4 pb-4.5 pt-0 text-xs text-slate-400 leading-relaxed border-t border-white/5 animate-[fadeIn_0.15s_ease-out]">
                  {item.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Support CTA box */}
      <div className="bg-gradient-to-r from-purple-950/20 to-indigo-950/20 border border-purple-500/10 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4 mt-6">
        <div className="flex items-center gap-3 text-center sm:text-left">
          <div className="w-10 h-10 bg-purple-500/10 rounded-xl flex items-center justify-center text-purple-400 border border-purple-500/20 shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-xs text-white">Still have questions or facing issues?</h4>
            <p className="text-[11px] text-slate-400 mt-0.5">Our support staff is online to handle disputes or inquiries manually.</p>
          </div>
        </div>
        <button
          onClick={() => {
            // Will hook up page transition or state trigger
            if (window.location) {
              const event = new CustomEvent("open-support-contact");
              window.dispatchEvent(event);
            }
          }}
          className="bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs py-2 px-4 rounded-xl shadow-lg transition duration-150 shrink-0 cursor-pointer"
        >
          Contact Customer Helpdesk
        </button>
      </div>
    </div>
  );
}
