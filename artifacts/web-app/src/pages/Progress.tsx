import React, { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import {
  Plus, Camera, Scale, History, Trash2, ChevronDown, ChevronUp,
  Sun, Shirt, MapPin, Clock, RotateCcw, Sparkles, Info
} from "lucide-react";
import { Link } from "wouter";

const PHOTO_RULES = [
  {
    icon: <Clock className="w-5 h-5 text-primary" />,
    title: "Morning only",
    detail: "Right after waking up — post-bathroom, before food or water. Same hydration state every week.",
  },
  {
    icon: <MapPin className="w-5 h-5 text-primary" />,
    title: "Same exact spot",
    detail: "Use a blank wall or bathroom mirror. Mark your feet position with tape if needed. Consistent distance matters.",
  },
  {
    icon: <Sun className="w-5 h-5 text-primary" />,
    title: "Even lighting, no flash",
    detail: "Natural light from in front of you — not behind (no silhouettes). Avoid harsh shadows across your body.",
  },
  {
    icon: <Shirt className="w-5 h-5 text-primary" />,
    title: "Same clothing every time",
    detail: "Men: shorts only. Women: sports bra + shorts. No baggy clothing — the AI reads body shape, not fabric.",
  },
  {
    icon: <RotateCcw className="w-5 h-5 text-primary" />,
    title: "Three angles",
    detail: "Front, right side, back. Relaxed posture — don't flex or suck in. Natural stance gives the most accurate read.",
  },
  {
    icon: <Sparkles className="w-5 h-5 text-primary" />,
    title: "Every 4 weeks for AI analysis",
    detail: "The AI compares photos taken at least 3 weeks apart. Weekly uploads are fine, but comparisons run on a 4-week cycle for reliable results.",
  },
];

export default function Progress() {
  const { state, addWeightEntry, addProgressPhoto, deleteProgressPhoto } = useAppContext();
  const { weightEntries, progressPhotos } = state;
  const { toast } = useToast();

  const [weight, setWeight] = useState("");
  const [showGuide, setShowGuide] = useState(progressPhotos.length === 0);

  const handleLogWeight = (e: React.FormEvent) => {
    e.preventDefault();
    if (!weight) return;
    addWeightEntry({
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      weightLbs: Number(weight),
    });
    setWeight("");
    toast({ title: "Weight logged successfully" });
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      addProgressPhoto({
        id: crypto.randomUUID(),
        date: new Date().toISOString(),
        dataUrl: event.target?.result as string,
        weightLbs: weightEntries[0]?.weightLbs,
      });
      toast({ title: "Photo saved successfully" });
    };
    reader.readAsDataURL(file);
  };

  // Check if any two photos are >= 21 days apart (AI-eligible)
  const hasEligiblePair = (() => {
    if (progressPhotos.length < 2) return false;
    const sorted = [...progressPhotos].sort(
      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
    );
    const newest = sorted[0];
    const cutoff = new Date(newest.date);
    cutoff.setDate(cutoff.getDate() - 21);
    return sorted.some(p => new Date(p.date) <= cutoff);
  })();

  const latestWeight = weightEntries[0]?.weightLbs;

  return (
    <AppLayout>
      <div className="px-6 py-8 space-y-8 animate-in fade-in duration-300">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Progress</h1>
          <p className="text-muted-foreground">Track your physical transformation.</p>
        </div>

        {/* Weight Log */}
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center justify-between">
              <span className="flex items-center">
                <Scale className="w-5 h-5 mr-2 text-primary" /> Log Weight
              </span>
              {latestWeight && (
                <span className="text-xl font-bold text-primary">
                  {latestWeight} <span className="text-sm font-normal text-muted-foreground">lbs</span>
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogWeight} className="flex gap-3">
              <Input
                type="number"
                step="0.1"
                placeholder="Weight in lbs"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="h-12"
              />
              <Button type="submit" className="h-12 px-6">Log</Button>
            </form>
            {weightEntries.length > 0 && (
              <div className="mt-4 pt-4 border-t flex justify-end">
                <Link href="/weight-history" className="text-sm text-primary font-medium flex items-center">
                  View Full History <History className="w-4 h-4 ml-1" />
                </Link>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Photos section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold tracking-tight flex items-center">
              <Camera className="w-5 h-5 mr-2 text-primary" /> Photos
              {hasEligiblePair && (
                <span className="ml-2 text-[11px] font-semibold bg-primary/10 text-primary px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> AI Ready
                </span>
              )}
            </h2>
            <div>
              <Label htmlFor="photo-upload" className="cursor-pointer">
                <div className="flex items-center text-sm font-medium text-primary hover:text-primary/80 transition-colors">
                  <Plus className="w-4 h-4 mr-1" /> Add Photo
                </div>
              </Label>
              <Input
                id="photo-upload"
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handlePhotoUpload}
              />
            </div>
          </div>

          {/* Photo guide — collapsible */}
          <Card className="border-primary/20 bg-primary/5">
            <button
              type="button"
              className="w-full"
              onClick={() => setShowGuide(v => !v)}
            >
              <div className="flex items-center justify-between px-5 py-4">
                <div className="flex items-center gap-2">
                  <Info className="w-4 h-4 text-primary shrink-0" />
                  <span className="text-sm font-semibold text-foreground">How to take photos for AI analysis</span>
                </div>
                {showGuide
                  ? <ChevronUp className="w-4 h-4 text-muted-foreground" />
                  : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
              </div>
            </button>

            {showGuide && (
              <div className="px-5 pb-5 space-y-4 border-t border-primary/10 pt-4">
                <p className="text-xs text-muted-foreground leading-relaxed">
                  The AI compares two photos side-by-side to detect body composition changes. Inconsistent photos produce unreliable results — follow these rules every single time.
                </p>
                <div className="space-y-3">
                  {PHOTO_RULES.map((rule) => (
                    <div key={rule.title} className="flex gap-3 items-start">
                      <div className="w-8 h-8 rounded-lg bg-white border border-primary/20 flex items-center justify-center shrink-0">
                        {rule.icon}
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">{rule.title}</p>
                        <p className="text-xs text-muted-foreground leading-relaxed mt-0.5">{rule.detail}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="bg-amber-50 border border-amber-200 rounded-lg px-4 py-3 mt-2">
                  <p className="text-xs font-semibold text-amber-800 mb-0.5">Why this matters</p>
                  <p className="text-xs text-amber-700 leading-relaxed">
                    A different camera angle or shadow can make fat loss look like fat gain — and vice versa. The AI is reading shape, definition, and fat distribution, not just overall size. Consistency is what makes the comparison meaningful.
                  </p>
                </div>
              </div>
            )}
          </Card>

          {/* Photo grid or empty state */}
          {progressPhotos.length === 0 ? (
            <Card className="bg-primary/5 border-dashed border-2 border-primary/20">
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <Camera className="w-12 h-12 text-primary/40 mb-3" />
                <p className="font-semibold text-foreground mb-1">No photos yet</p>
                <p className="text-muted-foreground text-sm mb-5 max-w-[260px]">
                  Read the guide above, then take your first set of three angles — front, side, back.
                </p>
                <Label htmlFor="photo-upload-empty" className="cursor-pointer">
                  <div className="h-10 px-5 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors">
                    Upload First Photo
                  </div>
                </Label>
                <Input
                  id="photo-upload-empty"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handlePhotoUpload}
                />
              </CardContent>
            </Card>
          ) : (
            <>
              {hasEligiblePair && (
                <div className="flex items-center gap-2 bg-primary/5 border border-primary/20 rounded-lg px-4 py-3">
                  <Sparkles className="w-4 h-4 text-primary shrink-0" />
                  <p className="text-xs text-primary font-medium">
                    Your photos are far enough apart for an AI comparison — run it from the <strong>Check-In</strong> page.
                  </p>
                </div>
              )}
              <div className="grid grid-cols-2 gap-4">
                {progressPhotos.map((photo) => (
                  <div
                    key={photo.id}
                    className="relative group rounded-xl overflow-hidden shadow-sm border border-border aspect-[3/4]"
                  >
                    <img src={photo.dataUrl} alt="Progress" className="w-full h-full object-cover" />
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3">
                      <p className="text-white text-sm font-medium">
                        {new Date(photo.date).toLocaleDateString()}
                      </p>
                      {photo.weightLbs && (
                        <p className="text-white/80 text-xs">{photo.weightLbs} lbs</p>
                      )}
                    </div>
                    <button
                      onClick={() => deleteProgressPhoto(photo.id)}
                      className="absolute top-2 right-2 w-8 h-8 bg-black/50 text-white rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </AppLayout>
  );
}
