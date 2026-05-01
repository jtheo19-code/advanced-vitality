import React, { useState, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useGenerateNutrition } from "@workspace/api-client-react";
import { Loader2, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Link, useLocation } from "wouter";

export default function CustomMacros() {
  const { state, setNutritionPlan, setDailyMealPlan } = useAppContext();
  const { profile, userId } = state;
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  const generateNutrition = useGenerateNutrition();

  const [protein, setProtein] = useState("150");
  const [carbs, setCarbs] = useState("200");
  const [fat, setFat] = useState("70");
  const [meals, setMeals] = useState("3");

  const calories = (Number(protein) * 4) + (Number(carbs) * 4) + (Number(fat) * 9);

  const handleGenerate = () => {
    if (!profile) return;
    
    generateNutrition.mutate({
      data: {
        userId,
        age: profile.age,
        sex: profile.sex,
        weightLbs: profile.weightLbs,
        heightFt: profile.heightFt,
        heightIn: profile.heightIn,
        bodyFatPercent: profile.bodyFatPercent,
        goal: profile.goal,
        activityLevel: profile.activityLevel,
        mealsPerDay: parseInt(meals),
        customCalories: calories,
        customProtein: parseInt(protein),
        customCarbs: parseInt(carbs),
        customFat: parseInt(fat),
      }
    }, {
      onSuccess: (plan) => {
        setNutritionPlan(plan);
        setDailyMealPlan({ meals: plan.meals, totalCalories: plan.calories, totalProtein: plan.protein, totalCarbs: plan.carbs, totalFat: plan.fat });
        toast({ title: "Custom plan generated!" });
        setLocation("/nutrition");
      },
      onError: () => {
        toast({ title: "Failed to generate plan", variant: "destructive" });
      }
    });
  };

  return (
    <AppLayout>
      <div className="px-6 py-4 flex items-center border-b border-border bg-background sticky top-0 z-10">
        <Link href="/nutrition">
          <Button variant="ghost" size="icon" className="-ml-2 mr-2">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <h1 className="font-semibold">Custom Macros</h1>
      </div>

      <div className="px-6 py-8 space-y-6 animate-in fade-in duration-300">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Set Targets</h1>
          <p className="text-muted-foreground">We'll build a meal plan around these macros.</p>
        </div>

        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-6 text-center space-y-1">
            <p className="text-muted-foreground font-medium uppercase text-xs tracking-wider">Total Calories</p>
            <p className="text-4xl font-bold text-primary">{calories}</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6 space-y-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Protein (g)</Label>
                <Input type="number" value={protein} onChange={(e) => setProtein(e.target.value)} className="h-12 text-lg" />
              </div>
              <div className="space-y-2">
                <Label>Carbs (g)</Label>
                <Input type="number" value={carbs} onChange={(e) => setCarbs(e.target.value)} className="h-12 text-lg" />
              </div>
              <div className="space-y-2">
                <Label>Fat (g)</Label>
                <Input type="number" value={fat} onChange={(e) => setFat(e.target.value)} className="h-12 text-lg" />
              </div>
              <div className="space-y-2">
                <Label>Meals Per Day</Label>
                <Input type="number" value={meals} onChange={(e) => setMeals(e.target.value)} className="h-12 text-lg" />
              </div>
            </div>

            <Button 
              className="w-full h-12 text-lg font-semibold mt-4" 
              onClick={handleGenerate}
              disabled={generateNutrition.isPending}
            >
              {generateNutrition.isPending ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : null}
              Generate Meal Plan
            </Button>
          </CardContent>
        </Card>
      </div>
    </AppLayout>
  );
}