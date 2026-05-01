import React, { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useGenerateWorkout } from "@workspace/api-client-react";
import { Dumbbell, Plus, Loader2, ChevronDown, ChevronUp } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";

export default function Workouts() {
  const { state, setActiveWorkout } = useAppContext();
  const { profile, activeWorkout, userId } = state;
  const generateWorkout = useGenerateWorkout();
  const { toast } = useToast();

  const [isGenerating, setIsGenerating] = useState(false);
  const [expandedDay, setExpandedDay] = useState<string | null>(null);

  const [daysPerWeek, setDaysPerWeek] = useState("4");
  const [equipment, setEquipment] = useState(profile?.equipment || "full_gym");

  const handleGenerate = () => {
    if (!profile) return;
    setIsGenerating(true);
    
    generateWorkout.mutate({
      data: {
        userId,
        age: profile.age,
        sex: profile.sex,
        weightLbs: profile.weightLbs,
        bodyFatPercent: profile.bodyFatPercent,
        goal: profile.goal,
        activityLevel: profile.activityLevel,
        daysPerWeek: parseInt(daysPerWeek),
        equipment: equipment as any,
      }
    }, {
      onSuccess: (program) => {
        setActiveWorkout(program);
        setIsGenerating(false);
      },
      onError: () => {
        toast({ title: "Failed to generate program", variant: "destructive" });
        setIsGenerating(false);
      }
    });
  };

  if (!activeWorkout) {
    return (
      <AppLayout>
        <div className="px-6 py-8 space-y-8 animate-in fade-in duration-300">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Training</h1>
            <p className="text-muted-foreground">Let's build your perfect program.</p>
          </div>

          <Card>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-2">
                <Label>Days Per Week</Label>
                <Select value={daysPerWeek} onValueChange={setDaysPerWeek}>
                  <SelectTrigger className="h-12"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2">2 Days</SelectItem>
                    <SelectItem value="3">3 Days</SelectItem>
                    <SelectItem value="4">4 Days</SelectItem>
                    <SelectItem value="5">5 Days</SelectItem>
                    <SelectItem value="6">6 Days</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Equipment Available</Label>
                <Select value={equipment} onValueChange={setEquipment}>
                  <SelectTrigger className="h-12"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="full_gym">Full Commercial Gym</SelectItem>
                    <SelectItem value="home_gym">Home Gym</SelectItem>
                    <SelectItem value="bodyweight">Bodyweight Only</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Button 
                className="w-full h-12 text-lg font-semibold shadow-md" 
                onClick={handleGenerate}
                disabled={isGenerating}
              >
                {isGenerating ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Dumbbell className="w-5 h-5 mr-2" />}
                Generate AI Program
              </Button>
            </CardContent>
          </Card>
        </div>
      </AppLayout>
    );
  }

  return (
    <AppLayout>
      <div className="px-6 py-8 space-y-6 animate-in fade-in duration-300">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">{activeWorkout.name}</h1>
            <p className="text-muted-foreground">{activeWorkout.daysPerWeek} Days/Week &bull; {activeWorkout.durationWeeks} Weeks</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => setActiveWorkout(null)}>
            New
          </Button>
        </div>

        <p className="text-sm text-muted-foreground">{activeWorkout.description}</p>

        <div className="space-y-4">
          {activeWorkout.days.map((day: any, i: number) => (
            <Card key={day.day} className={`overflow-hidden transition-all duration-200 ${expandedDay === day.day ? 'ring-2 ring-primary/20' : ''}`}>
              <div 
                className="p-4 flex items-center justify-between cursor-pointer bg-white"
                onClick={() => setExpandedDay(expandedDay === day.day ? null : day.day)}
              >
                <div className="flex items-center space-x-4">
                  <div className="w-10 h-10 rounded-xl bg-accent/10 flex items-center justify-center text-accent font-bold text-sm">
                    {i + 1}
                  </div>
                  <div>
                    <h3 className="font-semibold">{day.name}</h3>
                    <p className="text-xs text-muted-foreground">{day.focus}</p>
                  </div>
                </div>
                {expandedDay === day.day ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
              </div>
              
              {expandedDay === day.day && (
                <div className="px-4 pb-4 bg-gray-50 border-t border-border">
                  <div className="space-y-4 mt-4">
                    {day.exercises.map((ex: any, i: number) => (
                      <div key={i} className="flex justify-between items-start">
                        <div>
                          <p className="font-medium text-sm">{ex.name}</p>
                          <p className="text-xs text-muted-foreground">{ex.sets} sets &times; {ex.reps}</p>
                          {ex.notes && <p className="text-[10px] text-muted-foreground mt-1 italic">{ex.notes}</p>}
                        </div>
                        <div className="text-right">
                          <span className="text-xs font-medium text-muted-foreground bg-white px-2 py-1 rounded border">Rest: {ex.rest}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>

        {activeWorkout.tips && activeWorkout.tips.length > 0 && (
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="p-4">
              <h4 className="font-semibold mb-2 text-primary">Trainer Notes</h4>
              <ul className="space-y-1">
                {activeWorkout.tips.map((tip: string, i: number) => (
                  <li key={i} className="text-sm text-muted-foreground flex items-start">
                    <span className="mr-2 text-primary">&bull;</span>
                    <span>{tip}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}