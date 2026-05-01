import React from "react";
import { Link, useLocation } from "wouter";
import { Home, Dumbbell, Utensils, TrendingUp, MoreHorizontal } from "lucide-react";

export function BottomNav() {
  const [location] = useLocation();

  const tabs = [
    { name: "Home", href: "/home", icon: Home },
    { name: "Workouts", href: "/workouts", icon: Dumbbell },
    { name: "Nutrition", href: "/nutrition", icon: Utensils },
    { name: "Progress", href: "/progress", icon: TrendingUp },
    { name: "More", href: "/more", icon: MoreHorizontal },
  ];

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-card border-t border-border pb-safe">
      <div className="flex items-center justify-around h-16 max-w-[430px] mx-auto">
        {tabs.map((tab) => {
          const isActive = location.startsWith(tab.href);
          const Icon = tab.icon;
          return (
            <Link key={tab.href} href={tab.href} className="flex-1 h-full">
              <div className={`flex flex-col items-center justify-center h-full space-y-1 transition-colors ${isActive ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}>
                <Icon className={`w-6 h-6 ${isActive ? 'fill-primary/20' : ''}`} strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-[10px] font-medium">{tab.name}</span>
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col min-h-[100dvh] w-full bg-background relative">
      <main className="flex-1 pb-16 overflow-y-auto">
        {children}
      </main>
      <BottomNav />
    </div>
  );
}