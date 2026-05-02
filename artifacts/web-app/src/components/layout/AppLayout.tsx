import React from "react";
import { Link, useLocation } from "wouter";
import { Home, Dumbbell, Activity, Utensils, TrendingUp, MoreHorizontal } from "lucide-react";
import brand from "@/brand.config";

const tabs = [
  { name: "Home", href: "/home", icon: Home },
  { name: "Workouts", href: "/workouts", icon: Dumbbell },
  { name: "Cardio", href: "/cardio", icon: Activity },
  { name: "Nutrition", href: "/nutrition", icon: Utensils },
  { name: "Progress", href: "/progress", icon: TrendingUp },
  { name: "More", href: "/more", icon: MoreHorizontal },
];

export function BottomNav() {
  const [location] = useLocation();
  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border md:hidden" style={{ paddingBottom: "env(safe-area-inset-bottom)" }}>
      <div className="flex items-center justify-around h-16">
        {tabs.map((tab) => {
          const isActive = location.startsWith(tab.href);
          const Icon = tab.icon;
          return (
            <Link key={tab.href} href={tab.href} className="flex-1 h-full">
              <div className={`flex flex-col items-center justify-center h-full space-y-1 transition-colors ${isActive ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}>
                <Icon className={`w-5 h-5 ${isActive ? "fill-primary/20" : ""}`} strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-[10px] font-medium">{tab.name}</span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export function Sidebar() {
  const [location] = useLocation();
  return (
    <aside className="hidden md:flex fixed left-0 top-0 bottom-0 w-56 flex-col bg-card border-r border-border z-40">
      <div className="flex items-center gap-2.5 px-5 h-16 border-b border-border shrink-0">
        <img src={`${import.meta.env.BASE_URL}${brand.logoFile}`} alt={brand.appName} className="w-8 h-8 rounded-lg object-contain" />
        <span className="font-semibold text-sm leading-tight text-foreground">{brand.appName.split(" ")[0]}<br />{brand.appName.split(" ").slice(1).join(" ")}</span>
      </div>
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        {tabs.map((tab) => {
          const isActive = location.startsWith(tab.href);
          const Icon = tab.icon;
          return (
            <Link key={tab.href} href={tab.href}>
              <div className={`flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors cursor-pointer ${isActive ? "bg-primary/10 text-primary font-semibold" : "text-muted-foreground hover:bg-muted hover:text-foreground"}`}>
                <Icon className={`w-5 h-5 shrink-0 ${isActive ? "fill-primary/20" : ""}`} strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-sm">{tab.name}</span>
              </div>
            </Link>
          );
        })}
      </nav>
      <div className="px-5 py-4 border-t border-border shrink-0">
        <p className="text-[10px] text-muted-foreground leading-snug">{brand.poweredBy}</p>
      </div>
    </aside>
  );
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-[100dvh] bg-background">
      <Sidebar />
      <div className="flex flex-col flex-1 md:ml-56 min-h-[100dvh]">
        <main className="flex-1 pb-16 md:pb-0 overflow-y-auto">
          {children}
        </main>
        <BottomNav />
      </div>
    </div>
  );
}
