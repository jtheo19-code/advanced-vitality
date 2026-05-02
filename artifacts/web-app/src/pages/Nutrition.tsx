import React, { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import brand from "@/brand.config";
import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { useGenerateNutrition, useRefreshDailyMeals } from "@workspace/api-client-react";
import { Utensils, RefreshCw, Loader2, ChevronDown, ChevronUp, Leaf, FlaskConical } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

interface PlanConfig {
  mealsPerDay: string;
  includeShakes: boolean;
  shakesPerDay: string;
}

export default function Nutrition() {
  const { state, setNutritionPlan, setDailyMealPlan } = useAppContext();
  const { profile, nutritionPlan, dailyMealPlan, userId } = state;
  const generateNutrition = useGenerateNutrition();
  const refreshMeals = useRefreshDailyMeals();
  const { toast } = useToast();

  const [isGenerating, setIsGenerating] = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [expandedMeal, setExpandedMeal] = useState<string | null>(null);

  const [mealsPerDay, setMealsPerDay] = useState("3");
  const [includeShakes, setIncludeShakes] = useState(false);
  const [shakesPerDay, setShakesPerDay] = useState("1");

  const [activePlanConfig, setActivePlanConfig] = useState<PlanConfig | null>(null);

  const runGenerate = (cfg: PlanConfig) => {
    if (!profile) return;
    setIsGenerating(true);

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
        mealsPerDay: parseInt(cfg.mealsPerDay),
        includeShakes: cfg.includeShakes,
        shakesPerDay: parseInt(cfg.shakesPerDay),
      }
    }, {
      onSuccess: (plan) => {
        setNutritionPlan(plan);
        setDailyMealPlan({ meals: plan.meals, totalCalories: plan.calories, totalProtein: plan.protein, totalCarbs: plan.carbs, totalFat: plan.fat });
        setActivePlanConfig(cfg);
        setIsGenerating(false);
      },
      onError: () => {
        toast({ title: "Failed to generate plan", variant: "destructive" });
        setIsGenerating(false);
      }
    });
  };

  const handleGenerate = () => {
    runGenerate({ mealsPerDay, includeShakes, shakesPerDay });
  };

  const handleSwapToFoodProtein = () => {
    // Infer meal count from the actual loaded plan if config isn't set
    const inferredMeals = String(dailyMealPlan?.meals?.length ?? mealsPerDay);
    const cfg = activePlanConfig ?? { mealsPerDay: inferredMeals, includeShakes: true, shakesPerDay };
    runGenerate({ ...cfg, includeShakes: false });
  };

  const handleRefreshMeals = () => {
    if (!profile || !nutritionPlan) return;
    setIsRefreshing(true);

    refreshMeals.mutate({
      data: {
        userId,
        calories: nutritionPlan.calories,
        protein: nutritionPlan.protein,
        carbs: nutritionPlan.carbs,
        fat: nutritionPlan.fat,
        goal: profile.goal,
        mealsPerDay: parseInt(activePlanConfig?.mealsPerDay ?? mealsPerDay),
      }
    }, {
      onSuccess: (dailyPlan) => {
        setDailyMealPlan(dailyPlan);
        setIsRefreshing(false);
        toast({ title: "Meals refreshed for variety!" });
      },
      onError: () => {
        toast({ title: "Failed to refresh meals", variant: "destructive" });
        setIsRefreshing(false);
      }
    });
  };

  if (!nutritionPlan || !dailyMealPlan) {
    return (
      <AppLayout>
        <div className="px-6 py-8 space-y-8 animate-in fade-in duration-300">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Nutrition</h1>
            <p className="text-muted-foreground">Fuel your body for your goals.</p>
          </div>

          <Card>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-2">
                <Label>Meals Per Day</Label>
                <Select value={mealsPerDay} onValueChange={setMealsPerDay}>
                  <SelectTrigger className="h-12"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2">2 Meals (Intermittent Fasting)</SelectItem>
                    <SelectItem value="3">3 Meals</SelectItem>
                    <SelectItem value="4">4 Meals</SelectItem>
                    <SelectItem value="5">5 Meals (Small frequent)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-4 pt-2 border-t border-border">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-medium text-sm">Include Protein Shakes</p>
                    <p className="text-xs text-muted-foreground">{brand.supplementPartner.shakeProductShort}</p>
                  </div>
                  <Switch checked={includeShakes} onCheckedChange={setIncludeShakes} />
                </div>

                {includeShakes && (
                  <div className="space-y-2 pl-1">
                    <Label className="text-sm">Shakes Per Day</Label>
                    <Select value={shakesPerDay} onValueChange={setShakesPerDay}>
                      <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1 Shake (120 cal · 25g protein)</SelectItem>
                        <SelectItem value="2">2 Shakes (240 cal · 50g protein)</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground pl-0.5">120 kcal · 25g protein · 2g carbs · 2g fat per scoop</p>
                  </div>
                )}
              </div>

              <Button
                className="w-full h-12 text-lg font-semibold shadow-md"
                onClick={handleGenerate}
                disabled={isGenerating}
              >
                {isGenerating ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Utensils className="w-5 h-5 mr-2" />}
                Generate AI Meal Plan
              </Button>

              <div className="pt-4 border-t border-border text-center">
                <p className="text-sm text-muted-foreground mb-4">Or set your own targets</p>
                <Link href="/custom-macros">
                  <Button variant="outline" className="w-full h-12">Set Custom Macros</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </AppLayout>
    );
  }

  const hasShakes = dailyMealPlan.meals.some((m: any) => m.isShake);

  return (
    <AppLayout>
      <div className="px-6 py-8 space-y-6 animate-in fade-in duration-300">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Today's Fuel</h1>
            <p className="text-muted-foreground">TDEE: {nutritionPlan.tdee} kcal &bull; Deficit: {nutritionPlan.deficit} kcal</p>
          </div>
          <Button variant="outline" size="icon" onClick={handleRefreshMeals} disabled={isRefreshing} title="Refresh daily meals">
            {isRefreshing ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
          </Button>
        </div>

        <div className="grid grid-cols-4 gap-2">
          <Card className="bg-primary/5 border-primary/20">
            <CardContent className="p-3 text-center">
              <p className="text-xs text-muted-foreground font-medium uppercase">Kcal</p>
              <p className="text-lg font-bold text-primary">{dailyMealPlan.totalCalories}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-3 text-center">
              <p className="text-xs text-muted-foreground font-medium uppercase">Pro</p>
              <p className="text-lg font-bold">{dailyMealPlan.totalProtein}g</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-3 text-center">
              <p className="text-xs text-muted-foreground font-medium uppercase">Carbs</p>
              <p className="text-lg font-bold">{dailyMealPlan.totalCarbs}g</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-3 text-center">
              <p className="text-xs text-muted-foreground font-medium uppercase">Fat</p>
              <p className="text-lg font-bold">{dailyMealPlan.totalFat}g</p>
            </CardContent>
          </Card>
        </div>

        {hasShakes && (
          <div className="flex items-center justify-between bg-violet-50 border border-violet-200 rounded-xl px-4 py-3">
            <div className="flex items-center gap-2">
              <FlaskConical className="w-4 h-4 text-violet-500 shrink-0" />
              <div>
                <p className="text-sm font-medium text-violet-900">{brand.supplementPartner.shakeProductShort} included</p>
                <p className="text-xs text-violet-600">120 cal · 25g protein per shake</p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              className="text-xs border-violet-300 text-violet-700 hover:bg-violet-100 shrink-0"
              onClick={handleSwapToFoodProtein}
              disabled={isGenerating}
            >
              {isGenerating ? <Loader2 className="w-3 h-3 animate-spin mr-1" /> : null}
              No Shakes
            </Button>
          </div>
        )}

        <div className="space-y-4">
          {dailyMealPlan.meals.map((meal: any, index: number) => {
            const isShakeMeal = Boolean(meal.isShake);
            return (
              <Card
                key={index}
                className={`overflow-hidden transition-all duration-200 ${
                  expandedMeal === meal.name ? 'ring-2 ring-primary/20' : ''
                }`}
              >
                <div
                  className="p-4 flex items-center justify-between cursor-pointer bg-white"
                  onClick={() => setExpandedMeal(expandedMeal === meal.name ? null : meal.name)}
                >
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary font-bold shrink-0">
                      {index + 1}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-semibold">{meal.name}</h3>
                        {isShakeMeal && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold bg-violet-100 text-violet-600 px-1.5 py-0.5 rounded-full">
                            <FlaskConical className="w-2.5 h-2.5" /> ISO
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">{meal.time} &bull; {meal.calories} kcal</p>
                    </div>
                  </div>
                  {expandedMeal === meal.name ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
                </div>

                {expandedMeal === meal.name && (
                  <div className="px-4 pb-4 bg-gray-50 border-t border-border">
                    <div className="flex gap-4 text-xs font-medium text-muted-foreground my-3 bg-white p-2 rounded border">
                      <span>P: {meal.protein}g</span>
                      <span>C: {meal.carbs}g</span>
                      <span>F: {meal.fat}g</span>
                    </div>
                    <div className="flex items-center justify-between text-[10px] font-semibold uppercase tracking-wide text-muted-foreground mt-3 mb-1 px-0.5">
                      <span>Food</span>
                      <span>Weight of Food</span>
                    </div>
                    <ul className="space-y-2">
                      {meal.foods.map((food: any, i: number) => (
                        <li key={i} className="text-sm flex items-center justify-between">
                          <span className="font-medium text-foreground">{typeof food === 'string' ? food : food.item}</span>
                          <span className="text-muted-foreground">{typeof food === 'string' ? '' : food.portion}</span>
                        </li>
                      ))}
                    </ul>
                    {meal.microbiomeTip && (
                      <div className="mt-4 p-3 bg-accent/10 rounded-lg flex gap-2 items-start text-xs text-foreground">
                        <Leaf className="w-4 h-4 text-accent shrink-0 mt-0.5" />
                        <span>{meal.microbiomeTip}</span>
                      </div>
                    )}
                  </div>
                )}
              </Card>
            );
          })}
        </div>

        <div className="flex justify-center pt-4 pb-8">
          <Button variant="outline" className="w-full text-muted-foreground" onClick={() => { setNutritionPlan(null); setDailyMealPlan(null); setActivePlanConfig(null); }}>
            Recalculate Plan
          </Button>
        </div>
      </div>
    </AppLayout>
  );
}
