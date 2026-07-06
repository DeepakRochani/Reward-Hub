import React from "react";
import { AlertTriangle, ShieldAlert, Coins, HelpCircle } from "lucide-react";

export default function TermsAndConditions({ onClose }: { onClose?: () => void }) {
  return (
    <div className="space-y-6 max-w-2xl mx-auto p-1 text-slate-300 leading-relaxed text-xs">
      <div className="flex justify-between items-center border-b border-white/5 pb-4">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 bg-purple-500/10 border border-purple-500/20 rounded-xl flex items-center justify-center text-purple-400">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-display font-extrabold text-white text-base">Terms &amp; Conditions</h3>
            <p className="text-[10px] text-slate-500 font-mono mt-0.5 uppercase tracking-wider">Last Modified: July 5, 2026</p>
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
        Please read these Terms &amp; Conditions (&quot;Terms&quot;) carefully before utilizing RewardHub. By registering an account, claiming daily coins, watching sponsored media, or requesting cash rewards, you explicitly declare that you accept and bind yourself to these terms.
      </p>

      <div className="space-y-4">
        <div className="bg-slate-950 border border-white/5 p-4.5 rounded-xl space-y-2">
          <h4 className="font-bold text-white flex items-center gap-2 text-xs uppercase tracking-wider">
            <ShieldAlert className="w-4.5 h-4.5 text-red-400" /> 1. Anti-Cheat and Fraud Deterrence Policy
          </h4>
          <p className="text-slate-400">
            To ensure the financial stability of our advertising sponsors and platform sponsors, you are strictly prohibited from implementing:
          </p>
          <ul className="list-disc pl-5 space-y-1 text-slate-400">
            <li>Virtual Private Networks (VPNs), proxies, or location-masking services to alter your geographical region.</li>
            <li>Automated software script files, bots, emulators, auto-clickers, or macro engines to generate impressions or fake survey responses.</li>
            <li>Registering more than one account per physical device, household, IP subnet, or bank payout route.</li>
            <li>Exploiting software vulnerabilities or tampering with the API balance books.</li>
          </ul>
          <div className="bg-red-950/25 border border-red-900/20 text-red-300 p-2.5 rounded-lg text-[11px] mt-2 flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>Violation of this section triggers immediate permanent account suspension, forfeiture of accrued coins, and blacklist log entry.</span>
          </div>
        </div>

        <div className="bg-slate-950 border border-white/5 p-4.5 rounded-xl space-y-2">
          <h4 className="font-bold text-white flex items-center gap-2 text-xs uppercase tracking-wider">
            <Coins className="w-4.5 h-4.5 text-yellow-400" /> 2. Coin Ledger Convertibility &amp; Redemption
          </h4>
          <p className="text-slate-400">
            All coin accumulations within your wallet are virtual rewards and do not constitute actual legal currency until successfully processed via a compliance-approved withdrawal request:
          </p>
          <ul className="list-disc pl-5 space-y-1 text-slate-400">
            <li>The official exchange rate is currently set at 100 coins = ₹1.00. This rate can be adjusted depending on ad network market yields.</li>
            <li>Withdrawal requests are locked to a minimum threshold of 1,000 coins (₹10.00).</li>
            <li>All cashout attempts undergo a rigorous, manual or automated compliance auditing process to confirm transaction integrity.</li>
            <li>Processing cycles take up to 3 business days. We are not liable for delayed redemptions caused by invalid financial details entered by the user.</li>
          </ul>
        </div>

        <div className="bg-slate-950 border border-white/5 p-4.5 rounded-xl space-y-2">
          <h4 className="font-bold text-white flex items-center gap-2 text-xs uppercase tracking-wider">
            <HelpCircle className="w-4.5 h-4.5 text-purple-400" /> 3. Advertisers &amp; Third-Party Services Disclaimer
          </h4>
          <p className="text-slate-400">
            RewardHub integrates banner scripts, custom video trackers, and offerwalls provided by third-party publisher networks (e.g. Adsterra, Google AdSense, custom agencies). We do not control or endorse, and are not liable for, any external content, landing links, pop-under targets, or terms governing external promotional campaigns. Clicking sponsored links is at your sole discretion.
          </p>
        </div>
      </div>

      <p className="text-slate-500 text-[11px] text-center">
        By continuing to use our platform, you acknowledge that you have read and understood these strict security terms.
      </p>
    </div>
  );
}
