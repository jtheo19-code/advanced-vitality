import React, { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Activity, Loader2, ArrowLeft } from "lucide-react";
import { Link } from "wouter";

export default function Cardio() {
  const { state, setCardioPlan } = useAppContext();
  const { profile, userId, cardioPlan } = state;
  const { toast } = useToast();

  const [isGenerating, setIsGenerating] = useState(false);
  const [cardioType, setCardioType] = useState("mixed");

  const handleGenerate = async () => {
    if (!profile) return;
    setIsGenerating(true);

    try {
      const response = await fetch("/api/ai/cardio", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          goal: profile.goal,
          sex: profile.sex,
          age: profile.age,
          weightLbs: profile.weightLbs,
          activityLevel: profile.activityLevel,
          daysPerWeek: 3,
          cardioType
        })
      });

      if (!response.ok) throw new Error("Failed to generate plan");
      const plan = await response.json();
      
      setCardioPlan(plan);
      toast({ title: "Cardio plan generated!" });
    } catch (error) {
      toast({ title: "Generation failed", variant: "destructive" });
    } finally {
      setIsGenerating(false);
    }
  };

  if (!cardioPlan) {
    return (
      <AppLayout>
        <div className="px-6 py-4 flex items-center border-b border-border bg-background sticky top-0 z-10">
          <Link href="/more">
            <Button variant="ghost" size="icon" className="-ml-2 mr-2">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <h1 className="font-semibold">AI Cardio Plan</h1>
        </div>

        <div className="px-6 py-8 space-y-8 animate-in fade-in duration-300">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Cardio</h1>
            <p className="text-muted-foreground">Optimize your heart health and fat loss.</p>
          </div>

          <Card>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-2">
                <Label>Preferred Modality</Label>
                <Select value={cardioType} onValueChange={setCardioType}>
                  <SelectTrigger className="h-12"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="mixed">Mixed (HIIT & LISS)</SelectItem>
                    <SelectItem value="hiit">HIIT Focus</SelectItem>
                    <SelectItem value="zone2">Zone 2 Focus</SelectItem>
                    <SelectItem value="liss">Low Intensity (LISS)</SelectItem>
                    <SelectItem value="steps">Step Count Focus</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button 
                className="w-full h-12 text-lg font-semibold" 
                onClick={handleGenerate}
                disabled={isGenerating}
              >
                {isGenerating ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Activity className="w-5 h-5 mr-2" />}
                Generate Plan
              </Button>
            </CardContent>
          </Card>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="px-6 py-4 flex items-center border-b border-border bg-background sticky top-0 z-10">
        <Link href="/more">
          <Button variant="ghost" size="icon" className="-ml-2 mr-2">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <h1 className="font-semibold">AI Cardio Plan</h1>
      </div>

      <div className="px-6 py-8 space-y-6 animate-in fade-in duration-300">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Your Plan</h1>
            <p className="text-muted-foreground capitalize">{cardioType} Focus</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => setCardioPlan(null)}>
            New
          </Button>
        </div>

        {cardioPlan.weeklyCardioMinutes && (
          <div className="flex gap-4">
            <Card className="flex-1">
              <CardContent className="p-4 text-center">
                <p className="text-2xl font-bold text-primary">{cardioPlan.weeklyCardioMinutes}</p>
                <p className="text-xs text-muted-foreground mt-1">Min/Week</p>
              </CardContent>
            </Card>
            {cardioPlan.stepGoal && (
              <Card className="flex-1">
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold text-primary">{cardioPlan.stepGoal.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground mt-1">Daily Steps</p>
                </CardContent>
              </Card>
            )}
            {cardioPlan.estimatedWeeklyCaloriesBurned && (
              <Card className="flex-1">
                <CardContent className="p-4 text-center">
                  <p className="text-2xl font-bold text-primary">{cardioPlan.estimatedWeeklyCaloriesBurned.toLocaleString()}</p>
                  <p className="text-xs text-muted-foreground mt-1">Cal/Week</p>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        <div className="space-y-4">
          <h2 className="text-xl font-bold">Weekly Schedule</h2>
          {(cardioPlan.weeklyPlan ?? cardioPlan.weeklySchedule ?? []).map((day: any, i: number) => (
            <Card key={i}>
              <CardContent className="p-4 flex items-start">
                <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center font-bold shrink-0 mr-4 text-sm">
                  {i + 1}
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h3 className="font-bold text-foreground">{day.type}</h3>
                    {day.day && <span className="text-xs text-muted-foreground">{day.day}</span>}
                  </div>
                  <p className="text-sm font-medium text-primary">{day.duration}</p>
                  {day.intensity && <p className="text-xs text-muted-foreground">{day.intensity}</p>}
                  <p className="text-sm text-muted-foreground mt-1">{day.description}</p>
                  {day.caloriesBurned && <p className="text-xs text-rose-500 mt-1">~{day.caloriesBurned} cal</p>}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {cardioPlan.hiitProtocol && (
          <div className="space-y-4 pt-4 border-t border-border">
            <h2 className="text-xl font-bold">HIIT Protocol</h2>
            <Card className="bg-rose-50 border-rose-200">
              <CardContent className="p-5 space-y-2 text-rose-900">
                {cardioPlan.hiitProtocol.warmup && <p><span className="font-bold">Warmup:</span> {cardioPlan.hiitProtocol.warmup}</p>}
                <p><span className="font-bold">Work:</span> {cardioPlan.hiitProtocol.work ?? cardioPlan.hiitProtocol.workInterval} at max effort</p>
                <p><span className="font-bold">Rest:</span> {cardioPlan.hiitProtocol.rest ?? cardioPlan.hiitProtocol.restInterval} active recovery</p>
                <p><span className="font-bold">Rounds:</span> {cardioPlan.hiitProtocol.rounds}</p>
                {cardioPlan.hiitProtocol.cooldown && <p><span className="font-bold">Cooldown:</span> {cardioPlan.hiitProtocol.cooldown}</p>}
                {cardioPlan.hiitProtocol.exercises?.length > 0 && (
                  <p><span className="font-bold">Exercises:</span> {cardioPlan.hiitProtocol.exercises.join(", ")}</p>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {cardioPlan.tips && (
          <div className="space-y-4 pt-4 border-t border-border pb-8">
            <h2 className="text-xl font-bold">Trainer Tips</h2>
            <ul className="space-y-2">
              {cardioPlan.tips.map((tip: string, i: number) => (
                <li key={i} className="text-sm flex items-start">
                  <span className="text-rose-500 mr-2 font-bold">&bull;</span>
                  <span className="text-muted-foreground">{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </AppLayout>
  );
}