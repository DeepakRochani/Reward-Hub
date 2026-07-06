import React, { useState } from "react";
import { auth, googleAuthProvider } from "../lib/firebase.ts";
import {
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
} from "firebase/auth";
import { Mail, Lock, LogIn, UserPlus, Flame, ShieldAlert, Smartphone } from "lucide-react";

interface AuthViewProps {
  onAuthSuccess: () => void;
  addToast: (msg: string, type: "success" | "error" | "info") => void;
}

export default function AuthView({ onAuthSuccess, addToast }: AuthViewProps) {
  const [tab, setTab] = useState<"login" | "register" | "otp">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [otpCode, setOtpCode] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [referredBy, setReferredBy] = useState("");
  const [loading, setLoading] = useState(false);
  const [forgotPasswordMode, setForgotPasswordMode] = useState(false);

  const handleGoogleSignIn = async () => {
    setLoading(true);
    // Custom headers can be sent during first backend requests
    const deviceId = getOrGenerateDeviceId();
    try {
      // Set custom headers in session/local storage to be picked up by the auth interceptor
      if (referredBy.trim()) {
        localStorage.setItem("RH_REFERRED_BY", referredBy.trim().toUpperCase());
      }
      localStorage.setItem("RH_DEVICE_ID", deviceId);

      await signInWithPopup(auth, googleAuthProvider);
      addToast("Signed in successfully with Google!", "success");
      onAuthSuccess();
    } catch (err: any) {
      console.error(err);
      addToast(err.message || "Google Sign-In failed.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      addToast("Please fill in all fields.", "error");
      return;
    }

    setLoading(true);
    const deviceId = getOrGenerateDeviceId();
    try {
      if (referredBy.trim()) {
        localStorage.setItem("RH_REFERRED_BY", referredBy.trim().toUpperCase());
      }
      localStorage.setItem("RH_DEVICE_ID", deviceId);

      if (forgotPasswordMode) {
        await sendPasswordResetEmail(auth, email);
        addToast("Password reset email sent! Check your inbox.", "success");
        setForgotPasswordMode(false);
      } else if (tab === "login") {
        await signInWithEmailAndPassword(auth, email, password);
        addToast("Welcome back!", "success");
        onAuthSuccess();
      } else {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        addToast("Account registered successfully!", "success");
        onAuthSuccess();
      }
    } catch (err: any) {
      console.error(err);
      let errMsg = err.message;
      if (err.code === "auth/user-not-found") errMsg = "No account found with this email.";
      else if (err.code === "auth/wrong-password") errMsg = "Incorrect password.";
      else if (err.code === "auth/email-already-in-use") errMsg = "An account with this email already exists.";
      
      addToast(errMsg || "Authentication failed.", "error");
    } finally {
      setLoading(false);
    }
  };

  const handleOtpFlow = (e: React.FormEvent) => {
    e.preventDefault();
    if (!otpSent) {
      if (!phone || phone.length < 10) {
        addToast("Please enter a valid phone number.", "error");
        return;
      }
      setLoading(true);
      setTimeout(() => {
        setOtpSent(true);
        setLoading(false);
        addToast("Mock OTP Sent to " + phone + "! (Enter '123456' to confirm)", "info");
      }, 1000);
    } else {
      if (otpCode !== "123456") {
        addToast("Invalid OTP code. Enter '123456'.", "error");
        return;
      }
      setLoading(true);
      setTimeout(async () => {
        // Since we are mocking OTP in this environment to ensure smooth user flow,
        // we sign in using a Firebase sandbox user or specific credentials.
        // To keep it clean and compliant, we will use a dedicated sandbox account.
        const sandboxEmail = `phone_${phone.replace(/\D/g, "")}@rewardhub.com`;
        const sandboxPassword = `phone_pass_${phone.replace(/\D/g, "")}`;
        
        try {
          if (referredBy.trim()) {
            localStorage.setItem("RH_REFERRED_BY", referredBy.trim().toUpperCase());
          }
          localStorage.setItem("RH_DEVICE_ID", getOrGenerateDeviceId());

          try {
            await signInWithEmailAndPassword(auth, sandboxEmail, sandboxPassword);
          } catch (e) {
            // If doesn't exist, register
            await createUserWithEmailAndPassword(auth, sandboxEmail, sandboxPassword);
          }
          addToast("Phone verified successfully!", "success");
          onAuthSuccess();
        } catch (err: any) {
          addToast("Mock phone auth error: " + err.message, "error");
        } finally {
          setLoading(false);
        }
      }, 1000);
    }
  };

  const getOrGenerateDeviceId = () => {
    let id = localStorage.getItem("RH_DEVICE_UUID");
    if (!id) {
      id = "device_" + Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
      localStorage.setItem("RH_DEVICE_UUID", id);
    }
    return id;
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col justify-center items-center p-4 relative overflow-hidden">
      {/* Decorative gradient backgrounds */}
      <div className="absolute top-[-20%] left-[-20%] w-[60%] h-[60%] bg-purple-900/20 rounded-full blur-[120px]"></div>
      <div className="absolute bottom-[-20%] right-[-20%] w-[60%] h-[60%] bg-emerald-900/20 rounded-full blur-[120px]"></div>

      <div className="w-full max-w-md z-10">
        {/* App Title */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 mb-2">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-purple-600 to-emerald-400 flex items-center justify-center shadow-lg">
              <Flame className="w-6 h-6 text-slate-950 fill-current" />
            </div>
            <span className="font-display font-bold text-3xl tracking-tight bg-gradient-to-r from-white via-purple-200 to-emerald-400 bg-clip-text text-transparent">
              RewardHub
            </span>
          </div>
          <p className="text-slate-400 text-sm">Earn virtual coins and redeem rewards daily</p>
        </div>

        {/* Auth Glass Card */}
        <div className="glass-card rounded-2xl p-6 md:p-8 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-purple-500 via-transparent to-emerald-400"></div>

          {/* Tab Selector */}
          {!forgotPasswordMode && (
            <div className="flex bg-slate-900/60 p-1 rounded-xl mb-6 border border-white/5">
              <button
                id="tab-login-btn"
                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                  tab === "login"
                    ? "bg-purple-600 text-white shadow"
                    : "text-slate-400 hover:text-white"
                }`}
                onClick={() => setTab("login")}
              >
                Login
              </button>
              <button
                id="tab-register-btn"
                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                  tab === "register"
                    ? "bg-purple-600 text-white shadow"
                    : "text-slate-400 hover:text-white"
                }`}
                onClick={() => setTab("register")}
              >
                Register
              </button>
              <button
                id="tab-otp-btn"
                className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all ${
                  tab === "otp"
                    ? "bg-purple-600 text-white shadow"
                    : "text-slate-400 hover:text-white"
                }`}
                onClick={() => setTab("otp")}
              >
                OTP Login
              </button>
            </div>
          )}

          {forgotPasswordMode ? (
            <form onSubmit={handleEmailAuth} className="space-y-4">
              <h3 className="font-display font-semibold text-lg text-white mb-2">Reset Password</h3>
              <p className="text-xs text-slate-400 mb-4">
                Enter your email address and we'll send you a link to reset your password.
              </p>
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="w-5 h-5 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-900/60 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 disabled:opacity-50 text-white font-medium rounded-xl py-2.5 transition-all shadow-lg shadow-purple-600/20 text-sm mt-4"
              >
                {loading ? "Sending link..." : "Send Reset Link"}
              </button>
              <button
                type="button"
                onClick={() => setForgotPasswordMode(false)}
                className="w-full text-slate-400 hover:text-white text-xs font-medium text-center mt-2 transition-all"
              >
                Back to Login
              </button>
            </form>
          ) : tab === "otp" ? (
            <form onSubmit={handleOtpFlow} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Mobile Number</label>
                <div className="relative">
                  <Smartphone className="w-5 h-5 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="tel"
                    required
                    disabled={otpSent}
                    placeholder="Enter 10-digit mobile number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full bg-slate-900/60 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all text-sm"
                  />
                </div>
              </div>

              {otpSent && (
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">One-Time Password (OTP)</label>
                  <input
                    type="text"
                    required
                    placeholder="Enter 6-digit OTP (123456)"
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    className="w-full bg-slate-900/60 border border-white/10 rounded-xl py-2.5 px-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent text-center tracking-widest text-lg font-bold transition-all"
                  />
                </div>
              )}

              {tab === "otp" && !otpSent && (
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">Referral Code (Optional)</label>
                  <input
                    type="text"
                    placeholder="RH-XXXXXX"
                    value={referredBy}
                    onChange={(e) => setReferredBy(e.target.value)}
                    className="w-full bg-slate-900/60 border border-white/10 rounded-xl py-2.5 px-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all text-sm"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 disabled:opacity-50 text-white font-medium rounded-xl py-2.5 transition-all shadow-lg shadow-purple-600/20 text-sm mt-2"
              >
                {loading ? "Processing..." : otpSent ? "Verify OTP & Login" : "Send OTP"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleEmailAuth} className="space-y-4">
              {tab === "register" && (
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">Full Name</label>
                  <input
                    type="text"
                    placeholder="John Doe"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full bg-slate-900/60 border border-white/10 rounded-xl py-2.5 px-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all text-sm"
                  />
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-slate-400 mb-1.5">Email Address</label>
                <div className="relative">
                  <Mail className="w-5 h-5 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="email"
                    required
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-900/60 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all text-sm"
                  />
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-xs font-medium text-slate-400">Password</label>
                  {tab === "login" && (
                    <button
                      type="button"
                      onClick={() => setForgotPasswordMode(true)}
                      className="text-purple-400 hover:text-purple-300 text-xs transition-all"
                    >
                      Forgot password?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <Lock className="w-5 h-5 text-slate-500 absolute left-3 top-3" />
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-slate-900/60 border border-white/10 rounded-xl py-2.5 pl-10 pr-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all text-sm"
                  />
                </div>
              </div>

              {tab === "register" && (
                <div>
                  <label className="block text-xs font-medium text-slate-400 mb-1.5">Referral Code (Optional)</label>
                  <input
                    type="text"
                    placeholder="RH-XXXXXX"
                    value={referredBy}
                    onChange={(e) => setReferredBy(e.target.value)}
                    className="w-full bg-slate-900/60 border border-white/10 rounded-xl py-2.5 px-4 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all text-sm"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-purple-600 hover:bg-purple-700 disabled:bg-purple-800 disabled:opacity-50 text-white font-medium rounded-xl py-2.5 transition-all shadow-lg shadow-purple-600/20 text-sm mt-4 flex items-center justify-center gap-2"
              >
                {tab === "login" ? (
                  <>
                    <LogIn className="w-4 h-4" /> Sign In
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" /> Create Account
                  </>
                )}
              </button>
            </form>
          )}

          {/* Social login divider */}
          <div className="relative my-6">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-white/5"></div>
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-slate-950/80 px-2.5 text-slate-500">Or continue with</span>
            </div>
          </div>

          {/* Google Sign In Button */}
          <button
            onClick={handleGoogleSignIn}
            disabled={loading}
            className="w-full bg-slate-900/80 hover:bg-slate-900 hover:border-white/20 text-white font-medium border border-white/10 rounded-xl py-2.5 transition-all text-sm flex items-center justify-center gap-2 cursor-pointer shadow-md"
          >
            <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none">
              <path
                d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                fill="#4285F4"
              />
              <path
                d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                fill="#34A853"
              />
              <path
                d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.85z"
                fill="#FBBC05"
              />
              <path
                d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.85c.87-2.6 3.3-4.53 6.16-4.53z"
                fill="#EA4335"
              />
            </svg>
            Sign In with Google
          </button>
        </div>

        {/* Info panel */}
        <div className="mt-6 flex items-center justify-center gap-2 bg-purple-950/20 border border-purple-900/10 rounded-xl p-3 text-xs text-purple-300">
          <ShieldAlert className="w-4 h-4 flex-shrink-0 text-emerald-400" />
          <span>RewardHub secures all balances and transactions using PostgreSQL.</span>
        </div>
      </div>
    </div>
  );
}
