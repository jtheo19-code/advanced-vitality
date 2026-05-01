import React, { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAppContext } from "@/context/AppContext";
import { useCreateUser } from "@workspace/api-client-react";
import { Loader2 } from "lucide-react";

export default function Onboarding() {
  const [step, setStep] = useState(1);
  const { state, setProfile, setOnboarded } = useAppContext();
  const { userId } = state;
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const createUser = useCreateUser();

  const [formData, setFormData] = useState({
    name: "",
    age: "",
    sex: "male",
    weightLbs: "",
    heightFt: "5",
    heightIn: "10",
    bodyFatPercent: "",
    goal: "lose_fat",
    activityLevel: "sedentary",
    equipment: "full_gym"
  });

  const updateForm = (key: string, value: string) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleNext = () => {
    if (step === 1 && !formData.name) { toast({ title: "Name required", variant: "destructive" }); return; }
    if (step === 2 && (!formData.age || !formData.weightLbs || !formData.bodyFatPercent)) { toast({ title: "All fields required", variant: "destructive" }); return; }
    setStep(s => s + 1);
  };

  const handleBack = () => setStep(s => s - 1);

  const handleSubmit = () => {
    const profileData = {
      id: userId,
      name: formData.name,
      age: Number(formData.age),
      sex: formData.sex as any,
      weightLbs: Number(formData.weightLbs),
      heightFt: Number(formData.heightFt),
      heightIn: Number(formData.heightIn),
      bodyFatPercent: Number(formData.bodyFatPercent),
      goal: formData.goal as any,
      activityLevel: formData.activityLevel as any,
      isPremium: false,
      equipment: formData.equipment
    };

    createUser.mutate({ data: profileData }, {
      onSuccess: (user) => {
        setProfile(user as any);
        setOnboarded(true);
        setLocation("/home");
      },
      onError: () => {
        // Fallback for demo
        setProfile(profileData as any);
        setOnboarded(true);
        setLocation("/home");
      }
    });
  };

  return (
    <div className="flex flex-col min-h-[100dvh] bg-background">
      <div className="px-6 py-4">
        <div className="flex items-center gap-2 mb-8">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-primary' : 'bg-primary/20'}`} />
          ))}
        </div>

        <div className="space-y-8">
          {step === 1 && (
            <div className="space-y-6 animate-in slide-in-from-right-4 fade-in duration-300">
              <div>
                <h1 className="text-3xl font-bold tracking-tight mb-2">Welcome to Advanced Vitality</h1>
                <p className="text-muted-foreground">What should we call you?</p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="name">Preferred Name</Label>
                <Input id="name" value={formData.name} onChange={(e) => updateForm("name", e.target.value)} placeholder="e.g. Alex" className="h-12 text-lg" />
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6 animate-in slide-in-from-right-4 fade-in duration-300">
              <div>
                <h1 className="text-3xl font-bold tracking-tight mb-2">Body Stats</h1>
                <p className="text-muted-foreground">We need this to calibrate your AI models accurately.</p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="age">Age</Label>
                  <Input id="age" type="number" value={formData.age} onChange={(e) => updateForm("age", e.target.value)} placeholder="Years" className="h-12 text-lg" />
                </div>
                <div className="space-y-2">
                  <Label>Biological Sex</Label>
                  <Select value={formData.sex} onValueChange={(val) => updateForm("sex", val)}>
                    <SelectTrigger className="h-12 text-lg"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="female">Female</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2 col-span-2">
                  <Label htmlFor="weight">Weight (lbs)</Label>
                  <Input id="weight" type="number" value={formData.weightLbs} onChange={(e) => updateForm("weightLbs", e.target.value)} placeholder="lbs" className="h-12 text-lg" />
                </div>
                <div className="space-y-2">
                  <Label>Height (Ft)</Label>
                  <Input type="number" value={formData.heightFt} onChange={(e) => updateForm("heightFt", e.target.value)} className="h-12 text-lg" />
                </div>
                <div className="space-y-2">
                  <Label>Height (In)</Label>
                  <Input type="number" value={formData.heightIn} onChange={(e) => updateForm("heightIn", e.target.value)} className="h-12 text-lg" />
                </div>
                <div className="space-y-2 col-span-2">
                  <Label htmlFor="bf">Estimated Body Fat %</Label>
                  <Input id="bf" type="number" value={formData.bodyFatPercent} onChange={(e) => updateForm("bodyFatPercent", e.target.value)} placeholder="e.g. 15" className="h-12 text-lg" />
                </div>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6 animate-in slide-in-from-right-4 fade-in duration-300">
              <div>
                <h1 className="text-3xl font-bold tracking-tight mb-2">Your Primary Goal</h1>
                <p className="text-muted-foreground">What are we focusing on right now?</p>
              </div>
              <RadioGroup value={formData.goal} onValueChange={(val) => updateForm("goal", val)} className="space-y-3">
                {[
                  { id: "lose_fat", label: "Fat Loss", desc: "Caloric deficit, preserve muscle" },
                  { id: "build_muscle", label: "Build Muscle", desc: "Caloric surplus, hypertrophy focus" },
                  { id: "maintain", label: "Maintenance", desc: "Maintain current composition" },
                  { id: "recomp", label: "Body Recomposition", desc: "Lose fat & gain muscle simultaneously" }
                ].map(opt => (
                  <div key={opt.id} className={`flex items-center space-x-3 border p-4 rounded-xl cursor-pointer transition-colors ${formData.goal === opt.id ? 'border-primary bg-primary/5' : 'border-border'}`} onClick={() => updateForm("goal", opt.id)}>
                    <RadioGroupItem value={opt.id} id={opt.id} />
                    <div>
                      <Label htmlFor={opt.id} className="text-base font-semibold cursor-pointer">{opt.label}</Label>
                      <p className="text-sm text-muted-foreground">{opt.desc}</p>
                    </div>
                  </div>
                ))}
              </RadioGroup>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-6 animate-in slide-in-from-right-4 fade-in duration-300">
              <div>
                <h1 className="text-3xl font-bold tracking-tight mb-2">Activity Level</h1>
                <p className="text-muted-foreground">How active are you outside of workouts?</p>
              </div>
              <RadioGroup value={formData.activityLevel} onValueChange={(val) => updateForm("activityLevel", val)} className="space-y-3">
                {[
                  { id: "sedentary", label: "Sedentary", desc: "Desk job, little daily movement" },
                  { id: "light", label: "Lightly Active", desc: "Some walking or light chores" },
                  { id: "moderate", label: "Moderately Active", desc: "On your feet often during the day" },
                  { id: "active", label: "Active", desc: "Physical job or active lifestyle" },
                  { id: "very_active", label: "Very Active", desc: "Heavy physical labor" }
                ].map(opt => (
                  <div key={opt.id} className={`flex items-center space-x-3 border p-4 rounded-xl cursor-pointer transition-colors ${formData.activityLevel === opt.id ? 'border-primary bg-primary/5' : 'border-border'}`} onClick={() => updateForm("activityLevel", opt.id)}>
                    <RadioGroupItem value={opt.id} id={opt.id} />
                    <div>
                      <Label htmlFor={opt.id} className="text-base font-semibold cursor-pointer">{opt.label}</Label>
                      <p className="text-sm text-muted-foreground">{opt.desc}</p>
                    </div>
                  </div>
                ))}
              </RadioGroup>
            </div>
          )}

          {step === 5 && (
            <div className="space-y-6 animate-in slide-in-from-right-4 fade-in duration-300">
              <div>
                <h1 className="text-3xl font-bold tracking-tight mb-2">Equipment Access</h1>
                <p className="text-muted-foreground">Where will you be training?</p>
              </div>
              <RadioGroup value={formData.equipment} onValueChange={(val) => updateForm("equipment", val)} className="space-y-3">
                {[
                  { id: "full_gym", label: "Full Commercial Gym", desc: "Machines, cables, free weights" },
                  { id: "home_gym", label: "Home Gym", desc: "Dumbbells, bench, maybe a rack" },
                  { id: "bodyweight", label: "Bodyweight Only", desc: "No equipment required" }
                ].map(opt => (
                  <div key={opt.id} className={`flex items-center space-x-3 border p-4 rounded-xl cursor-pointer transition-colors ${formData.equipment === opt.id ? 'border-primary bg-primary/5' : 'border-border'}`} onClick={() => updateForm("equipment", opt.id)}>
                    <RadioGroupItem value={opt.id} id={opt.id} />
                    <div>
                      <Label htmlFor={opt.id} className="text-base font-semibold cursor-pointer">{opt.label}</Label>
                      <p className="text-sm text-muted-foreground">{opt.desc}</p>
                    </div>
                  </div>
                ))}
              </RadioGroup>
            </div>
          )}
        </div>
      </div>

      <div className="mt-auto p-6 flex gap-4">
        {step > 1 && (
          <Button variant="outline" className="h-14 flex-1 text-lg rounded-xl" onClick={handleBack}>
            Back
          </Button>
        )}
        {step < 5 ? (
          <Button className="h-14 flex-1 text-lg rounded-xl" onClick={handleNext}>
            Continue
          </Button>
        ) : (
          <Button className="h-14 flex-1 text-lg rounded-xl" onClick={handleSubmit} disabled={createUser.isPending}>
            {createUser.isPending ? <Loader2 className="w-5 h-5 animate-spin" /> : "Complete Setup"}
          </Button>
        )}
      </div>
    </div>
  );
}