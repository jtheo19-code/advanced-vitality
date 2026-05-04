import React from "react";
import { Link } from "wouter";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAppContext } from "@/context/AppContext";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dumbbell, Utensils, Droplets, Activity, FileText, Users, ArrowRight, TrendingDown, TrendingUp, Minus } from "lucide-react";
import brand from "@/brand.config";

const GOAL_LABELS: Record<string, string> = {
  lose_fat: "Lose Fat",
  build_muscle: "Build Muscle",
  maintain: "Maintain",
  recomp: "Body Recomposition",
};

export default function Home() {
  const { state } = useAppContext();
  const { profile, activeWorkout, dailyMealPlan, weightEntries } = state;

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return "Good morning";
    if (hour < 18) return "Good afternoon";
    return "Good evening";
  };

  const quickActions = [
    { name: "Supplements", icon: Droplets, href: "/supplements", color: "bg-blue-50 text-blue-500" },
    { name: "Lab Analysis", icon: FileText, href: "/labs", color: "bg-purple-50 text-purple-500" },
    { name: "Cardio Plan", icon: Activity, href: "/cardio", color: "bg-rose-50 text-rose-500" },
    { name: "Community", icon: Users, href: "/community", color: "bg-orange-50 text-orange-500" },
  ];

  return (
    <AppLayout>
      <div className="px-6 py-8 space-y-8 animate-in fade-in duration-300">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-muted-foreground">{getGreeting()},</p>
            <h1 className="text-3xl font-bold tracking-tight">{profile?.name || "Athlete"}</h1>
          </div>
          <img
            src={`${import.meta.env.BASE_URL}${brand.logoFile}`}
            alt={brand.appName}
            className="w-28 h-28 object-contain"
          />
        </div>

        <div className="space-y-4">
          <h2 className="text-lg font-semibold tracking-tight">Today's Targets</h2>
          <div className="grid grid-cols-2 gap-4">
            <Card className="shadow-sm">
              <CardContent className="p-4 space-y-1">
                <div className="flex items-center text-muted-foreground mb-2">
                  <Utensils className="w-4 h-4 mr-2 text-primary" />
                  <span className="text-xs font-medium uppercase tracking-wider">Nutrition</span>
                </div>
                {dailyMealPlan ? (
                  <>
                    <p className="text-2xl font-bold">{dailyMealPlan.calories ?? dailyMealPlan.totalCalories}</p>
                    <p className="text-sm text-muted-foreground">{dailyMealPlan.protein ?? dailyMealPlan.totalProtein}g pro · {dailyMealPlan.carbs ?? dailyMealPlan.totalCarbs}g carbs · {dailyMealPlan.fat ?? dailyMealPlan.totalFat}g fat</p>
                  </>
                ) : (
                  <>
                    <p className="text-lg font-semibold text-muted-foreground">Not set</p>
                    <Link href="/nutrition">
                      <Button variant="link" size="sm" className="px-0 h-auto text-primary">Setup Plan</Button>
                    </Link>
                  </>
                )}
              </CardContent>
            </Card>
            
            <Card className="shadow-sm">
              <CardContent className="p-4 space-y-1">
                <div className="flex items-center text-muted-foreground mb-2">
                  <Dumbbell className="w-4 h-4 mr-2 text-accent" />
                  <span className="text-xs font-medium uppercase tracking-wider">Training</span>
                </div>
                {activeWorkout ? (
                  <>
                    <p className="text-sm font-medium line-clamp-1">{activeWorkout.name}</p>
                    <p className="text-xs text-muted-foreground">{activeWorkout.daysPerWeek} days/week</p>
                  </>
                ) : (
                  <>
                    <p className="text-lg font-semibold text-muted-foreground">Not set</p>
                    <Link href="/workouts">
                      <Button variant="link" size="sm" className="px-0 h-auto text-accent">Generate</Button>
                    </Link>
                  </>
                )}
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Goal Progress Tracker */}
        {profile && weightEntries.length >= 1 && (() => {
          const sorted = [...weightEntries].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
          const startW = sorted[0].weightLbs;
          const currentW = sorted[sorted.length - 1].weightLbs;
          const change = currentW - startW;
          const isLoseFat = profile.goal === "lose_fat" || profile.goal === "recomp";
          const isBuild = profile.goal === "build_muscle";
          const isPositive = isLoseFat ? change < 0 : isBuild ? change > 0 : Math.abs(change) < 2;
          const isNeutral = profile.goal === "maintain" || profile.goal === "recomp";

          // Implied target: 10% loss for lose_fat, 5% gain for build_muscle
          const targetChange = isLoseFat ? startW * -0.10 : isBuild ? startW * 0.05 : 0;
          const progress = targetChange !== 0
            ? Math.min(100, Math.max(0, Math.round(Math.abs(change) / Math.abs(targetChange) * 100)))
            : Math.max(0, Math.min(100, 100 - Math.round(Math.abs(change) / 5 * 100)));

          const TrendIcon = isLoseFat ? TrendingDown : isBuild ? TrendingUp : Minus;
          const progressColor = isPositive ? "bg-accent" : isNeutral ? "bg-primary" : "bg-rose-400";
          const changeLabel = change === 0 ? "No change yet" : `${change > 0 ? "+" : ""}${change.toFixed(1)} lbs since start`;
          const statusLabel = isPositive ? "On track" : isNeutral ? "Stable" : "Check in";

          return (
            <div className="space-y-3">
              <h2 className="text-lg font-semibold tracking-tight">Goal Progress</h2>
              <Link href="/progress">
                <Card className="hover:bg-gray-50/50 transition-colors cursor-pointer">
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${isPositive ? "bg-accent/10" : isNeutral ? "bg-primary/10" : "bg-rose-50"}`}>
                          <TrendIcon className={`w-4 h-4 ${isPositive ? "text-accent" : isNeutral ? "text-primary" : "text-rose-500"}`} />
                        </div>
                        <div>
                          <p className="text-sm font-semibold">{GOAL_LABELS[profile.goal]}</p>
                          <p className="text-xs text-muted-foreground">{changeLabel}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold">{currentW.toFixed(1)}</p>
                        <p className="text-xs text-muted-foreground">lbs now</p>
                      </div>
                    </div>
                    {targetChange !== 0 && (
                      <>
                        <div className="h-2 bg-muted rounded-full overflow-hidden">
                          <div className={`h-full rounded-full transition-all duration-700 ${progressColor}`} style={{ width: `${progress}%` }} />
                        </div>
                        <div className="flex justify-between text-[11px] text-muted-foreground">
                          <span>Start: {startW.toFixed(1)} lbs</span>
                          <span className={`font-semibold ${isPositive ? "text-accent" : "text-muted-foreground"}`}>{statusLabel} · {progress}%</span>
                          <span>Target: {(startW + targetChange).toFixed(1)} lbs</span>
                        </div>
                      </>
                    )}
                  </CardContent>
                </Card>
              </Link>
            </div>
          );
        })()}

        <div className="space-y-4">
          <h2 className="text-lg font-semibold tracking-tight">Quick Actions</h2>
          <div className="grid grid-cols-4 gap-4">
            {quickActions.map((action) => {
              const Icon = action.icon;
              return (
                <Link key={action.name} href={action.href}>
                  <div className="flex flex-col items-center space-y-2 cursor-pointer group">
                    <div className={`w-14 h-14 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-105 ${action.color}`}>
                      <Icon className="w-6 h-6" />
                    </div>
                    <span className="text-[11px] font-medium text-center leading-tight">{action.name}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {activeWorkout && (
          <Card className="bg-primary text-primary-foreground border-transparent shadow-md overflow-hidden relative">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Dumbbell className="w-24 h-24" />
            </div>
            <CardContent className="p-6 relative z-10 space-y-4">
              <div>
                <p className="text-primary-foreground/80 text-sm font-medium mb-1">Active Program</p>
                <h3 className="text-xl font-bold">{activeWorkout.name}</h3>
              </div>
              <Link href="/workouts">
                <Button variant="secondary" className="w-full h-12 bg-white text-primary hover:bg-white/90">
                  View Workout
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        )}
      </div>
    </AppLayout>
  );
}