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
import { Utensils, RefreshCw, Loader2, ChevronDown, ChevronUp, Leaf, FlaskConical, RefreshCcw, Camera, CheckCircle2, AlertCircle, X, Scale, Settings } from "lucide-react";
import { useRef } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

interface PlanConfig {
  mealsPerDay: string;
  includeShakes: boolean;
  shakesPerDay: string;
  scoopsPerShake: string;
  dietStyle: string;
}

const DIET_STYLE_OPTIONS = [
  { value: "balanced",    label: "Balanced",     desc: "Variety of proteins, carbs & fats" },
  { value: "low_carb",    label: "Low Carb",      desc: "≤100g carbs · fat fills rest" },
  { value: "low_fat",     label: "Low Fat",       desc: "≤18% calories from fat" },
  { value: "ketogenic",   label: "Ketogenic",     desc: "~5% carbs · 70% fat" },
  { value: "plant_based", label: "Plant-Based",   desc: "No meat, dairy, or eggs" },
];

const DIET_STYLE_BADGES: Record<string, { bg: string; text: string }> = {
  balanced:    { bg: "bg-emerald-100", text: "text-emerald-700" },
  low_carb:    { bg: "bg-amber-100",   text: "text-amber-700"   },
  low_fat:     { bg: "bg-blue-100",    text: "text-blue-700"    },
  ketogenic:   { bg: "bg-purple-100",  text: "text-purple-700"  },
  plant_based: { bg: "bg-green-100",   text: "text-green-700"   },
};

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
  "celery","mushroom","carrot","beet","artichoke","brussels","squash","eggplant",
  "snap peas","radish","leek","chard","collard","mixed greens","mixed veg",
  "courgette","pak choi","watercress","endive","chicory","turnip","parsnip",
];

const FRUIT_KEYWORDS = [
  "apple","banana","berry","berries","strawberry","blueberry","raspberry","blackberry",
  "mango","pineapple","grape","orange","lemon","lime","watermelon","cantaloupe",
  "peach","plum","cherry","kiwi","papaya","fig","date","melon","pear","apricot",
  "grapefruit","pomegranate","tangerine","mandarin","passion fruit","guava","dragonfruit",
];

const SPICE_KEYWORDS = [
  "cinnamon","turmeric","ginger","cumin","paprika","oregano","basil","thyme",
  "rosemary","cayenne","cardamom","cloves","nutmeg","saffron","vanilla",
  "bay leaf","dill","mint","parsley","cilantro","coriander","allspice","sage",
  "tarragon","marjoram","black pepper","chili flake","curry powder","garam masala",
  "five spice","za'atar","sumac","fenugreek","mustard seed","star anise","fennel seed",
  "onion powder","garlic powder","smoked paprika","chipotle","harissa",
];

// Oils, nuts, seeds, and butters — always fat regardless of portion size / calories
const FAT_KEYWORDS = [
  "olive oil","extra virgin olive oil","coconut oil","mct oil","avocado oil",
  "sesame oil","flaxseed oil","walnut oil","canola oil","vegetable oil","ghee",
  "butter","heavy cream",
  "almond","almonds","walnut","walnuts","cashew","cashews","pecan","pecans",
  "macadamia","pistachio","pistachios","hazelnut","hazelnuts","peanut","peanuts",
  "brazil nut","brazil nuts","pine nut","pine nuts",
  "pumpkin seed","sunflower seed","chia seed","hemp seed","flaxseed","sesame seed",
  "pumpkin seeds","sunflower seeds","chia seeds","hemp seeds","flaxseeds","sesame seeds",
  "peanut butter","almond butter","cashew butter","tahini","sunflower butter",
  "avocado","dark chocolate","full-fat","whole milk","cheese","cream cheese","egg yolk",
];

type FoodCategory = "protein" | "carb" | "fat" | "veggie" | "fruit" | "spice";

/** Infer a food's macro role from name keywords first, then nutrient ratios. */
function guessCategory(food: any): FoodCategory {
  const name = (food.item ?? "").toLowerCase();
  if (SPICE_KEYWORDS.some(k => name.includes(k))) return "spice";
  if (FAT_KEYWORDS.some(k => name.includes(k))) return "fat";
  if (FRUIT_KEYWORDS.some(k => name.includes(k))) return "fruit";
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

interface ParsedIngredients {
  protein: string; carb: string; fat: string;
  veggies: string[]; fruits: string[]; spices: string[];
}

function parseMealIngredients(foods: any[]): ParsedIngredients {
  const result: ParsedIngredients = { protein: "", carb: "", fat: "", veggies: [], fruits: [], spices: [] };
  for (const f of foods) {
    const name = typeof f === "string" ? f : (f.item ?? "");
    const cat = guessCategory(typeof f === "string" ? { item: f, calories: 100 } : f);
    if      (cat === "protein" && !result.protein) result.protein = name;
    else if (cat === "carb"    && !result.carb)    result.carb    = name;
    else if (cat === "fat"     && !result.fat)     result.fat     = name;
    else if (cat === "veggie")  result.veggies.push(name);
    else if (cat === "fruit")   result.fruits.push(name);
    else if (cat === "spice")   result.spices.push(name);
  }
  // Always show at least 2 veggie slots
  while (result.veggies.length < 2) result.veggies.push("");
  return result;
}

const REMOVED = "__REMOVED__";

interface RegenerateState {
  mealIndex: number;
  mealName: string;
  mealTime: string;
  targetCalories: number;
  targetProtein: number;
  targetCarbs: number;
  targetFat: number;
}

function SwapSlot({
  label, value, originalValue, onChange, onRemove, onUndo,
}: {
  label: string; value: string; originalValue: string;
  onChange: (v: string) => void; onRemove: () => void; onUndo: () => void;
}) {
  if (value === REMOVED) {
    return (
      <div className="flex items-center justify-between bg-muted/50 border border-dashed border-muted-foreground/30 rounded-lg px-3 py-2.5">
        <span className="text-sm text-muted-foreground">
          <span className="font-medium">{label}</span>
          {originalValue && <> — <span className="line-through opacity-60">{originalValue}</span></>}
          <span className="ml-1 text-rose-500 font-medium">removed</span>
        </span>
        <button type="button" onClick={onUndo} className="text-xs text-primary font-semibold hover:underline ml-3 shrink-0">Undo</button>
      </div>
    );
  }
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <Label className="text-sm font-semibold">{label}</Label>
        <div className="flex gap-3 items-center">
          {value && (
            <button type="button" onClick={() => onChange("")} className="text-[11px] text-muted-foreground hover:text-foreground underline transition-colors">
              Clear (AI picks)
            </button>
          )}
          {originalValue && (
            <button type="button" onClick={onRemove} className="text-[11px] text-rose-500 hover:text-rose-700 font-semibold transition-colors">
              × Remove
            </button>
          )}
        </div>
      </div>
      <Input
        placeholder="Leave blank — AI will choose…"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-10 text-sm"
      />
    </div>
  );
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
  const [dietStyle, setDietStyle] = useState("balanced");
  const [activePlanConfig, setActivePlanConfig] = useState<PlanConfig | null>(null);
  const [showRebuildPanel, setShowRebuildPanel] = useState(false);

  // Meal eaten tracking — resets each new day
  const todayKey = new Date().toISOString().split("T")[0];
  const [eatenMeals, setEatenMeals] = useState<Set<number>>(() => {
    try {
      const stored = localStorage.getItem(`@av/eatenMeals_${todayKey}`);
      return stored ? new Set(JSON.parse(stored)) : new Set<number>();
    } catch { return new Set<number>(); }
  });

  const toggleEaten = (index: number) => {
    setEatenMeals(prev => {
      const next = new Set(prev);
      if (next.has(index)) next.delete(index); else next.add(index);
      localStorage.setItem(`@av/eatenMeals_${todayKey}`, JSON.stringify([...next]));
      return next;
    });
  };

  const suggestedScoops = profile ? suggestScoops(profile.sex, profile.weightLbs, profile.goal) : "1";

  const scanInputRef = useRef<HTMLInputElement>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [isRebalancing, setIsRebalancing] = useState(false);
  const [scanResult, setScanResult] = useState<any | null>(null);
  const [scanPreviewUrl, setScanPreviewUrl] = useState<string>("");
  const [replaceMealIndex, setReplaceMealIndex] = useState<string>("");

  const handleScanPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // Show preview immediately
    const reader = new FileReader();
    reader.onload = async (ev) => {
      const dataUrl = ev.target?.result as string;
      setScanPreviewUrl(dataUrl);
      setScanResult(null);
      setReplaceMealIndex("");
      setIsScanning(true);
      try {
        const res = await fetch("/api/ai/scan-food", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({ imageBase64: dataUrl }),
        });
        if (!res.ok) throw new Error("Scan failed");
        const data = await res.json();
        setScanResult(data);
      } catch {
        toast({ title: "Couldn't analyze photo", description: "Try a clearer photo with good lighting.", variant: "destructive" });
        setScanPreviewUrl("");
      } finally {
        setIsScanning(false);
      }
    };
    reader.readAsDataURL(file);
    // Reset input so same file can be re-selected
    e.target.value = "";
  };

  const handleReplaceMeal = async () => {
    if (!scanResult || replaceMealIndex === "" || !dailyMealPlan) return;
    const idx = parseInt(replaceMealIndex);
    const original = dailyMealPlan.meals[idx];

    // Build the scanned meal
    const scannedMeal = {
      ...original,
      calories: scanResult.totals.calories,
      protein: scanResult.totals.protein,
      carbs: scanResult.totals.carbs,
      fat: scanResult.totals.fat,
      foods: scanResult.items.map((item: any) => ({
        item: item.item,
        portion: item.portion,
        calories: item.calories,
        protein: item.protein,
        carbs: item.carbs,
        fat: item.fat,
      })),
      microbiomeTip: "Scanned meal — macros are AI-estimated from your photo.",
      isScanned: true,
    };

    // Immediately apply the scanned meal
    const updatedMeals = [...dailyMealPlan.meals];
    updatedMeals[idx] = scannedMeal;
    setDailyMealPlan({ ...dailyMealPlan, meals: updatedMeals });
    setScanResult(null);
    setScanPreviewUrl("");

    // Rebalance remaining meals if any exist
    const remainingIndices = updatedMeals.map((_, i) => i).filter(i => i !== idx);
    if (remainingIndices.length === 0) {
      // Last meal of the day — show end-of-day summary vs targets
      const dayTotals = updatedMeals.reduce(
        (acc, m) => ({
          calories: acc.calories + (m.calories || 0),
          protein: acc.protein + (m.protein || 0),
          carbs: acc.carbs + (m.carbs || 0),
          fat: acc.fat + (m.fat || 0),
        }),
        { calories: 0, protein: 0, carbs: 0, fat: 0 }
      );
      const targets = {
        calories: dailyMealPlan.calories ?? dailyMealPlan.totalCalories ?? 2000,
        protein: dailyMealPlan.protein ?? dailyMealPlan.totalProtein ?? 150,
      };
      const calDiff = dayTotals.calories - targets.calories;
      const protDiff = dayTotals.protein - targets.protein;
      const calLabel = calDiff > 0 ? `+${calDiff} kcal over` : `${Math.abs(calDiff)} kcal under`;
      const protLabel = protDiff > 0 ? `+${protDiff}g protein over` : `${Math.abs(protDiff)}g protein under`;
      const isOver = calDiff > 50;
      const isUnder = calDiff < -50;
      toast({
        title: isOver
          ? `Day complete — ${calLabel} target`
          : isUnder
          ? `Day complete — ${calLabel} target`
          : "Day complete — right on target!",
        description: isOver
          ? `You finished ${calLabel} and ${protLabel}. Balance it out tomorrow.`
          : isUnder
          ? `You finished ${calLabel} and ${protLabel}. Consider a small snack if you're hungry.`
          : `Great day — calories and protein landed right where they needed to be.`,
      });
      return;
    }

    setIsRebalancing(true);
    try {
      const dailyTargets = {
        calories: dailyMealPlan.calories ?? dailyMealPlan.totalCalories ?? nutritionPlan?.targetCalories ?? 2000,
        protein: dailyMealPlan.protein ?? dailyMealPlan.totalProtein ?? nutritionPlan?.targetProtein ?? 150,
        carbs: dailyMealPlan.carbs ?? dailyMealPlan.totalCarbs ?? nutritionPlan?.targetCarbs ?? 200,
        fat: dailyMealPlan.fat ?? dailyMealPlan.totalFat ?? nutritionPlan?.targetFat ?? 70,
      };

      const res = await fetch("/api/ai/rebalance-meals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          dailyTargets,
          lockedMeals: [scannedMeal],
          mealsToRebalance: remainingIndices.map(i => updatedMeals[i]),
          profile,
        }),
      });

      if (!res.ok) throw new Error("Rebalance failed");
      const data = await res.json();

      if (data.meals?.length === remainingIndices.length) {
        const rebalanced = [...updatedMeals];
        remainingIndices.forEach((mealIdx, i) => {
          rebalanced[mealIdx] = {
            ...updatedMeals[mealIdx],
            ...data.meals[i],
            isRebalanced: true,
          };
        });
        setDailyMealPlan(prev => ({ ...prev, meals: rebalanced }));
        toast({
          title: "Meals rebalanced",
          description: data.adjustmentNote || "Remaining meals adjusted to hit your daily targets.",
        });
      }
    } catch {
      toast({ title: `${original.name} updated`, description: "Couldn't rebalance — check remaining meals manually." });
    } finally {
      setIsRebalancing(false);
    }
  };

  const [regenTarget, setRegenTarget] = useState<RegenerateState | null>(null);
  const [regenProtein, setRegenProtein] = useState("");
  const [regenCarbs, setRegenCarbs] = useState("");
  const [regenFats, setRegenFats] = useState("");
  const [regenVeggies, setRegenVeggies] = useState<string[]>([]);
  const [regenFruits, setRegenFruits] = useState<string[]>([]);
  const [regenSpices, setRegenSpices] = useState<string[]>([]);
  const [removedItems, setRemovedItems] = useState<string[]>([]);
  const [slotOriginals, setSlotOriginals] = useState<Record<string, string>>({});
  const [isRegenerating, setIsRegenerating] = useState(false);

  const runGenerate = (cfg: PlanConfig) => {
    if (!profile) return;
    setIsGenerating(true);

    // If a check-in calorie adjustment was approved, use those targets instead of recalculating TDEE
    const hasOverride = !!(nutritionPlan as any)?.calorieOverride;
    const overrideMacros = hasOverride ? {
      customCalories: (nutritionPlan as any).calories,
      customProtein:  (nutritionPlan as any).protein,
      customCarbs:    (nutritionPlan as any).carbs,
      customFat:      (nutritionPlan as any).fat,
    } : {};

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
        dietStyle: cfg.dietStyle,
        ...overrideMacros,
      } as any
    }, {
      onSuccess: (data) => {
        // Preserve the override flag so subsequent regenerations also respect it
        setNutritionPlan({ ...data, ...(hasOverride ? { calorieOverride: true } : {}) });
        setDailyMealPlan(data);
        setActivePlanConfig(cfg);
        setIsGenerating(false);
        if (hasOverride) {
          toast({ title: "Meal plan updated", description: `Meals rebuilt around your adjusted ${(nutritionPlan as any).calories} kcal target.` });
        }
      },
      onError: () => {
        toast({ title: "Failed to generate nutrition plan", variant: "destructive" });
        setIsGenerating(false);
      }
    });
  };

  const handleGenerate = () => {
    const cfg = { mealsPerDay, includeShakes, shakesPerDay, scoopsPerShake, dietStyle };
    runGenerate(cfg);
  };

  const handleResetOverride = () => {
    const plan = { ...(nutritionPlan as any) };
    delete plan.calorieOverride;
    const tdee = plan.tdee ?? 0;
    const deficit = plan.deficit ?? 0;
    plan.calories = tdee + deficit;
    setNutritionPlan(plan);
    toast({ title: "Calorie target reset", description: `Restored to your original ${plan.calories} kcal target.` });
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
    const parsed = parseMealIngredients(foods);
    setRegenProtein(parsed.protein);
    setRegenCarbs(parsed.carb);
    setRegenFats(parsed.fat);
    setRegenVeggies(parsed.veggies);
    setRegenFruits(parsed.fruits);
    setRegenSpices(parsed.spices);
    setRemovedItems([]);
    const origMap: Record<string, string> = {
      protein: parsed.protein,
      carbs: parsed.carb,
      fats: parsed.fat,
    };
    parsed.veggies.forEach((v, i) => { origMap[`veggie-${i}`] = v; });
    parsed.fruits.forEach((v, i) => { origMap[`fruit-${i}`] = v; });
    parsed.spices.forEach((v, i) => { origMap[`spice-${i}`] = v; });
    setSlotOriginals(origMap);
    setRegenTarget({
      mealIndex: index,
      mealName: meal.name,
      mealTime: meal.time,
      targetCalories: meal.calories,
      targetProtein: meal.protein,
      targetCarbs: meal.carbs,
      targetFat: meal.fat,
    });
  };

  const handleRegenerate = async () => {
    if (!regenTarget || !profile) return;
    setIsRegenerating(true);
    const clean = (v: string) => (v && v !== REMOVED) ? v.trim() || undefined : undefined;
    const cleanArr = (arr: string[]) => arr.filter(v => v && v !== REMOVED).map(v => v.trim()).filter(Boolean);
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
          preferredProtein: clean(regenProtein),
          preferredCarbs: clean(regenCarbs),
          preferredFats: clean(regenFats),
          preferredVegetables: cleanArr(regenVeggies),
          preferredFruits: cleanArr(regenFruits),
          preferredSpices: cleanArr(regenSpices),
          removedItems,
          goal: profile.goal,
        }),
      });
      if (!res.ok) throw new Error("Failed");
      const newMeal = await res.json();
      const updatedMeals = [...dailyMealPlan.meals];
      updatedMeals[regenTarget.mealIndex] = { ...newMeal, isShake: false };
      setDailyMealPlan({ ...dailyMealPlan, meals: updatedMeals });
      setRegenTarget(null);
      const mainIngredient = clean(regenProtein) ?? clean(regenCarbs) ?? "your preferences";
      toast({ title: `${regenTarget.mealName} rebuilt`, description: `Built around ${mainIngredient}` });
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

              <div className="space-y-2">
                <Label className="text-sm font-medium">Diet Style</Label>
                <div className="space-y-1.5">
                  {DIET_STYLE_OPTIONS.map(opt => {
                    const badge = DIET_STYLE_BADGES[opt.value];
                    const isSelected = dietStyle === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setDietStyle(opt.value)}
                        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border-2 text-left transition-all ${
                          isSelected ? "border-primary bg-primary/5" : "border-border bg-white hover:border-primary/30"
                        }`}
                      >
                        <div>
                          <span className="text-sm font-semibold">{opt.label}</span>
                          <span className="text-xs text-muted-foreground ml-2">{opt.desc}</span>
                        </div>
                        {isSelected && (
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-full shrink-0 ${badge.bg} ${badge.text}`}>✓</span>
                        )}
                      </button>
                    );
                  })}
                </div>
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

              {(nutritionPlan as any)?.calorieOverride && (
                <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 space-y-2">
                  <div className="flex items-start gap-2.5">
                    <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs font-semibold text-amber-800">Check-In Adjustment Active</p>
                      <p className="text-xs text-amber-700 mt-0.5">
                        Your calorie target was adjusted to <strong>{(nutritionPlan as any).calories} kcal</strong> from your weekly check-in. Generating will rebuild your meals around this target.
                      </p>
                    </div>
                  </div>
                  <button
                    className="text-xs text-amber-700 underline w-full text-center"
                    onClick={handleResetOverride}
                  >
                    Reset to original calories ({((nutritionPlan as any).tdee ?? 0) + ((nutritionPlan as any).deficit ?? 0)} kcal)
                  </button>
                </div>
              )}

              <Button
                className="w-full h-12 text-lg font-semibold shadow-md"
                onClick={handleGenerate}
                disabled={isGenerating}
              >
                {isGenerating ? (
                  <><Loader2 className="w-5 h-5 animate-spin mr-2" /> Building your plan…</>
                ) : (nutritionPlan as any)?.calorieOverride ? (
                  <><RefreshCw className="w-5 h-5 mr-2" /> Rebuild at {(nutritionPlan as any).calories} kcal</>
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
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" onClick={() => setShowRebuildPanel(v => !v)} title="Rebuild plan settings">
              <Settings className="w-4 h-4" />
            </Button>
            <Button variant="outline" size="icon" onClick={handleRefreshMeals} disabled={isRefreshing} title="Refresh daily meals">
              {isRefreshing ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
            </Button>
          </div>
        </div>

        {/* Collapsible rebuild settings panel */}
        {showRebuildPanel && (
          <Card className="border-2 border-primary/20">
            <CardContent className="p-5 space-y-5">
              <div className="flex items-center justify-between">
                <p className="font-semibold text-sm">Rebuild Plan Settings</p>
                <button onClick={() => setShowRebuildPanel(false)} className="text-muted-foreground hover:text-foreground">
                  <X className="w-4 h-4" />
                </button>
              </div>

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

              <div className="space-y-2">
                <Label className="text-sm font-medium">Diet Style</Label>
                <div className="space-y-1.5">
                  {DIET_STYLE_OPTIONS.map(opt => {
                    const badge = DIET_STYLE_BADGES[opt.value];
                    const isSelected = dietStyle === opt.value;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => setDietStyle(opt.value)}
                        className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl border-2 text-left transition-all ${
                          isSelected ? "border-primary bg-primary/5" : "border-border bg-white hover:border-primary/30"
                        }`}
                      >
                        <div>
                          <span className="text-sm font-semibold">{opt.label}</span>
                          <span className="text-xs text-muted-foreground ml-2">{opt.desc}</span>
                        </div>
                        {isSelected && (
                          <span className={`text-xs font-bold px-2 py-0.5 rounded-full shrink-0 ${badge.bg} ${badge.text}`}>✓</span>
                        )}
                      </button>
                    );
                  })}
                </div>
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
                      <Label className="text-sm">Scoops Per Shake</Label>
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

              {profile?.customCalories && (
                <div className="pt-1 border-t border-border">
                  <Link href="/custom-macros">
                    <Button variant="ghost" size="sm" className="w-full text-muted-foreground text-xs">
                      Using custom macros · Edit
                    </Button>
                  </Link>
                </div>
              )}

              <Button
                className="w-full h-12 font-semibold"
                onClick={() => { setShowRebuildPanel(false); handleGenerate(); }}
                disabled={isGenerating}
              >
                {isGenerating
                  ? <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Building your plan…</>
                  : <><Utensils className="w-4 h-4 mr-2" />
                    {(nutritionPlan as any)?.calorieOverride
                      ? `Rebuild at ${(nutritionPlan as any).calories} kcal`
                      : "Rebuild My Plan"}
                  </>
                }
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Check-in override banner — visible even when a plan already exists */}
        {(nutritionPlan as any)?.calorieOverride && (
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 space-y-2">
            <div className="flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-semibold text-amber-800">Check-In Adjustment Active</p>
                <p className="text-xs text-amber-700 mt-0.5">
                  Your calorie target was adjusted to <strong>{(nutritionPlan as any).calories} kcal</strong> from your weekly check-in. Tap below to rebuild your meals around this target.
                </p>
              </div>
            </div>
            <Button
              className="w-full h-10 text-sm font-semibold"
              onClick={handleGenerate}
              disabled={isGenerating}
            >
              {isGenerating
                ? <><Loader2 className="w-4 h-4 animate-spin mr-2" /> Building…</>
                : <><RefreshCw className="w-4 h-4 mr-2" /> Rebuild at {(nutritionPlan as any).calories} kcal</>
              }
            </Button>
            <button
              className="text-xs text-amber-700 underline w-full text-center"
              onClick={handleResetOverride}
            >
              Reset to original calories ({((nutritionPlan as any).tdee ?? 0) + ((nutritionPlan as any).deficit ?? 0)} kcal)
            </button>
          </div>
        )}

        {/* Macro progress — actual eaten vs daily target */}
        {(() => {
          const tCal  = dailyMealPlan.calories    ?? dailyMealPlan.totalCalories  ?? 0;
          const tPro  = dailyMealPlan.protein     ?? dailyMealPlan.totalProtein   ?? 0;
          const tCarb = dailyMealPlan.carbs       ?? dailyMealPlan.totalCarbs     ?? 0;
          const tFat  = dailyMealPlan.fat         ?? dailyMealPlan.totalFat       ?? 0;
          const aCal  = dailyMealPlan.meals.reduce((s: number, m: any, i: number) => eatenMeals.has(i) ? s + (m.calories ?? 0) : s, 0);
          const aPro  = dailyMealPlan.meals.reduce((s: number, m: any, i: number) => eatenMeals.has(i) ? s + (m.protein  ?? 0) : s, 0);
          const aCarb = dailyMealPlan.meals.reduce((s: number, m: any, i: number) => eatenMeals.has(i) ? s + (m.carbs    ?? 0) : s, 0);
          const aFat  = dailyMealPlan.meals.reduce((s: number, m: any, i: number) => eatenMeals.has(i) ? s + (m.fat      ?? 0) : s, 0);
          const pct   = (a: number, t: number) => Math.min(100, t > 0 ? Math.round(a / t * 100) : 0);
          const rows = [
            { label: "Calories", actual: aCal,  target: tCal,  unit: "kcal", color: "bg-primary" },
            { label: "Protein",  actual: aPro,  target: tPro,  unit: "g",    color: "bg-blue-500" },
            { label: "Carbs",    actual: aCarb, target: tCarb, unit: "g",    color: "bg-amber-400" },
            { label: "Fat",      actual: aFat,  target: tFat,  unit: "g",    color: "bg-rose-400" },
          ];
          return (
            <Card>
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Daily Progress</p>
                  {activePlanConfig?.dietStyle && activePlanConfig.dietStyle !== "balanced" && (() => {
                    const b = DIET_STYLE_BADGES[activePlanConfig.dietStyle] ?? DIET_STYLE_BADGES.balanced;
                    const label = DIET_STYLE_OPTIONS.find(o => o.value === activePlanConfig.dietStyle)?.label ?? activePlanConfig.dietStyle;
                    return <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${b.bg} ${b.text}`}>{label}</span>;
                  })()}
                </div>
                {rows.map(({ label, actual, target, unit, color }) => (
                  <div key={label} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium">{label}</span>
                      <span className="text-muted-foreground">{actual}{unit} <span className="text-foreground font-semibold">/ {target}{unit}</span></span>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all duration-500 ${color}`} style={{ width: `${pct(actual, target)}%` }} />
                    </div>
                  </div>
                ))}
                {eatenMeals.size === 0 && (
                  <p className="text-[11px] text-muted-foreground text-center pt-1">Tap <strong>✓ Eaten</strong> on each meal as you finish it</p>
                )}
              </CardContent>
            </Card>
          );
        })()}

        {/* Scan Your Plate */}
        <div>
          <input
            ref={scanInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            className="hidden"
            onChange={handleScanPhoto}
          />
          <button
            onClick={() => scanInputRef.current?.click()}
            disabled={isScanning}
            className="w-full flex items-center justify-center gap-2.5 h-12 rounded-xl border-2 border-dashed border-primary/40 bg-primary/5 text-primary hover:bg-primary/10 active:scale-95 transition-all text-sm font-semibold disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {isScanning ? (
              <><Loader2 className="w-4 h-4 animate-spin" /> Analyzing your plate…</>
            ) : (
              <><Camera className="w-4 h-4" /> Scan Your Plate</>
            )}
          </button>
        </div>

        {/* Scan result card */}
        {(scanPreviewUrl && (isScanning || scanResult)) && (
          <Card className="overflow-hidden border-primary/20">
            <div className="flex items-start gap-3 p-4 border-b border-border/50">
              <img src={scanPreviewUrl} alt="Scanned meal" className="w-16 h-16 rounded-lg object-cover shrink-0" />
              <div className="flex-1 min-w-0">
                {isScanning ? (
                  <div className="space-y-1.5 pt-1">
                    <div className="h-3 bg-muted rounded animate-pulse w-3/4" />
                    <div className="h-3 bg-muted rounded animate-pulse w-1/2" />
                    <div className="h-3 bg-muted rounded animate-pulse w-2/3" />
                  </div>
                ) : scanResult ? (
                  <>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-semibold text-sm">AI Nutrition Estimate</h3>
                      <div className={`flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                        scanResult.confidence === "high" ? "bg-green-100 text-green-700" :
                        scanResult.confidence === "medium" ? "bg-amber-100 text-amber-700" :
                        "bg-rose-100 text-rose-600"
                      }`}>
                        {scanResult.confidence === "high" ? <CheckCircle2 className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
                        {scanResult.confidence} confidence
                      </div>
                    </div>
                    <div className="flex gap-3 mt-1.5 text-xs">
                      <span className="font-bold text-primary">{scanResult.totals.calories} kcal</span>
                      <span className="text-muted-foreground">{scanResult.totals.protein}g pro</span>
                      <span className="text-muted-foreground">{scanResult.totals.carbs}g carbs</span>
                      <span className="text-muted-foreground">{scanResult.totals.fat}g fat</span>
                    </div>
                    {scanResult.notes && (
                      <p className="text-[11px] text-muted-foreground mt-1 leading-snug">{scanResult.notes}</p>
                    )}
                  </>
                ) : null}
              </div>
              <button
                onClick={() => { setScanResult(null); setScanPreviewUrl(""); }}
                className="text-muted-foreground hover:text-foreground mt-0.5"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {scanResult && (
              <>
                {/* Food items breakdown */}
                <div className="px-4 py-3 space-y-2 max-h-52 overflow-y-auto">
                  {scanResult.items?.map((item: any, i: number) => (
                    <div key={i} className="flex items-baseline justify-between gap-2 text-sm">
                      <div className="flex-1 min-w-0">
                        <span className="font-medium truncate">{item.item}</span>
                        <span className="text-muted-foreground text-xs ml-1.5">{item.portion}</span>
                      </div>
                      <div className="flex gap-2 text-xs text-muted-foreground shrink-0">
                        <span className="font-semibold text-foreground">{item.calories} cal</span>
                        <span>{item.protein}p</span>
                        <span>{item.carbs}c</span>
                        <span>{item.fat}f</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Replace meal action */}
                <div className="px-4 pb-4 pt-2 border-t border-border/50 space-y-2">
                  <p className="text-xs text-muted-foreground font-medium">Replace a meal with this scan:</p>
                  <div className="flex gap-2">
                    <Select value={replaceMealIndex} onValueChange={setReplaceMealIndex}>
                      <SelectTrigger className="h-9 flex-1 text-sm">
                        <SelectValue placeholder="Pick a meal…" />
                      </SelectTrigger>
                      <SelectContent>
                        {dailyMealPlan.meals.map((m: any, i: number) => (
                          <SelectItem key={i} value={String(i)}>{m.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Button
                      size="sm"
                      className="h-9 px-4 shrink-0"
                      disabled={replaceMealIndex === "" || isRebalancing}
                      onClick={handleReplaceMeal}
                    >
                      {isRebalancing
                        ? <><Loader2 className="w-3 h-3 animate-spin mr-1" />Rebalancing…</>
                        : "Sub It"
                      }
                    </Button>
                  </div>
                </div>
              </>
            )}
          </Card>
        )}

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
                  <div className="flex items-center space-x-3 flex-1 min-w-0">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold shrink-0 transition-colors ${
                      eatenMeals.has(index) ? "bg-green-100 text-green-700" : "bg-primary/10 text-primary"
                    }`}>
                      {eatenMeals.has(index) ? <CheckCircle2 className="w-5 h-5" /> : index + 1}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h3 className={`font-semibold ${eatenMeals.has(index) ? "text-muted-foreground line-through" : ""}`}>{meal.name}</h3>
                        {isShakeMeal && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold bg-violet-100 text-violet-600 px-1.5 py-0.5 rounded-full">
                            <FlaskConical className="w-2.5 h-2.5" /> ISO
                          </span>
                        )}
                        {meal.isScanned && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold bg-cyan-100 text-cyan-700 px-1.5 py-0.5 rounded-full">
                            <Camera className="w-2.5 h-2.5" /> Scanned
                          </span>
                        )}
                        {meal.isRebalanced && (
                          <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded-full">
                            <Scale className="w-2.5 h-2.5" /> Rebalanced
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-muted-foreground">{meal.time} &bull; {meal.calories} kcal</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); toggleEaten(index); }}
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-full border transition-all ${
                        eatenMeals.has(index)
                          ? "bg-green-100 text-green-700 border-green-200"
                          : "bg-white text-muted-foreground border-border hover:border-green-300 hover:text-green-600"
                      }`}
                    >
                      {eatenMeals.has(index) ? "✓ Eaten" : "Mark Eaten"}
                    </button>
                    {isExpanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />}
                  </div>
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

          <div className="bg-primary/5 border border-primary/20 rounded-lg px-3 py-2.5 text-xs text-muted-foreground leading-relaxed">
            <span className="font-semibold text-foreground">Pre-filled with what's in this meal.</span>{" "}
            Edit to swap, clear to let AI pick, or tap × Remove to exclude it entirely.
          </div>

          <div className="flex gap-3 text-xs font-medium text-muted-foreground bg-muted/40 rounded-lg px-3 py-2">
            <span className="text-foreground font-semibold">Same macros:</span>
            <span>{regenTarget?.targetCalories} kcal</span>
            <span>{regenTarget?.targetProtein}g P</span>
            <span>{regenTarget?.targetCarbs}g C</span>
            <span>{regenTarget?.targetFat}g F</span>
          </div>

          <div className="space-y-3 py-1 max-h-[55vh] overflow-y-auto pr-0.5">
            {/* Protein / Carbs / Fats */}
            <SwapSlot
              label="Protein" value={regenProtein} originalValue={slotOriginals.protein ?? ""}
              onChange={setRegenProtein}
              onRemove={() => { if (regenProtein && regenProtein !== REMOVED) setRemovedItems(r => [...r, regenProtein]); setRegenProtein(REMOVED); }}
              onUndo={() => { setRemovedItems(r => r.filter(x => x !== slotOriginals.protein)); setRegenProtein(slotOriginals.protein ?? ""); }}
            />
            <SwapSlot
              label="Carbs" value={regenCarbs} originalValue={slotOriginals.carbs ?? ""}
              onChange={setRegenCarbs}
              onRemove={() => { if (regenCarbs && regenCarbs !== REMOVED) setRemovedItems(r => [...r, regenCarbs]); setRegenCarbs(REMOVED); }}
              onUndo={() => { setRemovedItems(r => r.filter(x => x !== slotOriginals.carbs)); setRegenCarbs(slotOriginals.carbs ?? ""); }}
            />
            <SwapSlot
              label="Fats" value={regenFats} originalValue={slotOriginals.fats ?? ""}
              onChange={setRegenFats}
              onRemove={() => { if (regenFats && regenFats !== REMOVED) setRemovedItems(r => [...r, regenFats]); setRegenFats(REMOVED); }}
              onUndo={() => { setRemovedItems(r => r.filter(x => x !== slotOriginals.fats)); setRegenFats(slotOriginals.fats ?? ""); }}
            />

            {/* Fruits */}
            {regenFruits.length > 0 && (
              <div className="space-y-2 pt-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Fruit</p>
                {regenFruits.map((fruit, i) => (
                  <SwapSlot
                    key={`fruit-${i}`}
                    label={regenFruits.length > 1 ? `Fruit ${i + 1}` : "Fruit"}
                    value={fruit}
                    originalValue={slotOriginals[`fruit-${i}`] ?? ""}
                    onChange={(val) => { const u = [...regenFruits]; u[i] = val; setRegenFruits(u); }}
                    onRemove={() => {
                      const orig = slotOriginals[`fruit-${i}`] ?? fruit;
                      if (orig && fruit !== REMOVED) setRemovedItems(r => [...r, orig]);
                      const u = [...regenFruits]; u[i] = REMOVED; setRegenFruits(u);
                    }}
                    onUndo={() => {
                      const orig = slotOriginals[`fruit-${i}`] ?? "";
                      setRemovedItems(r => r.filter(x => x !== orig));
                      const u = [...regenFruits]; u[i] = orig; setRegenFruits(u);
                    }}
                  />
                ))}
              </div>
            )}

            {/* Vegetables */}
            <div className="space-y-2 pt-1">
              <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Vegetables</p>
              {regenVeggies.map((veg, i) => (
                <SwapSlot
                  key={`veg-${i}`}
                  label={regenVeggies.length > 1 ? `Vegetable ${i + 1}` : "Vegetable"}
                  value={veg}
                  originalValue={slotOriginals[`veggie-${i}`] ?? ""}
                  onChange={(val) => { const u = [...regenVeggies]; u[i] = val; setRegenVeggies(u); }}
                  onRemove={() => {
                    const orig = slotOriginals[`veggie-${i}`] ?? veg;
                    if (orig && veg !== REMOVED) setRemovedItems(r => [...r, orig]);
                    const u = [...regenVeggies]; u[i] = REMOVED; setRegenVeggies(u);
                  }}
                  onUndo={() => {
                    const orig = slotOriginals[`veggie-${i}`] ?? "";
                    setRemovedItems(r => r.filter(x => x !== orig));
                    const u = [...regenVeggies]; u[i] = orig; setRegenVeggies(u);
                  }}
                />
              ))}
            </div>

            {/* Spices */}
            {regenSpices.length > 0 && (
              <div className="space-y-2 pt-1">
                <p className="text-[10px] font-bold uppercase tracking-wider text-muted-foreground">Spices & Herbs</p>
                {regenSpices.map((spice, i) => (
                  <SwapSlot
                    key={`spice-${i}`}
                    label={regenSpices.length > 1 ? `Spice ${i + 1}` : "Spice / Herb"}
                    value={spice}
                    originalValue={slotOriginals[`spice-${i}`] ?? ""}
                    onChange={(val) => { const u = [...regenSpices]; u[i] = val; setRegenSpices(u); }}
                    onRemove={() => {
                      const orig = slotOriginals[`spice-${i}`] ?? spice;
                      if (orig && spice !== REMOVED) setRemovedItems(r => [...r, orig]);
                      const u = [...regenSpices]; u[i] = REMOVED; setRegenSpices(u);
                    }}
                    onUndo={() => {
                      const orig = slotOriginals[`spice-${i}`] ?? "";
                      setRemovedItems(r => r.filter(x => x !== orig));
                      const u = [...regenSpices]; u[i] = orig; setRegenSpices(u);
                    }}
                  />
                ))}
              </div>
            )}

            {/* Removed summary pill */}
            {removedItems.length > 0 && (
              <div className="bg-rose-50 border border-rose-100 rounded-lg px-3 py-2 text-xs text-rose-600">
                <span className="font-semibold">Removed: </span>{removedItems.join(", ")}
                <span className="block mt-0.5 text-rose-400">Remaining foods will increase in portion to hit the same targets.</span>
              </div>
            )}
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
