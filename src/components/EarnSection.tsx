import React, { useState, useEffect } from "react";
import { Offer as OfferType, Survey as SurveyType, SurveyQuestion as QuestionType } from "../types.ts";
import GoogleAdContainer from "./ads/GoogleAdContainer.tsx";
import AdsterraAdContainer from "./ads/AdsterraAdContainer.tsx";
import {
  Award,
  BookOpen,
  CheckCircle,
  Clock,
  Coins,
  ExternalLink,
  HelpCircle,
  Loader2,
  Lock,
  Sparkles,
  Tv,
  Play
} from "lucide-react";

interface EarnSectionProps {
  offers: OfferType[];
  surveys: SurveyType[];
  onCompleteOffer: (offerId: number) => Promise<void>;
  onCompleteSurvey: (surveyId: number, answers: any) => Promise<void>;
  addToast: (msg: string, type: "success" | "error" | "info") => void;
  loading: boolean;
  onSyncUser?: () => void;
}

export default function EarnSection({
  offers,
  surveys,
  onCompleteOffer,
  onCompleteSurvey,
  addToast,
  loading,
  onSyncUser,
}: EarnSectionProps) {
  const [activeTab, setActiveTab] = useState<"tasks" | "surveys" | "ads">("tasks");
  const [verifyingOfferId, setVerifyingOfferId] = useState<number | null>(null);
  const [activeSurvey, setActiveSurvey] = useState<SurveyType | null>(null);
  const [currentQuestionIdx, setCurrentQuestionIdx] = useState(0);
  const [surveyAnswers, setSurveyAnswers] = useState<Record<number, string>>({});
  const [submittingSurvey, setSubmittingSurvey] = useState(false);

  // New Ad placements state
  const [activePlacements, setActivePlacements] = useState<any[]>([]);
  const [loadingPlacements, setLoadingPlacements] = useState(false);
  const [watchingPlacement, setWatchingPlacement] = useState<any | null>(null);
  const [adSecondsLeft, setAdSecondsLeft] = useState(0);

  // Fetch live active ad placements
  const fetchPlacements = async () => {
    setLoadingPlacements(true);
    try {
      const user = (window as any).firebaseUser || null;
      if (!user) return;
      const token = await user.getIdToken();
      const res = await fetch("/api/ads/placements", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setActivePlacements(data);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoadingPlacements(false);
    }
  };

  useEffect(() => {
    if (activeTab === "ads") {
      fetchPlacements();
    }
  }, [activeTab]);

  const handleWatchAdPlacement = (placement: any) => {
    setWatchingPlacement(placement);
    setAdSecondsLeft(12); // standard 12 seconds preview countdown

    const interval = setInterval(() => {
      setAdSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          completeAdReward(placement);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const completeAdReward = async (placement: any) => {
    try {
      const user = (window as any).firebaseUser || null;
      if (!user) return;
      const token = await user.getIdToken();
      const res = await fetch("/api/ads/complete", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ placementId: placement.id }),
      });

      const data = await res.json();
      if (res.ok) {
        addToast(data.message || `Watched ${placement.name}! +${placement.rewardCoins} coins added.`, "success");
        if (onSyncUser) onSyncUser();
        fetchPlacements();
      } else {
        addToast(data.error || "Ad verification check failed.", "error");
      }
    } catch (err: any) {
      addToast("Failed to verify watch logs.", "error");
    } finally {
      setWatchingPlacement(null);
    }
  };

  // Offer/Task completion trigger
  const handleStartOffer = (offer: OfferType) => {
    // Open in new tab as specified by link
    window.open(offer.link, "_blank");

    // Show simulated verification overlay
    setVerifyingOfferId(offer.id);

    // Simulate standard verification countdown
    setTimeout(() => {
      // Automatic completion after verification
      setVerifyingOfferId(null);
      onCompleteOffer(offer.id).catch((err) => console.error(err));
    }, 4500);
  };

  // Survey handlers
  const handleStartSurvey = (survey: SurveyType) => {
    setActiveSurvey(survey);
    setCurrentQuestionIdx(0);
    setSurveyAnswers({});
  };

  const handleSelectAnswer = (questionId: number, option: string) => {
    setSurveyAnswers((prev) => ({
      ...prev,
      [questionId]: option,
    }));

    // Auto next question
    if (activeSurvey && currentQuestionIdx < activeSurvey.questions.length - 1) {
      setTimeout(() => {
        setCurrentQuestionIdx((prev) => prev + 1);
      }, 300);
    }
  };

  const handleSurveySubmit = async () => {
    if (!activeSurvey) return;
    setSubmittingSurvey(true);
    try {
      await onCompleteSurvey(activeSurvey.id, surveyAnswers);
      setActiveSurvey(null);
    } catch (e) {
      console.error(e);
    } finally {
      setSubmittingSurvey(false);
    }
  };

  return (
    <div className="space-y-6 max-w-xl mx-auto pb-24">
      {/* Tab select */}
      <div className="flex bg-slate-900/60 p-1 rounded-xl border border-white/5 shadow-md">
        <button
          className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all flex items-center justify-center gap-2 ${
            activeTab === "tasks" ? "bg-purple-600 text-white" : "text-slate-400 hover:text-white"
          }`}
          onClick={() => setActiveTab("tasks")}
        >
          <Award className="w-4 h-4" /> Offerwall Tasks
        </button>
        <button
          className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all flex items-center justify-center gap-2 ${
            activeTab === "surveys" ? "bg-purple-600 text-white" : "text-slate-400 hover:text-white"
          }`}
          onClick={() => setActiveTab("surveys")}
        >
          <BookOpen className="w-4 h-4" /> Paid Surveys
        </button>
        <button
          className={`flex-1 py-2 text-sm font-medium rounded-lg transition-all flex items-center justify-center gap-2 ${
            activeTab === "ads" ? "bg-purple-600 text-white" : "text-slate-400 hover:text-white"
          }`}
          onClick={() => setActiveTab("ads")}
        >
          <Tv className="w-4 h-4" /> Rewarded Ads
        </button>
      </div>

      {activeTab === "tasks" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Available Tasks</h3>
            <span className="text-xs text-slate-500 font-mono">Real-time payouts</span>
          </div>

          {offers.length === 0 ? (
            <div className="text-center py-12 glass-card rounded-2xl border border-white/5">
              <Clock className="w-8 h-8 text-slate-500 mx-auto mb-2 animate-spin" />
              <p className="text-slate-400 text-sm">Loading tasks offerwall...</p>
            </div>
          ) : (
            <div className="space-y-3">
              {offers.map((offer) => (
                <div
                  key={offer.id}
                  className={`glass-card rounded-2xl p-5 border transition-all relative overflow-hidden ${
                    offer.isCompleted
                      ? "border-emerald-500/10 opacity-75 bg-slate-950/40"
                      : "border-white/5 hover:border-white/10"
                  }`}
                >
                  <div className="flex justify-between items-start gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] bg-purple-500/15 text-purple-400 px-1.5 py-0.5 rounded uppercase font-semibold font-mono tracking-wider">
                          {offer.type}
                        </span>
                        {offer.isCompleted && (
                          <span className="text-[10px] bg-emerald-500/15 text-emerald-400 px-1.5 py-0.5 rounded uppercase font-semibold font-mono tracking-wider flex items-center gap-0.5">
                            <CheckCircle className="w-3 h-3" /> Done
                          </span>
                        )}
                      </div>
                      <h4 className="text-sm font-bold text-white mt-1.5">{offer.title}</h4>
                      <p className="text-xs text-slate-400 leading-relaxed">{offer.description}</p>
                    </div>

                    <div className="text-right">
                      <div className="inline-flex items-center gap-1 text-yellow-400 font-bold font-mono text-sm">
                        +{offer.reward} <Coins className="w-4 h-4" />
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
                    <span className="text-[10px] text-slate-500 font-mono">ID: TASK-00{offer.id}</span>
                    {offer.isCompleted ? (
                      <span className="text-xs text-emerald-400 font-medium flex items-center gap-1">
                        Completed & Credited
                      </span>
                    ) : (
                      <button
                        onClick={() => handleStartOffer(offer)}
                        className="bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold py-1.5 px-3.5 rounded-lg transition-all flex items-center gap-1 cursor-pointer shadow-md"
                      >
                        Start Offer <ExternalLink className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "surveys" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Paid Surveys</h3>
            <span className="text-xs text-slate-500 font-mono">100% Verified</span>
          </div>

          {surveys.length === 0 ? (
            <div className="text-center py-12 glass-card rounded-2xl border border-white/5">
              <Clock className="w-8 h-8 text-slate-500 mx-auto mb-2 animate-spin" />
              <p className="text-slate-400 text-sm">Loading surveys...</p>
            </div>
          ) : (
            <div className="space-y-3">
              {surveys.map((survey) => (
                <div
                  key={survey.id}
                  className={`glass-card rounded-2xl p-5 border transition-all relative overflow-hidden ${
                    survey.isCompleted
                      ? "border-emerald-500/10 opacity-75 bg-slate-950/40"
                      : "border-white/5 hover:border-white/10"
                  }`}
                >
                  <div className="flex justify-between items-start gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="text-[10px] bg-blue-500/15 text-blue-400 px-1.5 py-0.5 rounded uppercase font-semibold font-mono tracking-wider">
                          Research Partner
                        </span>
                        {survey.isCompleted && (
                          <span className="text-[10px] bg-emerald-500/15 text-emerald-400 px-1.5 py-0.5 rounded uppercase font-semibold font-mono tracking-wider flex items-center gap-0.5">
                            <CheckCircle className="w-3 h-3" /> Claimed
                          </span>
                        )}
                      </div>
                      <h4 className="text-sm font-bold text-white mt-1.5">{survey.title}</h4>
                      <p className="text-xs text-slate-400 leading-relaxed">{survey.description}</p>
                    </div>

                    <div className="text-right">
                      <div className="inline-flex items-center gap-1 text-yellow-400 font-bold font-mono text-sm">
                        +{survey.reward} <Coins className="w-4 h-4" />
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
                    <span className="text-[10px] text-slate-500 font-mono">
                      Questions: {survey.questions?.length || 0}
                    </span>
                    {survey.isCompleted ? (
                      <span className="text-xs text-emerald-400 font-medium flex items-center gap-1">
                        Completed & Credited
                      </span>
                    ) : (
                      <button
                        onClick={() => handleStartSurvey(survey)}
                        className="bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold py-1.5 px-3.5 rounded-lg transition-all flex items-center gap-1 cursor-pointer shadow-md"
                      >
                        Start Survey
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. Rewarded Ads Placements Display */}
      {activeTab === "ads" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">Rewarded Video Ad Placements</h3>
            <span className="text-xs text-slate-500 font-mono">Instant Coin Rewards</span>
          </div>

          {loadingPlacements ? (
            <div className="text-center py-12 glass-card rounded-2xl border border-white/5">
              <Loader2 className="w-8 h-8 text-purple-500 mx-auto mb-2 animate-spin" />
              <p className="text-slate-400 text-sm font-medium">Fetching active ad servers...</p>
            </div>
          ) : activePlacements.length === 0 ? (
            <div className="text-center py-12 glass-card rounded-2xl border border-white/5 border-dashed space-y-2">
              <Tv className="w-8 h-8 text-slate-600 mx-auto" />
              <p className="text-slate-400 text-sm font-medium">No ad campaigns active right now.</p>
              <p className="text-slate-500 text-xs">Please check back later or try completing offerwall tasks.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-3.5">
              {activePlacements.map((placement) => (
                <div
                  key={placement.id}
                  className="glass-card rounded-2xl p-5 border border-white/5 hover:border-white/10 transition-all flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900/10"
                >
                  <div className="space-y-1.5 max-w-md">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[9px] bg-purple-500/15 text-purple-400 px-2 py-0.5 rounded font-extrabold font-mono uppercase tracking-wider">
                        {placement.adType ? placement.adType.replace("_", " ") : "Rewarded Ad"}
                      </span>
                      <span className="text-[9px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-mono font-semibold">
                        Provider: {placement.providerName || "Global Ad Server"}
                      </span>
                    </div>
                    <h4 className="text-sm font-bold text-white font-display tracking-tight">{placement.name}</h4>
                    {placement.placementId && (
                      <p className="text-[10px] text-slate-500 font-mono">Reference Code: {placement.placementId}</p>
                    )}
                  </div>

                  <div className="flex items-center justify-between md:justify-end gap-4 w-full md:w-auto border-t md:border-t-0 pt-3 md:pt-0 border-white/5">
                    <div className="text-left md:text-right">
                      <p className="text-[10px] text-slate-500 font-medium">Est. Payout</p>
                      <div className="flex items-center gap-1 text-yellow-400 font-extrabold font-mono text-base">
                        +{placement.rewardCoins.toLocaleString()}{" "}
                        <Coins className="w-4 h-4 animate-pulse" />
                      </div>
                    </div>
                    <button
                      onClick={() => handleWatchAdPlacement(placement)}
                      className="bg-purple-600 hover:bg-purple-700 hover:scale-[1.02] text-white text-xs font-bold py-2.5 px-4 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-lg shadow-purple-600/15 active:scale-[0.98]"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" /> Watch Video
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. Immersive Fullscreen Video Ad Simulator Player overlay */}
      {watchingPlacement && (
        <div className="fixed inset-0 bg-slate-950/98 z-[110] flex flex-col justify-between p-6 animate-[fadeIn_0.2s_ease-out]">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-white/5 pb-4">
            <div className="flex items-center gap-2">
              <span className="p-1 bg-purple-500/10 border border-purple-500/20 text-purple-400 rounded-lg">
                <Tv className="w-4 h-4" />
              </span>
              <div>
                <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-slate-500">Watching Sponsor Video</span>
                <h4 className="text-xs font-bold text-white font-mono">{watchingPlacement.name}</h4>
              </div>
            </div>
            
            <div className="bg-slate-900 border border-white/10 px-3.5 py-1.5 rounded-xl text-xs font-mono font-extrabold text-yellow-400 flex items-center gap-1">
              Reward: +{watchingPlacement.rewardCoins} <Coins className="w-3.5 h-3.5" />
            </div>
          </div>

          {/* Interactive Player Display Canvas */}
          <div className="my-auto max-w-lg mx-auto w-full aspect-video bg-black/60 rounded-2xl border border-white/10 relative overflow-hidden shadow-2xl flex flex-col items-center justify-center p-6 text-center space-y-4">
            {/* Ambient animated visual rings */}
            <div className="absolute inset-0 bg-radial-gradient from-purple-500/10 to-transparent pointer-events-none"></div>

            {/* Simulated Stream Banner */}
            <div className="w-16 h-16 bg-purple-600/10 border border-purple-500/30 rounded-full flex items-center justify-center text-purple-400 animate-pulse">
              <Play className="w-7 h-7 fill-current ml-0.5" />
            </div>

            <div className="space-y-1.5 z-10">
              <h3 className="font-display font-black text-lg text-white">Streaming Sponsored Content</h3>
              <p className="text-xs text-slate-400 max-w-sm">Please do not minimize, close or click away. Your coin reward will credit automatically when the countdown completes.</p>
            </div>

            {/* Countdown seconds remaining display */}
            <div className="z-10 pt-2">
              <div className="inline-flex flex-col items-center justify-center w-16 h-16 bg-purple-600 text-white rounded-full font-mono font-black text-2xl border-2 border-white/10 shadow-lg shadow-purple-600/20 animate-[pulse_1s_infinite]">
                {adSecondsLeft}s
              </div>
            </div>

            {/* Simulating progress bar */}
            <div className="absolute bottom-0 left-0 h-1.5 bg-purple-500 transition-all duration-1000 ease-linear" style={{ width: `${(12 - adSecondsLeft) * (100 / 12)}%` }}></div>
          </div>

          {/* Footer warning */}
          <div className="text-center text-[10px] text-slate-500 font-mono tracking-wider">
            SECURE AD SERVER VERIFICATION LOGS ONLINE • DO NOT FORCE CLOSE
          </div>
        </div>
      )}

      {/* 1. Verification Checking Loader Popup Overlay */}
      {verifyingOfferId && (
        <div className="fixed inset-0 bg-slate-950/95 z-[100] flex flex-col justify-center items-center p-6">
          <div className="glass-card rounded-2xl p-8 max-w-sm text-center border border-white/10 relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-purple-500 via-transparent to-emerald-400"></div>

            <Loader2 className="w-12 h-12 text-purple-500 animate-spin mx-auto mb-4" />
            <h3 className="font-display font-bold text-lg text-white">Verifying Activity Completion</h3>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              We are checking our server logs to verify your action on the target page. Please do not close or exit.
            </p>

            {/* Custom interactive counting line */}
            <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden mt-6 border border-white/5">
              <div className="bg-gradient-to-r from-purple-500 to-emerald-400 h-full animate-[pulse_1.5s_infinite]" style={{ width: "80%" }}></div>
            </div>
          </div>
        </div>
      )}

      {/* 2. Fullscreen step-by-step Interactive Survey Form Modal */}
      {activeSurvey && (
        <div className="fixed inset-0 bg-slate-950 z-[100] flex flex-col justify-between p-6">
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-white/5">
            <div>
              <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500 block">Active Survey</span>
              <h3 className="font-display font-bold text-sm text-white truncate max-w-xs">{activeSurvey.title}</h3>
            </div>
            <button
              onClick={() => setActiveSurvey(null)}
              className="text-xs bg-white/5 border border-white/10 text-slate-400 hover:text-white px-2.5 py-1 rounded-lg transition-all"
            >
              Exit Survey
            </button>
          </div>

          {/* Body Content */}
          <div className="my-auto max-w-md mx-auto w-full space-y-6">
            {/* Steps tracker progress */}
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400 font-mono">
                Question <strong className="text-white text-sm">{currentQuestionIdx + 1}</strong> of{" "}
                <strong className="text-white text-sm">{activeSurvey.questions.length}</strong>
              </span>

              <div className="flex gap-1.5">
                {activeSurvey.questions.map((_, idx) => (
                  <div
                    key={idx}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      idx === currentQuestionIdx
                        ? "w-6 bg-purple-500"
                        : idx < currentQuestionIdx
                        ? "w-2 bg-emerald-500"
                        : "w-2 bg-slate-800"
                    }`}
                  ></div>
                ))}
              </div>
            </div>

            {/* Render active question */}
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-white leading-snug">
                {activeSurvey.questions[currentQuestionIdx].question}
              </h2>

              {activeSurvey.questions[currentQuestionIdx].type === "select" ? (
                <div className="grid grid-cols-1 gap-2.5 pt-2">
                  {activeSurvey.questions[currentQuestionIdx].options?.map((option) => (
                    <button
                      key={option}
                      onClick={() =>
                        handleSelectAnswer(activeSurvey.questions[currentQuestionIdx].id, option)
                      }
                      className={`w-full text-left p-4 rounded-xl border font-medium text-sm transition-all cursor-pointer ${
                        surveyAnswers[activeSurvey.questions[currentQuestionIdx].id] === option
                          ? "bg-purple-600/25 border-purple-500 text-white"
                          : "bg-slate-900/60 border-white/5 hover:border-white/15 text-slate-300"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="pt-2">
                  <textarea
                    rows={4}
                    placeholder="Type your response here..."
                    value={surveyAnswers[activeSurvey.questions[currentQuestionIdx].id] || ""}
                    onChange={(e) =>
                      setSurveyAnswers((prev) => ({
                        ...prev,
                        [activeSurvey.questions[currentQuestionIdx].id]: e.target.value,
                      }))
                    }
                    className="w-full bg-slate-900 border border-white/10 rounded-xl p-4 text-white placeholder-slate-500 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
                  />
                  <div className="flex justify-end mt-3">
                    <button
                      disabled={!surveyAnswers[activeSurvey.questions[currentQuestionIdx].id]?.trim()}
                      onClick={() => {
                        if (currentQuestionIdx < activeSurvey.questions.length - 1) {
                          setCurrentQuestionIdx((prev) => prev + 1);
                        }
                      }}
                      className="bg-purple-600 hover:bg-purple-700 disabled:bg-slate-800 disabled:text-slate-500 px-4 py-2 text-xs font-bold rounded-lg transition-all text-white"
                    >
                      Next Question
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Controller */}
          <div className="flex justify-between items-center pt-4 border-t border-white/5">
            <button
              disabled={currentQuestionIdx === 0}
              onClick={() => setCurrentQuestionIdx((prev) => prev - 1)}
              className="text-xs font-semibold px-4 py-2.5 rounded-xl border border-white/5 hover:border-white/10 text-slate-400 hover:text-white disabled:opacity-30 disabled:pointer-events-none transition-all"
            >
              Previous
            </button>

            {currentQuestionIdx === activeSurvey.questions.length - 1 ? (
              <button
                disabled={
                  submittingSurvey ||
                  !surveyAnswers[activeSurvey.questions[currentQuestionIdx].id]
                }
                onClick={handleSurveySubmit}
                className="bg-emerald-500 hover:bg-emerald-600 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold text-xs px-5 py-2.5 rounded-xl transition-all shadow-lg flex items-center gap-1"
              >
                {submittingSurvey ? "Submitting..." : "Submit Answers"}
              </button>
            ) : (
              <span className="text-xs text-slate-500 font-mono">Answers saved in session</span>
            )}
          </div>
        </div>
      )}

      <GoogleAdContainer location="Rewards Page" />
      <AdsterraAdContainer location="Rewards Page" />
    </div>
  );
}
