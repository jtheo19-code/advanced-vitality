import React, { useState, useMemo, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, ArrowRight, CheckCircle2, AlertTriangle, TrendingDown, TrendingUp, Minus, Loader2, ClipboardList, ChevronLeft, Utensils, Bike, Check, X, Camera, Sparkles, Star, RefreshCw } from "lucide-react";
import { Link, useLocation } from "wouter";

const STEP_LABELS = ["Adherence", "Body Changes", "How You Feel", "Results"];

const ACTION_CONFIG: Record<string, { label: string; color: string; bg: string; icon: React.ReactNode }> = {
  hold:                  { label: "Hold — No Changes", color: "text-emerald-700", bg: "bg-emerald-50 border-emerald-200", icon: <CheckCircle2 className="w-6 h-6 text-emerald-500" /> },
  adjust_diet:           { label: "Adjust Diet", color: "text-amber-700", bg: "bg-amber-50 border-amber-200", icon: <TrendingDown className="w-6 h-6 text-amber-500" /> },
  adjust_cardio:         { label: "Adjust Cardio", color: "text-blue-700", bg: "bg-blue-50 border-blue-200", icon: <TrendingUp className="w-6 h-6 text-blue-500" /> },
  adjust_diet_or_cardio: { label: "Adjust Diet or Cardio", color: "text-orange-700", bg: "bg-orange-50 border-orange-200", icon: <Minus className="w-6 h-6 text-orange-500" /> },
  adherence_focus:       { label: "Focus on Adherence", color: "text-violet-700", bg: "bg-violet-50 border-violet-200", icon: <ClipboardList className="w-6 h-6 text-violet-500" /> },
  coach_review:          { label: "Coach Review Needed", color: "text-rose-700", bg: "bg-rose-50 border-rose-200", icon: <AlertTriangle className="w-6 h-6 text-rose-500" /> },
};

function SelectPill({ options, value, onChange }: { options: { label: string; value: string }[]; value: string; onChange: (v: string) => void }) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map(o => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-all ${
            value === o.value
              ? "bg-primary text-primary-foreground border-primary"
              : "bg-white text-muted-foreground border-border hover:border-primary/40"
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function AdherenceSlider({ label, value, onChange }: { label: string; value: number; onChange: (v: number) => void }) {
  const color = value >= 85 ? "text-emerald-600" : value >= 70 ? "text-amber-600" : "text-rose-600";
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-center">
        <span className="text-sm font-medium">{label}</span>
        <span className={`text-sm font-bold ${color}`}>{value}%</span>
      </div>
      <Slider value={[value]} onValueChange={([v]) => onChange(v)} min={0} max={100} step={5} className="w-full" />
    </div>
  );
}

export default function CheckIn() {
  const { state, setNutritionPlan, setCardioPlan } = useAppContext();
  const { profile, userId, weightEntries, nutritionPlan, cardioPlan, progressPhotos } = state;
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const [step, setStep] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [adjustChoice, setAdjustChoice] = useState<"nutrition" | "cardio" | null>(null);
  const [adjustStatus, setAdjustStatus] = useState<"idle" | "applying" | "done" | "rejected">("idle");

  const [photoAnalysis, setPhotoAnalysis] = useState<any>(null);
  const [photoAnalysisStatus, setPhotoAnalysisStatus] = useState<"idle" | "loading" | "done" | "error">("idle");

  useEffect(() => {
    if (adjustStatus === "done" && adjustChoice !== "cardio" && result?.action !== "adjust_cardio") {
      const timer = setTimeout(() => setLocation("/nutrition"), 1800);
      return () => clearTimeout(timer);
    }
  }, [adjustStatus, adjustChoice, result?.action]);

  // Determine if photos are far enough apart (>= 21 days) for a valid comparison
  const eligiblePhotoPair = useMemo(() => {
    if (!progressPhotos || progressPhotos.length < 2) return null;
    const sorted = [...progressPhotos].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    const newest = sorted[0];
    const cutoff = new Date(newest.date);
    cutoff.setDate(cutoff.getDate() - 21);
    const older = sorted.find(p => new Date(p.date) <= cutoff);
    if (!older) return null;
    const daysApart = Math.round(
      (new Date(newest.date).getTime() - new Date(older.date).getTime()) / (1000 * 60 * 60 * 24)
    );
    return { newest, older, daysApart };
  }, [progressPhotos]);

  const [form, setForm] = useState({
    mealAdherence: 80,
    cardioAdherence: 80,
    trainingAdherence: 80,
    stepsAdherence: 80,
    clothesFit: "same",
    lookLeaner: false,
    waistTrend: "same",
    hunger: "normal",
    energy: "normal",
    sleepQuality: "okay",
    stress: "normal",
    digestion: "good",
    bloating: false,
    waterRetention: false,
    trainingPerformance: "same",
    symptomsReported: false,
  });

  const set = (key: string, val: any) => setForm(f => ({ ...f, [key]: val }));

  const handleAnalyzePhotos = async () => {
    if (!userId || !profile) return;
    setPhotoAnalysisStatus("loading");
    try {
      const res = await fetch("/api/ai/compare-photos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ userId, goal: profile.goal }),
      });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setPhotoAnalysis(data);
      setPhotoAnalysisStatus("done");
    } catch {
      setPhotoAnalysisStatus("error");
      toast({ title: "Photo analysis failed — please try again", variant: "destructive" });
    }
  };

  const avgAdherence = Math.round(
    (form.mealAdherence + form.cardioAdherence + form.trainingAdherence + form.stepsAdherence) / 4
  );

  const handleSubmit = async () => {
    if (!userId || !profile) return;
    setIsSubmitting(true);
    try {
      const res = await fetch("/api/check-in", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ ...form, userId, goal: profile.goal }),
      });
      if (!res.ok) throw new Error("Failed");
      const data = await res.json();
      setResult(data);
      setAdjustChoice(null);
      setAdjustStatus("idle");
      setStep(3);
    } catch {
      toast({ title: "Check-in failed — please try again", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleApply = async (type: "nutrition" | "cardio") => {
    if (!userId || !profile || !result) return;
    setAdjustStatus("applying");
    try {
      const body: Record<string, any> = {
        adjustmentType: type,
        userId,
        goal: profile.goal,
        sex: profile.sex,
        age: profile.age,
        weightLbs: profile.weightLbs,
        activityLevel: profile.activityLevel,
      };
      if (type === "nutrition") {
        body.currentCalories = nutritionPlan?.calories ?? 2000;
        body.currentProtein  = nutritionPlan?.protein  ?? 150;
        body.currentCarbs    = nutritionPlan?.carbs    ?? 200;
        body.currentFat      = nutritionPlan?.fat      ?? 60;
        body.calorieDelta    = result.calorieDelta;
      } else {
        body.currentSessionsPerWeek = cardioPlan?.daysPerWeek ?? 3;
        body.cardioSessionsDelta    = result.cardioSessionsDelta;
        body.cardioType             = cardioPlan?.type ?? "mixed";
      }
      const res = await fetch("/api/check-in/apply-adjustment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify(body),
      });
      if (!res.ok) throw new Error("Failed");
      const updated = await res.json();
      if (type === "nutrition") {
        setNutritionPlan({ ...(nutritionPlan ?? {}), ...updated, calorieOverride: true });
      } else {
        setCardioPlan(updated);
      }
      setAdjustStatus("done");
    } catch {
      toast({ title: "Could not apply adjustment — please try again", variant: "destructive" });
      setAdjustStatus("idle");
    }
  };

  const hasEnoughWeightData = (weightEntries?.length ?? 0) >= 2;

  return (
    <AppLayout>
      <div className="px-6 py-4 flex items-center border-b border-border bg-background sticky top-0 z-10">
        <Link href="/more">
          <Button variant="ghost" size="icon" className="-ml-2 mr-2">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <h1 className="font-semibold">Weekly Check-In</h1>
      </div>

      <div className="px-6 py-6 space-y-6 animate-in fade-in duration-300">

        {/* Progress dots */}
        {step < 3 && (
          <div className="flex items-center justify-center gap-2">
            {STEP_LABELS.slice(0, 3).map((label, i) => (
              <div key={i} className="flex items-center gap-2">
                <div className={`h-2 rounded-full transition-all duration-300 ${i === step ? "w-8 bg-primary" : i < step ? "w-2 bg-primary/50" : "w-2 bg-border"}`} />
              </div>
            ))}
          </div>
        )}

        {!hasEnoughWeightData && step < 3 && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-sm text-amber-800">
            <strong>Tip:</strong> Log at least 2 weight entries for a more accurate trend analysis.
          </div>
        )}

        {/* Step 0 — Adherence */}
        {step === 0 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold">Adherence</h2>
              <p className="text-muted-foreground text-sm mt-1">How well did you stick to your plan this week?</p>
            </div>

            <Card>
              <CardContent className="p-5 space-y-6">
                <AdherenceSlider label="Meal Plan" value={form.mealAdherence} onChange={v => set("mealAdherence", v)} />
                <AdherenceSlider label="Cardio" value={form.cardioAdherence} onChange={v => set("cardioAdherence", v)} />
                <AdherenceSlider label="Training" value={form.trainingAdherence} onChange={v => set("trainingAdherence", v)} />
                <AdherenceSlider label="Step Goal" value={form.stepsAdherence} onChange={v => set("stepsAdherence", v)} />
              </CardContent>
            </Card>

            <div className={`rounded-xl p-4 text-center border ${avgAdherence >= 85 ? "bg-emerald-50 border-emerald-200" : avgAdherence >= 70 ? "bg-amber-50 border-amber-200" : "bg-rose-50 border-rose-200"}`}>
              <p className={`text-3xl font-bold ${avgAdherence >= 85 ? "text-emerald-700" : avgAdherence >= 70 ? "text-amber-700" : "text-rose-700"}`}>{avgAdherence}%</p>
              <p className={`text-sm font-medium ${avgAdherence >= 85 ? "text-emerald-600" : avgAdherence >= 70 ? "text-amber-600" : "text-rose-600"}`}>
                {avgAdherence >= 85 ? "Great consistency!" : avgAdherence >= 70 ? "Room to improve" : "Prioritize adherence first"}
              </p>
            </div>

            <Button className="w-full h-12" onClick={() => setStep(1)}>
              Next <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        )}

        {/* Step 1 — Body Changes */}
        {step === 1 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold">Body Changes</h2>
              <p className="text-muted-foreground text-sm mt-1">What's your body telling you beyond the scale?</p>
            </div>

            <Card>
              <CardContent className="p-5 space-y-5">
                <div className="space-y-2">
                  <p className="text-sm font-medium">How do your clothes fit?</p>
                  <SelectPill
                    value={form.clothesFit}
                    onChange={v => set("clothesFit", v)}
                    options={[{ label: "Looser", value: "looser" }, { label: "Same", value: "same" }, { label: "Tighter", value: "tighter" }]}
                  />
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Do you look leaner in the mirror?</p>
                  <SelectPill
                    value={form.lookLeaner ? "yes" : "no"}
                    onChange={v => set("lookLeaner", v === "yes")}
                    options={[{ label: "Yes", value: "yes" }, { label: "No", value: "no" }]}
                  />
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Waist measurement / belly trend?</p>
                  <SelectPill
                    value={form.waistTrend}
                    onChange={v => set("waistTrend", v)}
                    options={[{ label: "Smaller", value: "down" }, { label: "Same", value: "same" }, { label: "Bigger", value: "up" }]}
                  />
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Noticeable bloating?</p>
                  <SelectPill
                    value={form.bloating ? "yes" : "no"}
                    onChange={v => set("bloating", v === "yes")}
                    options={[{ label: "Yes", value: "yes" }, { label: "No", value: "no" }]}
                  />
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Water retention / puffy feeling?</p>
                  <SelectPill
                    value={form.waterRetention ? "yes" : "no"}
                    onChange={v => set("waterRetention", v === "yes")}
                    options={[{ label: "Yes", value: "yes" }, { label: "No", value: "no" }]}
                  />
                </div>
              </CardContent>
            </Card>

            <div className="flex gap-3">
              <Button variant="outline" className="flex-1 h-12" onClick={() => setStep(0)}>
                <ChevronLeft className="w-4 h-4 mr-1" /> Back
              </Button>
              <Button className="flex-1 h-12" onClick={() => setStep(2)}>
                Next <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        )}

        {/* Step 2 — Biofeedback */}
        {step === 2 && (
          <div className="space-y-6">
            <div>
              <h2 className="text-2xl font-bold">How You Feel</h2>
              <p className="text-muted-foreground text-sm mt-1">Biofeedback helps catch issues the scale can't see.</p>
            </div>

            <Card>
              <CardContent className="p-5 space-y-5">
                <div className="space-y-2">
                  <p className="text-sm font-medium">Hunger levels</p>
                  <SelectPill value={form.hunger} onChange={v => set("hunger", v)}
                    options={[{ label: "Low", value: "low" }, { label: "Normal", value: "normal" }, { label: "High", value: "high" }, { label: "Extreme", value: "extreme" }]} />
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Energy levels</p>
                  <SelectPill value={form.energy} onChange={v => set("energy", v)}
                    options={[{ label: "Very Low", value: "very_low" }, { label: "Low", value: "low" }, { label: "Normal", value: "normal" }, { label: "High", value: "high" }]} />
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Sleep quality</p>
                  <SelectPill value={form.sleepQuality} onChange={v => set("sleepQuality", v)}
                    options={[{ label: "Very Poor", value: "very_poor" }, { label: "Poor", value: "poor" }, { label: "Okay", value: "okay" }, { label: "Good", value: "good" }, { label: "Great", value: "great" }]} />
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Stress</p>
                  <SelectPill value={form.stress} onChange={v => set("stress", v)}
                    options={[{ label: "Low", value: "low" }, { label: "Normal", value: "normal" }, { label: "High", value: "high" }, { label: "Very High", value: "very_high" }]} />
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Digestion</p>
                  <SelectPill value={form.digestion} onChange={v => set("digestion", v)}
                    options={[{ label: "Good", value: "good" }, { label: "Okay", value: "okay" }, { label: "Poor", value: "poor" }, { label: "Severe Issues", value: "severe_bloating_or_constipation" }]} />
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Training performance vs last week</p>
                  <SelectPill value={form.trainingPerformance} onChange={v => set("trainingPerformance", v)}
                    options={[{ label: "Much Worse", value: "significantly_worse" }, { label: "Worse", value: "worse" }, { label: "Same", value: "same" }, { label: "Better", value: "better" }]} />
                </div>
                <div className="space-y-2">
                  <p className="text-sm font-medium">Any symptoms to report? (cramps, dizziness, pain, mood shifts)</p>
                  <SelectPill value={form.symptomsReported ? "yes" : "no"} onChange={v => set("symptomsReported", v === "yes")}
                    options={[{ label: "No", value: "no" }, { label: "Yes", value: "yes" }]} />
                </div>
              </CardContent>
            </Card>

            <div className="flex gap-3">
              <Button variant="outline" className="flex-1 h-12" onClick={() => setStep(1)}>
                <ChevronLeft className="w-4 h-4 mr-1" /> Back
              </Button>
              <Button className="flex-1 h-12" onClick={handleSubmit} disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
                {isSubmitting ? "Analyzing…" : "Get My Results"}
              </Button>
            </div>
          </div>
        )}

        {/* Step 3 — Results */}
        {step === 3 && result && (() => {
          const cfg = ACTION_CONFIG[result.action] ?? ACTION_CONFIG.coach_review;
          const isActionable = ["adjust_diet", "adjust_cardio", "adjust_diet_or_cardio"].includes(result.action);
          const canChoose = result.action === "adjust_diet_or_cardio";
          const currentCal = Number(nutritionPlan?.calories ?? 0);
          const newCal = currentCal + (result.calorieDelta ?? 0);
          const currentSessions = Number(cardioPlan?.daysPerWeek ?? 3);
          const newSessions = Math.min(6, Math.max(1, currentSessions + (result.cardioSessionsDelta ?? 0)));

          const resolvedChoice: "nutrition" | "cardio" | null = canChoose
            ? adjustChoice
            : result.action === "adjust_diet" ? "nutrition"
            : result.action === "adjust_cardio" ? "cardio"
            : null;

          return (
            <div className="space-y-6 pb-8">
              <div>
                <h2 className="text-2xl font-bold">This Week's Decision</h2>
                <p className="text-muted-foreground text-sm mt-1">Based on your adherence, biofeedback, and weight trend.</p>
              </div>

              {/* Action card */}
              <Card className={`border-2 ${cfg.bg}`}>
                <CardContent className="p-5 flex items-start gap-4">
                  <div className="mt-0.5 shrink-0">{cfg.icon}</div>
                  <div>
                    <p className={`text-lg font-bold ${cfg.color}`}>{cfg.label}</p>
                    <p className="text-sm text-muted-foreground mt-1">{result.reason}</p>
                  </div>
                </CardContent>
              </Card>

              {/* Recommendation */}
              <Card>
                <CardContent className="p-5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">Recommendation</p>
                  <p className="text-base font-medium text-foreground leading-relaxed">{result.recommendation}</p>
                </CardContent>
              </Card>

              {/* ── PHOTO ANALYSIS ── */}
              {eligiblePhotoPair && photoAnalysisStatus === "idle" && (
                <Card className="border-2 border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
                  <CardContent className="p-5 space-y-3">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                        <Camera className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="font-semibold text-sm">Progress Photo Analysis Available</p>
                        <p className="text-xs text-muted-foreground">
                          You have photos {eligiblePhotoPair.daysApart} days apart — ready for an AI visual comparison.
                        </p>
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground leading-relaxed">
                      The AI will compare your before &amp; after photos to detect visible composition changes — muscle definition, midsection, and overall physique trend.
                    </p>
                    <Button className="w-full h-10 gap-2" onClick={handleAnalyzePhotos}>
                      <Sparkles className="w-4 h-4" />
                      Analyze My Progress Photos
                    </Button>
                  </CardContent>
                </Card>
              )}

              {photoAnalysisStatus === "loading" && (
                <Card className="border-2 border-primary/20">
                  <CardContent className="p-6 flex flex-col items-center gap-3">
                    <Loader2 className="w-7 h-7 text-primary animate-spin" />
                    <p className="text-sm font-medium">Analyzing your progress photos…</p>
                    <p className="text-xs text-muted-foreground text-center">The AI is comparing your before &amp; after — this takes 10–20 seconds.</p>
                  </CardContent>
                </Card>
              )}

              {photoAnalysisStatus === "done" && photoAnalysis?.eligible && (() => {
                const ratingConfig: Record<string, { label: string; color: string; bg: string; stars: number }> = {
                  significant: { label: "Significant Progress", color: "text-emerald-700", bg: "bg-emerald-50 border-emerald-200", stars: 5 },
                  moderate:    { label: "Moderate Progress",   color: "text-emerald-600", bg: "bg-emerald-50 border-emerald-200", stars: 4 },
                  minimal:     { label: "Minimal Change",      color: "text-amber-700",   bg: "bg-amber-50 border-amber-200",   stars: 2 },
                  none:        { label: "No Visible Change",   color: "text-gray-600",    bg: "bg-gray-50 border-gray-200",     stars: 1 },
                  regression:  { label: "Regression Detected", color: "text-rose-700",    bg: "bg-rose-50 border-rose-200",     stars: 0 },
                };
                const rc = ratingConfig[photoAnalysis.rating] ?? ratingConfig.none;
                return (
                  <Card className={`border-2 ${rc.bg}`}>
                    <CardContent className="p-5 space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Camera className="w-5 h-5 text-primary" />
                          <p className="font-semibold text-sm">AI Photo Analysis</p>
                        </div>
                        <p className="text-xs text-muted-foreground">{photoAnalysis.daysApart} days apart</p>
                      </div>

                      <div className={`rounded-lg px-4 py-3 flex items-center justify-between ${rc.bg}`}>
                        <p className={`font-bold text-sm ${rc.color}`}>{rc.label}</p>
                        <div className="flex gap-0.5">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star key={i} className={`w-4 h-4 ${i < rc.stars ? "text-amber-400 fill-amber-400" : "text-gray-200 fill-gray-200"}`} />
                          ))}
                        </div>
                      </div>

                      {photoAnalysis.areasImproved?.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-emerald-700 mb-1.5">Areas Improved</p>
                          <div className="flex flex-wrap gap-1.5">
                            {photoAnalysis.areasImproved.map((area: string) => (
                              <span key={area} className="text-xs bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">{area}</span>
                            ))}
                          </div>
                        </div>
                      )}

                      {photoAnalysis.areasUnchanged?.length > 0 && (
                        <div>
                          <p className="text-xs font-semibold text-muted-foreground mb-1.5">Unchanged</p>
                          <div className="flex flex-wrap gap-1.5">
                            {photoAnalysis.areasUnchanged.map((area: string) => (
                              <span key={area} className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{area}</span>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="bg-white/60 rounded-lg p-3 border border-current/10">
                        <p className="text-xs font-semibold text-muted-foreground mb-1">Coach's Note</p>
                        <p className="text-sm text-foreground leading-relaxed">{photoAnalysis.coachNote}</p>
                      </div>

                      {photoAnalysis.engineSignal === "improving" && (
                        <div className="flex items-center gap-2 text-emerald-700 bg-emerald-50 rounded-lg px-3 py-2">
                          <CheckCircle2 className="w-4 h-4 shrink-0" />
                          <p className="text-xs font-medium">Photos confirm progress — your plan is working visually, even if the scale is slow.</p>
                        </div>
                      )}
                      {photoAnalysis.engineSignal === "stalled" && (
                        <div className="flex items-center gap-2 text-amber-700 bg-amber-50 rounded-lg px-3 py-2">
                          <AlertTriangle className="w-4 h-4 shrink-0" />
                          <p className="text-xs font-medium">No visible change detected — the adjustment above is supported by both scale trend and photos.</p>
                        </div>
                      )}
                      {photoAnalysis.engineSignal === "regressing" && (
                        <div className="flex items-center gap-2 text-rose-700 bg-rose-50 rounded-lg px-3 py-2">
                          <AlertTriangle className="w-4 h-4 shrink-0" />
                          <p className="text-xs font-medium">Regression detected in photos — consider flagging this for your coach's review.</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })()}

              {/* ── APPROVAL SECTION ── */}
              {isActionable && adjustStatus !== "done" && adjustStatus !== "rejected" && (
                <div className="space-y-4">
                  <div className="border-t border-border pt-4">
                    <p className="text-sm font-semibold text-foreground mb-1">Apply This Adjustment</p>
                    <p className="text-xs text-muted-foreground">Choose how you'd like to reach your goal — you can always change this later.</p>
                  </div>

                  {/* Choice cards — only shown when action is adjust_diet_or_cardio */}
                  {canChoose && !adjustChoice && (
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        onClick={() => setAdjustChoice("nutrition")}
                        className="border-2 border-border rounded-xl p-4 text-left space-y-2 hover:border-primary/50 hover:bg-primary/5 transition-all"
                      >
                        <Utensils className="w-6 h-6 text-primary" />
                        <p className="font-semibold text-sm">Adjust Nutrition</p>
                        <p className="text-xs text-muted-foreground">
                          {result.calorieDelta > 0 ? "+" : ""}{result.calorieDelta} kcal/day
                        </p>
                        <p className="text-[11px] text-muted-foreground leading-tight">
                          {result.calorieDelta < 0 ? "Good if you're full — reduce food intake slightly" : "Increase your food intake"}
                        </p>
                      </button>
                      <button
                        onClick={() => setAdjustChoice("cardio")}
                        className="border-2 border-border rounded-xl p-4 text-left space-y-2 hover:border-primary/50 hover:bg-primary/5 transition-all"
                      >
                        <Bike className="w-6 h-6 text-blue-500" />
                        <p className="font-semibold text-sm">Add Movement</p>
                        <p className="text-xs text-muted-foreground">
                          +{result.cardioSessionsDelta} session{result.cardioSessionsDelta > 1 ? "s" : ""}/week
                        </p>
                        <p className="text-[11px] text-muted-foreground leading-tight">
                          Good if you're hungry — burn more without eating less
                        </p>
                      </button>
                    </div>
                  )}

                  {/* Adjustment detail + approve/reject */}
                  {resolvedChoice && (
                    <Card className="border-2 border-primary/20 bg-primary/5">
                      <CardContent className="p-5 space-y-4">
                        {resolvedChoice === "nutrition" ? (
                          <>
                            <div className="flex items-center gap-3">
                              <Utensils className="w-5 h-5 text-primary shrink-0" />
                              <p className="font-semibold text-sm">Nutrition Adjustment</p>
                            </div>
                            {currentCal > 0 ? (
                              <div className="flex items-center gap-3">
                                <div className="text-center">
                                  <p className="text-2xl font-bold text-muted-foreground">{currentCal}</p>
                                  <p className="text-xs text-muted-foreground">current kcal</p>
                                </div>
                                <ArrowRight className="w-5 h-5 text-primary shrink-0" />
                                <div className="text-center">
                                  <p className="text-2xl font-bold text-primary">{newCal}</p>
                                  <p className="text-xs text-muted-foreground">new kcal</p>
                                </div>
                              </div>
                            ) : (
                              <p className="text-sm text-muted-foreground">
                                {result.calorieDelta > 0 ? "+" : ""}{result.calorieDelta} kcal/day adjustment will be applied to your nutrition targets.
                              </p>
                            )}
                            <p className="text-xs text-muted-foreground">Protein stays the same. Carbs adjust to meet the new target.</p>
                          </>
                        ) : (
                          <>
                            <div className="flex items-center gap-3">
                              <Bike className="w-5 h-5 text-blue-500 shrink-0" />
                              <p className="font-semibold text-sm">Cardio Adjustment</p>
                            </div>
                            <div className="flex items-center gap-3">
                              <div className="text-center">
                                <p className="text-2xl font-bold text-muted-foreground">{currentSessions}</p>
                                <p className="text-xs text-muted-foreground">sessions/week</p>
                              </div>
                              <ArrowRight className="w-5 h-5 text-blue-500 shrink-0" />
                              <div className="text-center">
                                <p className="text-2xl font-bold text-blue-600">{newSessions}</p>
                                <p className="text-xs text-muted-foreground">sessions/week</p>
                              </div>
                            </div>
                            <p className="text-xs text-muted-foreground">Your cardio plan will be regenerated to match the new schedule. Eating stays the same.</p>
                          </>
                        )}

                        <div className="flex gap-3 pt-1">
                          <Button
                            className="flex-1 h-11 bg-primary text-white"
                            onClick={() => handleApply(resolvedChoice)}
                            disabled={adjustStatus === "applying"}
                          >
                            {adjustStatus === "applying" ? (
                              <><Loader2 className="w-4 h-4 animate-spin mr-2" />Applying…</>
                            ) : (
                              <><Check className="w-4 h-4 mr-2" />Approve Change</>
                            )}
                          </Button>
                          <Button
                            variant="outline"
                            className="flex-1 h-11"
                            onClick={() => { setAdjustStatus("rejected"); setAdjustChoice(null); }}
                            disabled={adjustStatus === "applying"}
                          >
                            <X className="w-4 h-4 mr-2" />Reject
                          </Button>
                        </div>
                        {canChoose && adjustChoice && (
                          <button
                            className="text-xs text-muted-foreground underline w-full text-center"
                            onClick={() => setAdjustChoice(null)}
                          >
                            ← Choose differently
                          </button>
                        )}
                      </CardContent>
                    </Card>
                  )}
                </div>
              )}

              {adjustStatus === "done" && (
                <div className="space-y-3">
                  <div className="bg-emerald-50 border border-emerald-200 rounded-xl p-4 flex gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-semibold text-emerald-800 text-sm">Adjustment Applied</p>
                      <p className="text-emerald-700 text-xs mt-1">
                        {adjustChoice === "cardio" || result.action === "adjust_cardio"
                          ? "Your cardio plan has been updated. Head to the Cardio page to see your new schedule."
                          : `Calorie target updated to ${(nutritionPlan?.calories ?? 0)} kcal. Now regenerate your meal plan so your meals reflect the new target.`}
                      </p>
                    </div>
                  </div>
                  {(adjustChoice !== "cardio" && result.action !== "adjust_cardio") && (
                    <Button
                      className="w-full h-12 bg-primary text-white gap-2"
                      onClick={() => setLocation("/nutrition")}
                    >
                      <RefreshCw className="w-4 h-4" />
                      Recalculate My Meal Plan
                    </Button>
                  )}
                </div>
              )}

              {adjustStatus === "rejected" && (
                <div className="bg-gray-50 border border-border rounded-xl p-4">
                  <p className="text-sm text-muted-foreground text-center">Recommendation dismissed — your current plan is unchanged.</p>
                </div>
              )}

              {/* Adherence summary */}
              <Card>
                <CardContent className="p-5">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-3">This Week's Adherence</p>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { label: "Meals", value: form.mealAdherence },
                      { label: "Cardio", value: form.cardioAdherence },
                      { label: "Training", value: form.trainingAdherence },
                      { label: "Steps", value: form.stepsAdherence },
                    ].map(item => (
                      <div key={item.label} className="text-center bg-gray-50 rounded-lg p-3">
                        <p className={`text-xl font-bold ${item.value >= 85 ? "text-emerald-600" : item.value >= 70 ? "text-amber-600" : "text-rose-600"}`}>{item.value}%</p>
                        <p className="text-xs text-muted-foreground">{item.label}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Coach review alert */}
              {result.coachReviewNeeded && (
                <div className="bg-rose-50 border border-rose-200 rounded-xl p-4 flex gap-3">
                  <AlertTriangle className="w-5 h-5 text-rose-500 shrink-0 mt-0.5" />
                  <div>
                    <p className="font-semibold text-rose-800 text-sm">Coach Review Flagged</p>
                    <p className="text-rose-700 text-xs mt-1">Share these results with your coach before making any changes to your plan.</p>
                  </div>
                </div>
              )}

              {adjustStatus !== "done" && (
                <Button variant="outline" className="w-full h-12" onClick={() => { setStep(0); setResult(null); setAdjustChoice(null); setAdjustStatus("idle"); setPhotoAnalysis(null); setPhotoAnalysisStatus("idle"); }}>
                  Start New Check-In
                </Button>
              )}
            </div>
          );
        })()}
      </div>
    </AppLayout>
  );
}
