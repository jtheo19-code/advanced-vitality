import React, { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import brand from "@/brand.config";
import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { useGenerateNutrition, useRefreshDailyMeals } from "@workspace/api-client-react";
import { Utensils, RefreshCw, Loader2, ChevronDown, ChevronUp, Leaf, FlaskConical, RefreshCcw } from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

interface PlanConfig {
  mealsPerDay: string;
  includeShakes: boolean;
  shakesPerDay: string;
  scoopsPerShake: string;
}

const SCOOP_MACROS: Record<string, { cal: number; protein: number; carbs: number; fat: number; label: string }> = {
  "1":   { cal: 120, protein: 25,  carbs: 2, fat: 2, label: "1 scoop"   },
  "1.5": { cal: 180, protein: 38,  carbs: 3, fat: 3, label: "1½ scoops" },
  "2":   { cal: 240, protein: 50,  carbs: 4, fat: 4, label: "2 scoops"  },
};

function suggestScoops(sex: string, weightLbs: number, goal: string): string {
  if (sex === "female") return "1";
  if (goal === "build_muscle" || weightLbs >= 200) return "2";
  if (weightLbs >= 165) return "1.5";
  return "1";
}

const VEGGIE_KEYWORDS = [
  "broccoli","spinach","kale","asparagus","zucchini","cauliflower","peppers","bell pepper",
  "cucumber","tomato","lettuce","arugula","bok choy","cabbage","green beans","edamame",
  "celery","onion","mushroom","carrot","beet","artichoke","brussels","squash","eggplant",
  "snap peas","peas","radish","leek","fennel","chard","collard","mixed greens","mixed veg",
  "salad","courgette","pak choi","watercress","endive","chicory","turnip","parsnip",
];

function countVeggiesInMeal(foods: any[]): number {
  const found = foods.filter((f: any) => {
    const name = (typeof f === "string" ? f : f.item ?? "").toLowerCase();
    return VEGGIE_KEYWORDS.some(v => name.includes(v));
  });
  return Math.max(2, Math.min(found.length > 0 ? found.length : 2, 4));
}

// Oils, nuts, seeds, and butters — always fat regardless of portion size / calories
const FAT_KEYWORDS = [
  // oils
  "olive oil","extra virgin olive oil","coconut oil","mct oil","avocado oil",
  "sesame oil","flaxseed oil","walnut oil","canola oil","vegetable oil","ghee",
  "butter","heavy cream",
  // nuts
  "almond","almonds","walnut","walnuts","cashew","cashews","pecan","pecans",
  "macadamia","pistachio","pistachios","hazelnut","hazelnuts","peanut","peanuts",
  "brazil nut","brazil nuts","pine nut","pine nuts",
  // seeds
  "pumpkin seed","sunflower seed","chia seed","hemp seed","flaxseed","sesame seed",
  "pumpkin seeds","sunflower seeds","chia seeds","hemp seeds","flaxseeds","sesame seeds",
  // nut/seed butters & spreads
  "peanut butter","almond butter","cashew butter","tahini","sunflower butter",
  // other whole fats
  "avocado","dark chocolate","full-fat","whole milk","cheese","cream cheese","egg yolk",
];

/** Infer a food's macro role from its nutrient ratios. */
function guessCategory(food: any): "protein" | "carb" | "fat" | "veggie" {
  const name = (food.item ?? "").toLowerCase();
  // Fat keywords checked first — oils and nuts can be tiny portions (< 60 cal) that
  // would otherwise fall through to the "veggie" calorie shortcut.
  if (FAT_KEYWORDS.some(k => name.includes(k))) return "fat";
  if (VEGGIE_KEYWORDS.some(v => name.includes(v))) return "veggie";
  const { protein = 0, carbs = 0, fat = 0, calories = 0 } = food;
  if (calories < 40) return "veggie";
  const pCal = protein * 4;
  const cCal = carbs * 4;
  const fCal = fat * 9;
  const total = pCal + cCal + fCal || 1;
  const pPct = pCal / total;
  const cPct = cCal / total;
  const fPct = fCal / total;
  if (pPct >= 0.35) return "protein";
  if (cPct >= 0.45) return "carb";
  if (fPct >= 0.40) return "fat";
  if (pPct > cPct && pPct > fPct) return "protein";
  if (cPct >= fPct) return "carb";
  return "fat";
}

/** Extract the primary ingredient name for each macro slot from a meal's food list. */
function parseMealIngredients(foods: any[]) {
  const result = { protein: "", carb: "", fat: "", veggies: [] as string[] };
  for (const f of foods) {
    const name = typeof f === "string" ? f : (f.item ?? "");
    const cat = guessCategory(typeof f === "string" ? { item: f, calories: 100 } : f);
    if (cat === "protein" && !result.protein) result.protein = name;
    else if (cat === "carb"    && !result.carb)    result.carb    = name;
    else if (cat === "fat"     && !result.fat)     result.fat     = name;
    else if (cat === "veggie") result.veggies.push(name);
  }
  return result;
}

interface RegenerateState {
  mealIndex: number;
  mealName: string;
  mealTime: string;
  targetCalories: number;
  targetProtein: number;
  targetCarbs: number;
  targetFat: number;
  vegCount: number;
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
  const [scoopsPerShake, setScoopsPerShake] = useState(() =>
    profile ? suggestScoops(profile.sex, profile.weightLbs, profile.goal) : "1"
  );
  const [activePlanConfig, setActivePlanConfig] = useState<PlanConfig | null>(null);

  const suggestedScoops = profile ? suggestScoops(profile.sex, profile.weightLbs, profile.goal) : "1";

  const [regenTarget, setRegenTarget] = useState<RegenerateState | null>(null);
  const [regenProtein, setRegenProtein] = useState("");
  const [regenCarbs, setRegenCarbs] = useState("");
  const [regenFats, setRegenFats] = useState("");
  const [regenVeggies, setRegenVeggies] = useState<string[]>([]);
  const [isRegenerating, setIsRegenerating] = useState(false);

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
        shakesPerDay: cfg.includeShakes ? parseInt(cfg.shakesPerDay) : 0,
        scoopsPerShake: cfg.scoopsPerShake,
      }
    }, {
      onSuccess: (data) => {
        setNutritionPlan(data);
        setDailyMealPlan(data);
        setActivePlanConfig(cfg);
        setIsGenerating(false);
      },
      onError: () => {
        toast({ title: "Failed to generate nutrition plan", variant: "destructive" });
        setIsGenerating(false);
      }
    });
  };

  const handleGenerate = () => {
    const cfg = { mealsPerDay, includeShakes, shakesPerDay, scoopsPerShake };
    runGenerate(cfg);
  };

  const handleRefreshMeals = () => {
    if (!nutritionPlan || !profile) return;
    setIsRefreshing(true);

    const recentFoods = dailyMealPlan?.meals?.flatMap((m: any) =>
      m.foods.map((f: any) => typeof f === 'string' ? f : f.item)
    ) ?? [];

    refreshMeals.mutate({
      data: {
        calories: nutritionPlan.calories,
        protein: nutritionPlan.protein,
        carbs: nutritionPlan.carbs,
        fat: nutritionPlan.fat,
        goal: profile.goal,
        age: profile.age,
        sex: profile.sex,
        mealsPerDay: activePlanConfig ? parseInt(activePlanConfig.mealsPerDay) : 3,
        avoidFoods: recentFoods.slice(0, 15),
        preferFoods: [],
      }
    }, {
      onSuccess: (data) => {
        setDailyMealPlan({ ...nutritionPlan, ...data });
        setIsRefreshing(false);
      },
      onError: () => {
        toast({ title: "Failed to refresh meals", variant: "destructive" });
        setIsRefreshing(false);
      }
    });
  };

  const handleSwapToFoodProtein = () => {
    if (!nutritionPlan || !profile || !activePlanConfig) return;
    runGenerate({ ...activePlanConfig, includeShakes: false });
  };

  const openRegenDialog = (e: React.MouseEvent, meal: any, index: number) => {
    e.stopPropagation();
    const foods = meal.foods ?? [];
    const vegCount = countVeggiesInMeal(foods);
    const parsed = parseMealIngredients(foods);
    // Pre-fill with current meal ingredients so patient sees what's already there
    setRegenProtein(parsed.protein);
    setRegenCarbs(parsed.carb);
    setRegenFats(parsed.fat);
    // Pre-fill veggie slots with current veggies, pad with empty strings to vegCount
    const vegSlots = Array(vegCount).fill("").map((_, i) => parsed.veggies[i] ?? "");
    setRegenVeggies(vegSlots);
    setRegenTarget({
      mealIndex: index,
      mealName: meal.name,
      mealTime: meal.time,
      targetCalories: meal.calories,
      targetProtein: meal.protein,
      targetCarbs: meal.carbs,
      targetFat: meal.fat,
      vegCount,
    });
  };

  const handleRegenerate = async () => {
    if (!regenTarget || !profile) return;
    // No required fields — all slots are pre-filled; user can clear any to let AI choose
    setIsRegenerating(true);
    try {
      const res = await fetch("/api/ai/nutrition/regenerate-meal", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          mealName: regenTarget.mealName,
          mealTime: regenTarget.mealTime,
          targetCalories: regenTarget.targetCalories,
          targetProtein: regenTarget.targetProtein,
          targetCarbs: regenTarget.targetCarbs,
          targetFat: regenTarget.targetFat,
          preferredProtein: regenProtein.trim(),
          preferredCarbs: regenCarbs.trim() || undefined,
          preferredFats: regenFats.trim() || undefined,
          preferredVegetables: regenVeggies.map(v => v.trim()).filter(Boolean),
          goal: profile.goal,
        }),
      });
      if (!res.ok) throw new Error("Failed");
      const newMeal = await res.json();
      const updatedMeals = [...dailyMealPlan.meals];
      updatedMeals[regenTarget.mealIndex] = { ...newMeal, isShake: false };
      setDailyMealPlan({ ...dailyMealPlan, meals: updatedMeals });
      setRegenTarget(null);
      toast({ title: `${regenTarget.mealName} updated`, description: `Built around ${regenProtein}` });
    } catch {
      toast({ title: "Couldn't regenerate meal", variant: "destructive" });
    } finally {
      setIsRegenerating(false);
    }
  };

  if (!nutritionPlan || !dailyMealPlan) {
    return (
      <AppLayout>
        <div className="px-6 py-8 space-y-6 animate-in fade-in duration-300">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Nutrition</h1>
            <p className="text-muted-foreground">AI-powered meal plan built for your macros</p>
          </div>

          <Card>
            <CardContent className="p-5 space-y-5">
              <div className="space-y-2">
                <Label className="text-sm font-medium">Meals per Day</Label>
                <Select value={mealsPerDay} onValueChange={setMealsPerDay}>
                  <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="3">3 Meals</SelectItem>
                    <SelectItem value="4">4 Meals</SelectItem>
                    <SelectItem value="5">5 Meals</SelectItem>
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
                  <div className="space-y-4 pl-1">
                    <div className="space-y-2">
                      <Label className="text-sm">Shakes Per Day</Label>
                      <Select value={shakesPerDay} onValueChange={setShakesPerDay}>
                        <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">1 Shake — replaces protein in 1 meal</SelectItem>
                          <SelectItem value="2">2 Shakes — replaces protein in 2 meals</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <Label className="text-sm">Scoops Per Shake</Label>
                        {scoopsPerShake === suggestedScoops && (
                          <span className="text-[10px] font-medium text-primary bg-primary/10 px-2 py-0.5 rounded-full">Suggested for you</span>
                        )}
                      </div>
                      <Select value={scoopsPerShake} onValueChange={setScoopsPerShake}>
                        <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="1">1 Scoop — 120 cal · 25g protein</SelectItem>
                          <SelectItem value="1.5">1½ Scoops — 180 cal · 38g protein</SelectItem>
                          <SelectItem value="2">2 Scoops — 240 cal · 50g protein</SelectItem>
                        </SelectContent>
                      </Select>
                      <p className="text-[11px] text-muted-foreground pl-0.5">
                        Women: 1 scoop · Men 165–200 lbs: 1½ · Men 200+ or bulking: 2
                      </p>
                    </div>
                  </div>
                )}
              </div>

              <Button
                className="w-full h-12 text-lg font-semibold shadow-md"
                onClick={handleGenerate}
                disabled={isGenerating}
              >
                {isGenerating ? (
                  <><Loader2 className="w-5 h-5 animate-spin mr-2" /> Building your plan…</>
                ) : (
                  <><Utensils className="w-5 h-5 mr-2" /> Generate My Plan</>
                )}
              </Button>
            </CardContent>
          </Card>

          {profile?.customCalories && (
            <div className="text-center">
              <Link href="/custom-macros">
                <Button variant="ghost" size="sm" className="text-muted-foreground text-xs">
                  Using custom macros · Edit
                </Button>
              </Link>
            </div>
          )}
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
              <p className="text-lg font-bold text-primary">{dailyMealPlan.calories ?? dailyMealPlan.totalCalories}</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-3 text-center">
              <p className="text-xs text-muted-foreground font-medium uppercase">Pro</p>
              <p className="text-lg font-bold">{dailyMealPlan.protein ?? dailyMealPlan.totalProtein}g</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-3 text-center">
              <p className="text-xs text-muted-foreground font-medium uppercase">Carbs</p>
              <p className="text-lg font-bold">{dailyMealPlan.carbs ?? dailyMealPlan.totalCarbs}g</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-3 text-center">
              <p className="text-xs text-muted-foreground font-medium uppercase">Fat</p>
              <p className="text-lg font-bold">{dailyMealPlan.fat ?? dailyMealPlan.totalFat}g</p>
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
            const isExpanded = expandedMeal === meal.name;
            return (
              <Card
                key={index}
                className={`overflow-hidden transition-all duration-200 ${isExpanded ? 'ring-2 ring-primary/20' : ''}`}
              >
                <div
                  className="p-4 flex items-center justify-between cursor-pointer bg-white"
                  onClick={() => setExpandedMeal(isExpanded ? null : meal.name)}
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
                  {isExpanded ? <ChevronUp className="w-5 h-5 text-muted-foreground" /> : <ChevronDown className="w-5 h-5 text-muted-foreground" />}
                </div>

                {isExpanded && (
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
                    {!isShakeMeal && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="w-full mt-4 text-xs gap-1.5 border-dashed"
                        onClick={(e) => openRegenDialog(e, meal, index)}
                      >
                        <RefreshCcw className="w-3.5 h-3.5" />
                        Swap Ingredients
                      </Button>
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

      <Dialog open={!!regenTarget} onOpenChange={(open) => { if (!open) setRegenTarget(null); }}>
        <DialogContent className="max-w-sm mx-4 rounded-2xl">
          <DialogHeader>
            <DialogTitle>Swap Ingredients</DialogTitle>
          </DialogHeader>

          {/* Instruction banner */}
          <div className="bg-primary/5 border border-primary/20 rounded-lg px-3 py-2.5 text-xs text-muted-foreground leading-relaxed">
            <span className="font-semibold text-foreground">Each field shows what's currently in this meal.</span>{" "}
            Change only what you want to swap — leave the rest as-is. Clear a field completely to let the AI choose.
          </div>

          {/* Macro target strip */}
          <div className="flex gap-3 text-xs font-medium text-muted-foreground bg-muted/40 rounded-lg px-3 py-2">
            <span className="text-foreground font-semibold">Same macros:</span>
            <span>{regenTarget?.targetCalories} kcal</span>
            <span>{regenTarget?.targetProtein}g P</span>
            <span>{regenTarget?.targetCarbs}g C</span>
            <span>{regenTarget?.targetFat}g F</span>
          </div>

          <div className="space-y-3 py-1">
            {/* Protein */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-semibold">Protein</Label>
                {regenProtein && (
                  <button
                    type="button"
                    onClick={() => setRegenProtein("")}
                    className="text-[11px] text-muted-foreground hover:text-destructive underline transition-colors"
                  >
                    Clear (let AI pick)
                  </button>
                )}
              </div>
              <Input
                placeholder="Clear to let AI choose…"
                value={regenProtein}
                onChange={(e) => setRegenProtein(e.target.value)}
                className="h-11"
              />
            </div>

            {/* Carbs */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-semibold">Carbs</Label>
                {regenCarbs && (
                  <button
                    type="button"
                    onClick={() => setRegenCarbs("")}
                    className="text-[11px] text-muted-foreground hover:text-destructive underline transition-colors"
                  >
                    Clear (let AI pick)
                  </button>
                )}
              </div>
              <Input
                placeholder="Clear to let AI choose…"
                value={regenCarbs}
                onChange={(e) => setRegenCarbs(e.target.value)}
                className="h-11"
              />
            </div>

            {/* Fats */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-semibold">Fats</Label>
                {regenFats && (
                  <button
                    type="button"
                    onClick={() => setRegenFats("")}
                    className="text-[11px] text-muted-foreground hover:text-destructive underline transition-colors"
                  >
                    Clear (let AI pick)
                  </button>
                )}
              </div>
              <Input
                placeholder="Clear to let AI choose…"
                value={regenFats}
                onChange={(e) => setRegenFats(e.target.value)}
                className="h-11"
              />
            </div>

            {/* Vegetables */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label className="text-sm font-semibold">Vegetables</Label>
                <span className="text-xs text-muted-foreground">{regenVeggies.filter(v => v.trim()).length}/{regenTarget?.vegCount ?? 0} slots</span>
              </div>
              {regenVeggies.map((veg, i) => (
                <Input
                  key={i}
                  placeholder="Clear to let AI choose…"
                  value={veg}
                  onChange={(e) => {
                    const updated = [...regenVeggies];
                    updated[i] = e.target.value;
                    setRegenVeggies(updated);
                  }}
                  className="h-10 text-sm"
                />
              ))}
            </div>
          </div>

          <DialogFooter className="gap-2">
            <Button variant="outline" className="flex-1" onClick={() => setRegenTarget(null)} disabled={isRegenerating}>
              Cancel
            </Button>
            <Button className="flex-1" onClick={handleRegenerate} disabled={isRegenerating}>
              {isRegenerating
                ? <><Loader2 className="w-4 h-4 animate-spin mr-2" />Building…</>
                : <><RefreshCcw className="w-4 h-4 mr-2" />Rebuild Meal</>
              }
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </AppLayout>
  );
}
