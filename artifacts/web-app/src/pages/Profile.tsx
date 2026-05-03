import React, { useState, useRef } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { Camera, ArrowLeft, Save, User } from "lucide-react";
import { Link } from "wouter";
import { BodyFatGuide } from "@/components/BodyFatGuide";

const GOAL_LABELS: Record<string, string> = {
  lose_fat: "Lose Fat",
  build_muscle: "Build Muscle",
  maintain: "Maintain",
  recomp: "Body Recomposition",
};

const ACTIVITY_LABELS: Record<string, string> = {
  sedentary: "Sedentary",
  light: "Lightly Active",
  moderate: "Moderately Active",
  active: "Active",
  very_active: "Very Active",
};

export default function Profile() {
  const { state, setProfile, setNutritionPlan, setDailyMealPlan } = useAppContext();
  const { profile } = state;
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState(profile?.name ?? "");
  const [bio, setBio] = useState(profile?.bio ?? "");
  const [age, setAge] = useState(String(profile?.age ?? ""));
  const [weightLbs, setWeightLbs] = useState(String(profile?.weightLbs ?? ""));
  const [heightFt, setHeightFt] = useState(String(profile?.heightFt ?? ""));
  const [heightIn, setHeightIn] = useState(String(profile?.heightIn ?? ""));
  const [bodyFatPercent, setBodyFatPercent] = useState(String(profile?.bodyFatPercent ?? ""));
  const [sex, setSex] = useState<"male" | "female">(profile?.sex ?? "male");
  const [showBFGuide, setShowBFGuide] = useState(false);
  const [goal, setGoal] = useState<"lose_fat" | "build_muscle" | "maintain" | "recomp">(profile?.goal ?? "lose_fat");
  const [activityLevel, setActivityLevel] = useState<"sedentary" | "light" | "moderate" | "active" | "very_active">(profile?.activityLevel ?? "moderate");
  const [avatarUri, setAvatarUri] = useState(profile?.avatarUri ?? "");

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      setAvatarUri(ev.target?.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = () => {
    if (!profile) return;

    const newAge = parseInt(age) || profile.age;
    const newWeight = parseFloat(weightLbs) || profile.weightLbs;
    const newBf = parseFloat(bodyFatPercent) || profile.bodyFatPercent;
    const newHFt = parseInt(heightFt) || profile.heightFt;
    const newHIn = parseInt(heightIn) || profile.heightIn;

    const macrosChanged =
      goal !== profile.goal ||
      activityLevel !== profile.activityLevel ||
      sex !== profile.sex ||
      newWeight !== profile.weightLbs ||
      newBf !== profile.bodyFatPercent ||
      newAge !== profile.age ||
      newHFt !== profile.heightFt ||
      newHIn !== profile.heightIn;

    setProfile({
      ...profile,
      name,
      bio,
      age: newAge,
      weightLbs: newWeight,
      heightFt: newHFt,
      heightIn: newHIn,
      bodyFatPercent: newBf,
      sex: sex as "male" | "female",
      goal: goal as any,
      activityLevel: activityLevel as any,
      avatarUri,
    });

    if (macrosChanged) {
      setNutritionPlan(null);
      setDailyMealPlan(null);
      toast({
        title: "Profile saved",
        description: "Your nutrition plan has been reset. Head to the Nutrition tab to generate a new one based on your updated goal.",
        duration: 5000,
      });
    } else {
      toast({ title: "Profile saved!" });
    }
  };

  return (
    <AppLayout>
      <div className="px-6 py-4 flex items-center justify-between border-b border-border bg-background sticky top-0 z-10">
        <div className="flex items-center">
          <Link href="/more">
            <Button variant="ghost" size="icon" className="-ml-2 mr-2">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <h1 className="font-semibold">My Profile</h1>
        </div>
        <Button size="sm" className="bg-primary text-white gap-1.5" onClick={handleSave}>
          <Save className="w-4 h-4" />
          Save
        </Button>
      </div>

      <div className="px-6 py-8 space-y-8 animate-in fade-in duration-300 max-w-2xl">
        <div className="flex flex-col items-center space-y-3">
          <div className="relative">
            <div
              className="w-28 h-28 rounded-full bg-primary/10 border-4 border-primary/20 flex items-center justify-center overflow-hidden cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
            >
              {avatarUri ? (
                <img src={avatarUri} alt="Profile" className="w-full h-full object-cover" />
              ) : (
                <span className="text-4xl font-bold text-primary">
                  {name.charAt(0).toUpperCase() || <User className="w-10 h-10 text-primary/50" />}
                </span>
              )}
            </div>
            <button
              className="absolute bottom-0 right-0 w-9 h-9 rounded-full bg-primary text-white flex items-center justify-center shadow-lg border-2 border-background"
              onClick={() => fileInputRef.current?.click()}
            >
              <Camera className="w-4 h-4" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleAvatarChange}
            />
          </div>
          <p className="text-sm text-muted-foreground">Tap to change photo</p>
        </div>

        <Card>
          <CardContent className="p-5 space-y-5">
            <h2 className="font-semibold text-foreground">About Me</h2>
            <div className="space-y-2">
              <Label>Display Name</Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your name" className="h-11" />
            </div>
            <div className="space-y-2">
              <Label>Bio</Label>
              <Textarea
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Tell us a bit about yourself — your goals, journey, what brought you here..."
                className="resize-none min-h-[100px]"
                maxLength={300}
              />
              <p className="text-xs text-muted-foreground text-right">{bio.length}/300</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 space-y-5">
            <h2 className="font-semibold text-foreground">Body Stats</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Age</Label>
                <Input type="number" value={age} onChange={(e) => setAge(e.target.value)} className="h-11" />
              </div>
              <div className="space-y-2">
                <Label>Sex</Label>
                <Select value={sex} onValueChange={(v) => setSex(v as "male" | "female")}>
                  <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="male">Male</SelectItem>
                    <SelectItem value="female">Female</SelectItem>
                  </SelectContent>

                </Select>
              </div>
              <div className="space-y-2">
                <Label>Weight (lbs)</Label>
                <Input type="number" value={weightLbs} onChange={(e) => setWeightLbs(e.target.value)} className="h-11" />
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label>Body Fat %</Label>
                  <button type="button" onClick={() => setShowBFGuide(true)} className="text-xs text-primary font-medium underline underline-offset-2">
                    Not sure? Estimate →
                  </button>
                </div>
                <Input type="number" value={bodyFatPercent} onChange={(e) => setBodyFatPercent(e.target.value)} className="h-11" />
              </div>
              <div className="space-y-2">
                <Label>Height (ft)</Label>
                <Input type="number" value={heightFt} onChange={(e) => setHeightFt(e.target.value)} className="h-11" />
              </div>
              <div className="space-y-2">
                <Label>Height (in)</Label>
                <Input type="number" value={heightIn} onChange={(e) => setHeightIn(e.target.value)} className="h-11" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 space-y-5">
            <h2 className="font-semibold text-foreground">Training</h2>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Primary Goal</Label>
                <Select value={goal} onValueChange={(v) => setGoal(v as any)}>
                  <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(GOAL_LABELS).map(([val, label]) => (
                      <SelectItem key={val} value={val}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Activity Level</Label>
                <Select value={activityLevel} onValueChange={(v) => setActivityLevel(v as any)}>
                  <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {Object.entries(ACTIVITY_LABELS).map(([val, label]) => (
                      <SelectItem key={val} value={val}>{label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="pb-8">
          <Button className="w-full h-12 text-base font-semibold bg-primary hover:bg-primary/90 text-white" onClick={handleSave}>
            <Save className="w-5 h-5 mr-2" />
            Save Profile
          </Button>
        </div>
      </div>

      <BodyFatGuide
        open={showBFGuide}
        onClose={() => setShowBFGuide(false)}
        sex={sex}
        onSelect={(val) => setBodyFatPercent(String(val))}
      />
    </AppLayout>
  );
}
