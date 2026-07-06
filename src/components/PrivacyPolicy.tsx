import React from "react";
import { ShieldCheck, EyeOff, Lock, Server } from "lucide-react";

export default function PrivacyPolicy({ onClose }: { onClose?: () => void }) {
  return (
    <div className="space-y-6 max-w-2xl mx-auto p-1 text-slate-300 leading-relaxed text-xs">
      <div className="flex justify-between items-center border-b border-white/5 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-purple-500/10 border border-purple-500/20 rounded-xl flex items-center justify-center text-purple-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-extrabold text-white text-base">Privacy Policy</h3>
            <p className="text-[10px] text-slate-500 font-mono mt-0.5 uppercase tracking-wider">Effective Date: July 5, 2026</p>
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

      <p className="text-slate-400">
        RewardHub (&quot;we&quot;, &quot;us&quot;, or &quot;our&quot;) values your trust and is fully committed to safeguarding your personal privacy. This Privacy Policy documents how we collect, store, safeguard, process, and disclose your information when you interact with our mobile-friendly online loyalty application.
      </p>

      {/* Accordion/card items */}
      <div className="space-y-4">
        <div className="bg-slate-950 border border-white/5 p-4.5 rounded-xl space-y-2">
          <h4 className="font-bold text-white flex items-center gap-2 text-xs uppercase tracking-wider">
            <Lock className="w-4 h-4 text-purple-400" /> 1. Information We Collect
          </h4>
          <p className="text-slate-400">
            To prevent fraud, guarantee wallet balance integrity, and ensure smooth delivery of rewards, we capture:
          </p>
          <ul className="list-disc pl-5 space-y-1 text-slate-400">
            <li><strong className="text-slate-300">Account Credentials:</strong> Email addresses and profile names securely processed via Firebase Authentication.</li>
            <li><strong className="text-slate-300">Device Signature Parameters:</strong> Unique device fingerprints (such as browser agents, display configurations, operating system signatures, and local device-id hashings) to enforce our strict single-account limits.</li>
            <li><strong className="text-slate-300">Activity and Logs:</strong> Impression counts, ad interactions, clicks, completed surveys, and task verification records.</li>
            <li><strong className="text-slate-300">Financial Redemptions:</strong> Payment wallet details or bank account details provided voluntarily to process approved withdrawal cashouts.</li>
          </ul>
        </div>

        <div className="bg-slate-950 border border-white/5 p-4.5 rounded-xl space-y-2">
          <h4 className="font-bold text-white flex items-center gap-2 text-xs uppercase tracking-wider">
            <Server className="w-4 h-4 text-emerald-400" /> 2. How Your Information is Utilized
          </h4>
          <p className="text-slate-400">
            Your telemetry data is processed exclusively for the following operational needs:
          </p>
          <ul className="list-disc pl-5 space-y-1 text-slate-400">
            <li>Tracking completed offers, verifying ad payouts, and calculating your real-time coin ledger balance.</li>
            <li>Conducting automatic and manual audit checks on pending withdrawals to identify cheat vectors, bots, or VPN abuse.</li>
            <li>Processing physical transactions and transmitting cash payouts to your designated financial details.</li>
            <li>Improving layout responsiveness and diagnosing technical bugs in the applet engine.</li>
          </ul>
        </div>

        <div className="bg-slate-950 border border-white/5 p-4.5 rounded-xl space-y-2">
          <h4 className="font-bold text-white flex items-center gap-2 text-xs uppercase tracking-wider">
            <EyeOff className="w-4 h-4 text-amber-400" /> 3. Data Protection & Security Standard
          </h4>
          <p className="text-slate-400">
            All database communication is fully encrypted in transit using standard Transport Layer Security (TLS/HTTPS). Core user profiles, balance books, and security logs are persisted inside isolated SQL containers with strict role-based access. <strong>We will never sell or rent your personal information to third-party brokers under any circumstances.</strong>
          </p>
        </div>

        <div className="bg-slate-950 border border-white/5 p-4.5 rounded-xl space-y-2">
          <h4 className="font-bold text-white flex items-center gap-2 text-xs uppercase tracking-wider">
            <ShieldCheck className="w-4 h-4 text-indigo-400" /> 4. Compliance and Data Erasure Rights
          </h4>
          <p className="text-slate-400">
            You retain absolute authority over your account details. Under global regulations, you have the right to request a complete export of your ledger data or request immediate permanent deletion of your profile details. To execute a deletion, submit an account removal ticket in the Contact Helpdesk section or email <strong className="text-white">privacy@rewardhub.com</strong>.
          </p>
        </div>
      </div>

      <div className="text-[11px] text-slate-500 font-mono text-center pt-2">
        RewardHub compliance system is certified for secure browser interactions.
      </div>
    </div>
  );
}
