import React, { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAppContext } from "@/context/AppContext";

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
    <div className="flex flex-col items-center justify-center min-h-[100dvh] px-6 py-12 bg-background">
      <div className="w-full max-w-sm space-y-8">
        <div className="flex flex-col items-center justify-center space-y-4">
          <div className="w-24 h-24 rounded-2xl bg-white shadow-xl flex items-center justify-center p-2">
            <img src={`${import.meta.env.BASE_URL}av-logo.png`} alt="Advanced Vitality" className="w-full h-full object-contain" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-center text-foreground">Advanced Vitality</h1>
          <p className="text-muted-foreground text-center">Your AI-powered fitness and health journey starts here.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="code">Access Code</Label>
            <Input 
              id="code"
              type="text" 
              placeholder="Enter code" 
              value={code} 
              onChange={(e) => setCode(e.target.value)}
              className="h-12 px-4 text-lg bg-white border-border focus:ring-primary focus:border-primary"
            />
          </div>
          <Button type="submit" className="w-full h-12 text-lg font-semibold bg-primary hover:bg-primary/90 text-white rounded-xl shadow-lg">
            Unlock Access
          </Button>
        </form>

        <div className="pt-8 text-center space-y-4">
          <p className="text-sm text-muted-foreground">Don't have an access code?</p>
          <Button variant="outline" className="w-full h-12 text-primary border-primary/20 hover:bg-primary/5 rounded-xl" onClick={() => setLocation("/subscription")}>
            Subscribe for Access
          </Button>
        </div>
      </div>
    </div>
  );
}