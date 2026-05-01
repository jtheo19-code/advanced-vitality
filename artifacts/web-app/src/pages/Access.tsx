import React, { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAppContext } from "@/context/AppContext";
import { ShieldCheck, Brain, Dumbbell, FlaskConical, Loader2, Eye, EyeOff } from "lucide-react";


const features = [
  { icon: Brain, label: "AI-Powered Plans", desc: "Personalized workouts and nutrition built around your body and goals" },
  { icon: Dumbbell, label: "HRT & GLP-1 Ready", desc: "Programs specifically designed for hormone therapy and peptide patients" },
  { icon: FlaskConical, label: "Lab Analyzer", desc: "Upload bloodwork and get instant AI insights on your markers" },
  { icon: ShieldCheck, label: "NuEthix Supplements", desc: "Expert supplement stack recommendations with exclusive member discounts" },
];

const API = "/api";

type Tab = "new" | "returning";

export default function Access() {
  const [tab, setTab] = useState<Tab>("new");
  const [, setLocation] = useLocation();
  const { loadSession } = useAppContext();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);

  const [code, setCode] = useState("");

  const [loginUsername, setLoginUsername] = useState("");
  const [loginPassword, setLoginPassword] = useState("");
  const [showLoginPw, setShowLoginPw] = useState(false);

  const handleNewPatient = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch(`${API}/auth/validate-code`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ code: code.trim() }),
      });
      if (!res.ok) {
        const { error } = await res.json();
        throw new Error(error || "Invalid access code");
      }
      localStorage.setItem("@av/accessValidated", "true");
      setLocation("/onboarding");
    } catch (err: any) {
      toast({ title: "Invalid Access Code", description: "Please check the code and try again.", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleReturningPatient = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!loginUsername.trim() || !loginPassword) {
      toast({ title: "Required", description: "Enter your username and password.", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`${API}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ username: loginUsername.trim(), password: loginPassword }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Login failed");
      localStorage.removeItem("@av/accessValidated");
      loadSession(data);
      setLocation("/home");
    } catch (err: any) {
      toast({ title: "Login Failed", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-[100dvh] bg-background">
      <div className="hidden md:flex flex-col flex-1 bg-gradient-to-br from-[#0891B2] to-[#06B6D4] text-white p-12 justify-between">
        <div className="flex items-center gap-3">
          <img src={`${import.meta.env.BASE_URL}av-logo.png`} alt="Advanced Vitality" className="h-20 w-auto object-contain" style={{ mixBlendMode: "multiply" }} />
        </div>
        <div className="space-y-8">
          <div>
            <h2 className="text-4xl font-bold leading-tight mb-3">Your health, optimized<br />by AI.</h2>
            <p className="text-white/80 text-lg leading-relaxed max-w-md">Built for HRT and GLP-1 patients who want more than generic advice. Precision programs, real data, real results.</p>
          </div>
          <div className="grid grid-cols-1 gap-5 max-w-md">
            {features.map(({ icon: Icon, label, desc }) => (
              <div key={label} className="flex items-start gap-4">
                <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center shrink-0 mt-0.5">
                  <Icon className="w-4.5 h-4.5 text-white" strokeWidth={2} />
                </div>
                <div>
                  <p className="font-semibold text-sm">{label}</p>
                  <p className="text-white/70 text-sm mt-0.5 leading-snug">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
        <p className="text-white/50 text-xs">Powered by NuEthix Formulations · advancedvitalityhrt.com</p>
      </div>

      <div className="flex flex-col items-center justify-center w-full md:w-[480px] md:shrink-0 px-8 py-12 bg-background">
        <div className="w-full max-w-sm space-y-8">
          <div className="flex flex-col items-center md:items-start space-y-4">
            <div className="md:hidden flex flex-col items-center mb-2">
              <img src={`${import.meta.env.BASE_URL}av-logo.png`} alt="Advanced Vitality" className="w-64 h-auto object-contain" style={{ mixBlendMode: "multiply" }} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">Welcome to Advanced Vitality</h1>
              <p className="text-muted-foreground mt-1 text-sm">Select how you'd like to continue</p>
            </div>
          </div>

          <div className="flex rounded-xl border border-border overflow-hidden">
            <button
              className={`flex-1 py-2.5 text-sm font-semibold transition-colors ${tab === "new" ? "bg-primary text-white" : "bg-background text-muted-foreground hover:text-foreground"}`}
              onClick={() => setTab("new")}
            >
              New Patient
            </button>
            <button
              className={`flex-1 py-2.5 text-sm font-semibold transition-colors ${tab === "returning" ? "bg-primary text-white" : "bg-background text-muted-foreground hover:text-foreground"}`}
              onClick={() => setTab("returning")}
            >
              Returning Patient
            </button>
          </div>

          {tab === "new" && (
            <form onSubmit={handleNewPatient} className="space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-200">
              <p className="text-sm text-muted-foreground">Enter your access code to get started. You'll create your account during setup.</p>
              <div className="space-y-2">
                <Label htmlFor="code" className="text-sm font-medium">Access Code</Label>
                <Input
                  id="code"
                  type="text"
                  placeholder="Enter your access code"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  className="h-12 px-4"
                  autoComplete="off"
                />
              </div>
              <Button type="submit" className="w-full h-12 font-semibold bg-primary hover:bg-primary/90 text-white rounded-xl shadow-md" disabled={loading}>
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Continue"}
              </Button>
            </form>
          )}

          {tab === "returning" && (
            <form onSubmit={handleReturningPatient} className="space-y-5 animate-in fade-in slide-in-from-bottom-2 duration-200">
              <div className="space-y-2">
                <Label htmlFor="login-username" className="text-sm font-medium">Username</Label>
                <Input
                  id="login-username"
                  type="text"
                  placeholder="Your username"
                  value={loginUsername}
                  onChange={(e) => setLoginUsername(e.target.value)}
                  className="h-12 px-4"
                  autoComplete="username"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="login-password" className="text-sm font-medium">Password</Label>
                <div className="relative">
                  <Input
                    id="login-password"
                    type={showLoginPw ? "text" : "password"}
                    placeholder="Your password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    className="h-12 px-4 pr-11"
                    autoComplete="current-password"
                  />
                  <button
                    type="button"
                    onClick={() => setShowLoginPw(v => !v)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {showLoginPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <Button type="submit" className="w-full h-12 font-semibold bg-primary hover:bg-primary/90 text-white rounded-xl shadow-md" disabled={loading}>
                {loading ? <Loader2 className="w-5 h-5 animate-spin" /> : "Sign In"}
              </Button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
