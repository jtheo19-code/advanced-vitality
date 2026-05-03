import React from "react";
import { Link } from "wouter";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Droplets, FileText, Users, ChevronRight, User, ClipboardList, Target } from "lucide-react";
import brand from "@/brand.config";

const GOAL_LABELS: Record<string, string> = {
  lose_fat: "Lose Fat",
  build_muscle: "Build Muscle",
  maintain: "Maintain",
  recomp: "Body Recomposition",
};

const GOAL_COLORS: Record<string, { bg: string; text: string }> = {
  lose_fat:     { bg: "bg-orange-100", text: "text-orange-700" },
  build_muscle: { bg: "bg-blue-100",   text: "text-blue-700"   },
  maintain:     { bg: "bg-green-100",  text: "text-green-700"  },
  recomp:       { bg: "bg-purple-100", text: "text-purple-700" },
};

export default function More() {
  const { state, logout } = useAppContext();
  const { profile } = state;

  const goalColor = GOAL_COLORS[profile?.goal ?? ""] ?? { bg: "bg-primary/10", text: "text-primary" };

  const links = [
    { title: "My Profile", subtitle: "Goal, body stats & activity level", icon: User, href: "/profile", color: "text-blue-500", bg: "bg-blue-50" },
    { title: "Weekly Check-In", subtitle: "Log weight, energy & sleep", icon: ClipboardList, href: "/check-in", color: "text-emerald-600", bg: "bg-emerald-50" },
    { title: "Supplement Stack", subtitle: "Your personalized stack", icon: Droplets, href: "/supplements", color: "text-blue-500", bg: "bg-blue-50" },
    { title: "Lab Analyzer", subtitle: "Upload & interpret bloodwork", icon: FileText, href: "/labs", color: "text-purple-500", bg: "bg-purple-50" },
    { title: "Community", subtitle: "Connect with other patients", icon: Users, href: "/community", color: "text-orange-500", bg: "bg-orange-50" },
  ];

  return (
    <AppLayout>
      <div className="px-6 py-8 space-y-6 animate-in fade-in duration-300">
        <div className="flex justify-center pt-2 pb-2">
          <img src={`${import.meta.env.BASE_URL}${brand.logoFile}`} alt={brand.appName} className="w-32 h-32 object-contain" />
        </div>

        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center border-2 border-primary/20 shrink-0">
            <span className="text-xl font-bold text-primary">{profile?.name?.charAt(0).toUpperCase() || "A"}</span>
          </div>
          <div className="flex-1 min-w-0">
            <h1 className="text-2xl font-bold tracking-tight">{profile?.name || "Athlete"}</h1>
            {profile?.username && (
              <p className="text-xs text-muted-foreground mb-1">@{profile.username}</p>
            )}
            <div className="flex items-center gap-2 flex-wrap">
              {profile?.goal && (
                <Link href="/profile">
                  <span className={`inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-full cursor-pointer hover:opacity-80 transition-opacity ${goalColor.bg} ${goalColor.text}`}>
                    <Target className="w-3 h-3" />
                    {GOAL_LABELS[profile.goal]}
                    <span className="opacity-60 font-normal ml-0.5">· Change</span>
                  </span>
                </Link>
              )}
              <p className="text-xs font-medium text-accent flex items-center">
                <span className="w-1.5 h-1.5 rounded-full bg-accent mr-1 animate-pulse"></span>
                {profile?.isPremium ? "Premium" : "Standard Access"}
              </p>
            </div>
          </div>
        </div>

        <div className="space-y-3">
          {links.map((link) => {
            const Icon = link.icon;
            return (
              <Link key={link.title} href={link.href}>
                <Card className="hover:bg-gray-50/50 transition-colors cursor-pointer border-border">
                  <CardContent className="p-4 flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${link.bg} ${link.color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-semibold text-foreground">{link.title}</p>
                        {link.subtitle && (
                          <p className="text-xs text-muted-foreground">{link.subtitle}</p>
                        )}
                      </div>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground/50" />
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>

        <div className="pt-6 border-t border-border">
          <Button variant="ghost" className="w-full text-destructive hover:bg-destructive/5 hover:text-destructive" onClick={logout}>
            Sign Out
          </Button>
        </div>
        
      </div>
    </AppLayout>
  );
}