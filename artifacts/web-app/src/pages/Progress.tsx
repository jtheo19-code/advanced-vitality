import React, { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Plus, Camera, Scale, History, Trash2, ArrowRight } from "lucide-react";
import { Link } from "wouter";

export default function Progress() {
  const { state, addWeightEntry, addProgressPhoto, deleteProgressPhoto } = useAppContext();
  const { weightEntries, progressPhotos } = state;
  const { toast } = useToast();

  const [weight, setWeight] = useState("");
  
  const handleLogWeight = (e: React.FormEvent) => {
    e.preventDefault();
    if (!weight) return;
    
    addWeightEntry({
      id: crypto.randomUUID(),
      date: new Date().toISOString(),
      weightLbs: Number(weight)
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
        weightLbs: weightEntries[0]?.weightLbs // associate latest weight if available
      });
      toast({ title: "Photo saved successfully" });
    };
    reader.readAsDataURL(file);
  };

  const latestWeight = weightEntries[0]?.weightLbs;

  return (
    <AppLayout>
      <div className="px-6 py-8 space-y-8 animate-in fade-in duration-300">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Progress</h1>
          <p className="text-muted-foreground">Track your physical transformation.</p>
        </div>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center justify-between">
              <span className="flex items-center"><Scale className="w-5 h-5 mr-2 text-primary" /> Log Weight</span>
              {latestWeight && <span className="text-xl font-bold text-primary">{latestWeight} <span className="text-sm font-normal text-muted-foreground">lbs</span></span>}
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

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold tracking-tight flex items-center">
              <Camera className="w-5 h-5 mr-2 text-primary" /> Photos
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

          {progressPhotos.length === 0 ? (
            <Card className="bg-primary/5 border-dashed border-2 border-primary/20">
              <CardContent className="flex flex-col items-center justify-center py-12 text-center">
                <Camera className="w-12 h-12 text-primary/40 mb-3" />
                <p className="text-muted-foreground mb-4 max-w-[250px]">Take your first progress photo to start tracking your visual changes.</p>
                <Label htmlFor="photo-upload-empty" className="cursor-pointer">
                  <div className="h-10 px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:bg-primary/90 transition-colors">
                    Upload Photo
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
            <div className="grid grid-cols-2 gap-4">
              {progressPhotos.map((photo) => (
                <div key={photo.id} className="relative group rounded-xl overflow-hidden shadow-sm border border-border aspect-[3/4]">
                  <img src={photo.dataUrl} alt="Progress" className="w-full h-full object-cover" />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-3">
                    <p className="text-white text-sm font-medium">{new Date(photo.date).toLocaleDateString()}</p>
                    {photo.weightLbs && <p className="text-white/80 text-xs">{photo.weightLbs} lbs</p>}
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
          )}
        </div>
      </div>
    </AppLayout>
  );
}