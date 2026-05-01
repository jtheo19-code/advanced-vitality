import React from "react";
import { Link } from "wouter";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Droplets, FileText, Activity, Users, Settings, CreditCard, ChevronRight, User } from "lucide-react";

export default function More() {
  const { state, setAuthorized } = useAppContext();
  const { profile } = state;

  const handleLogout = () => {
    setAuthorized(false);
  };

  const links = [
    { title: "My Profile", icon: User, href: "/profile", color: "text-blue-500", bg: "bg-blue-50" },
    { title: "Supplement Stack", icon: Droplets, href: "/supplements", color: "text-blue-500", bg: "bg-blue-50" },
    { title: "Lab Analyzer", icon: FileText, href: "/labs", color: "text-purple-500", bg: "bg-purple-50" },
    { title: "Cardio Plan", icon: Activity, href: "/cardio", color: "text-rose-500", bg: "bg-rose-50" },
    { title: "Community", icon: Users, href: "/community", color: "text-orange-500", bg: "bg-orange-50" },
    { title: "Subscription", icon: CreditCard, href: "/subscription", color: "text-green-500", bg: "bg-green-50" },
  ];

  return (
    <AppLayout>
      <div className="px-6 py-8 space-y-6 animate-in fade-in duration-300">
        <div className="flex items-center space-x-4">
          <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center border-2 border-primary/20">
            <span className="text-xl font-bold text-primary">{profile?.name?.charAt(0).toUpperCase() || "A"}</span>
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight">{profile?.name || "Athlete"}</h1>
            <p className="text-sm font-medium text-accent flex items-center">
              <span className="w-2 h-2 rounded-full bg-accent mr-1.5 animate-pulse"></span>
              {profile?.isPremium ? "Premium Member" : "Standard Access"}
            </p>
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
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${link.bg} ${link.color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="font-semibold text-foreground">{link.title}</span>
                    </div>
                    <ChevronRight className="w-5 h-5 text-muted-foreground/50" />
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>

        <div className="pt-6 border-t border-border">
          <Button variant="ghost" className="w-full text-destructive hover:bg-destructive/5 hover:text-destructive" onClick={handleLogout}>
            Sign Out
          </Button>
        </div>
        
        <div className="flex justify-center pb-8 opacity-50 grayscale pt-4">
          <img src={`${import.meta.env.BASE_URL}av-logo.png`} alt="Advanced Vitality" className="w-12 h-12 object-contain" />
        </div>
      </div>
    </AppLayout>
  );
}