import React, { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAppContext } from "@/context/AppContext";
import { ShieldCheck, Brain, Dumbbell, FlaskConical } from "lucide-react";

const features = [
  { icon: Brain, label: "AI-Powered Plans", desc: "Personalized workouts and nutrition built around your body and goals" },
  { icon: Dumbbell, label: "HRT & GLP-1 Ready", desc: "Programs specifically designed for hormone therapy and peptide patients" },
  { icon: FlaskConical, label: "Lab Analyzer", desc: "Upload bloodwork and get instant AI insights on your markers" },
  { icon: ShieldCheck, label: "NuEthix Supplements", desc: "Expert supplement stack recommendations with exclusive member discounts" },
];

export default function Access() {
  const [code, setCode] = useState("");
  const [, setLocation] = useLocation();
  const { setAuthorized } = useAppContext();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (code === "advancedvitality123") {
      setAuthorized(true);
      setLocation("/onboarding");
    } else {
      toast({
        title: "Invalid Access Code",
        description: "Please check the code and try again.",
        variant: "destructive"
      });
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
            <div className="md:hidden flex flex-col items-center mb-4">
              <img src={`${import.meta.env.BASE_URL}av-logo.png`} alt="Advanced Vitality" className="w-72 h-auto object-contain" style={{ mixBlendMode: "multiply" }} />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-foreground">Welcome back</h1>
              <p className="text-muted-foreground mt-1 text-sm">Enter your access code to continue</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="code" className="text-sm font-medium">Access Code</Label>
              <Input
                id="code"
                type="text"
                placeholder="Enter code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="h-12 px-4 bg-white border-border focus:ring-primary focus:border-primary"
              />
            </div>
            <Button type="submit" className="w-full h-12 font-semibold bg-primary hover:bg-primary/90 text-white rounded-xl shadow-md">
              Unlock Access
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
