import React, { useState } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useGenerateSupplements } from "@workspace/api-client-react";
import { Droplets, Loader2, ExternalLink } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Badge } from "@/components/ui/badge";
import brand from "@/brand.config";

export default function Supplements() {
  const { state, setSupplements } = useAppContext();
  const { profile, supplements } = state;
  const generateSupplements = useGenerateSupplements();
  const { toast } = useToast();

  const [isGenerating, setIsGenerating] = useState(false);

  const handleGenerate = () => {
    if (!profile) return;
    setIsGenerating(true);
    
    generateSupplements.mutate({
      data: {
        goal: profile.goal,
        sex: profile.sex,
        age: profile.age,
        bodyFatPercent: profile.bodyFatPercent,
        activityLevel: profile.activityLevel,
      }
    }, {
      onSuccess: (data) => {
        setSupplements(data.supplements);
        setIsGenerating(false);
      },
      onError: () => {
        toast({ title: "Failed to generate supplements", variant: "destructive" });
        setIsGenerating(false);
      }
    });
  };

  const getPriorityColor = (priority: string) => {
    if (priority === 'essential') return "bg-red-100 text-red-700 border-red-200";
    if (priority === 'recommended') return "bg-blue-100 text-blue-700 border-blue-200";
    return "bg-gray-100 text-gray-700 border-gray-200";
  };

  if (!supplements) {
    return (
      <AppLayout>
        <div className="px-6 py-8 space-y-8 animate-in fade-in duration-300">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Supplement Stack</h1>
            <p className="text-muted-foreground">AI-curated recommendations based on your profile.</p>
          </div>

          <Card>
            <CardContent className="p-6 text-center space-y-6">
              <div className="flex justify-center">
                <div className="w-16 h-16 rounded-full bg-blue-50 flex items-center justify-center text-blue-500">
                  <Droplets className="w-8 h-8" />
                </div>
              </div>
              <div>
                <p className="font-medium text-foreground">Optimize Your Results</p>
                <p className="text-sm text-muted-foreground mt-2">We'll analyze your goal ({profile?.goal.replace('_', ' ')}) and biological profile to build the perfect stack.</p>
              </div>
              <Button 
                className="w-full h-12 text-lg font-semibold" 
                onClick={handleGenerate}
                disabled={isGenerating}
              >
                {isGenerating ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : "Generate Stack"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </AppLayout>
    );
  }

  const essential = supplements.filter(s => s.priority === 'essential');
  const recommended = supplements.filter(s => s.priority === 'recommended');
  const optional = supplements.filter(s => s.priority === 'optional');

  const renderSection = (title: string, items: any[]) => {
    if (!items.length) return null;
    return (
      <div className="space-y-4 mb-6">
        <h2 className="text-lg font-bold">{title}</h2>
        <div className="space-y-3">
          {items.map((sup, i) => (
            <Card key={i} className="overflow-hidden">
              <CardContent className="p-0">
                <div className="p-4 bg-white">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-foreground">{sup.name}</h3>
                      <p className="text-sm font-medium text-primary mt-1">{sup.dosage} &bull; {sup.timing}</p>
                    </div>
                    <Badge variant="outline" className={`${getPriorityColor(sup.priority)} capitalize`}>
                      {sup.priority}
                    </Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mt-3">{sup.benefit}</p>
                </div>
                <div className="bg-gray-50 p-3 border-t flex justify-end">
                  <a 
                    href={`${brand.supplementPartner.storeUrl}/search?q=${encodeURIComponent(sup.name)}`} 
                    target="_blank" 
                    rel="noreferrer"
                    className="text-xs font-medium text-primary hover:text-primary/80 flex items-center"
                  >
                    Find on {brand.supplementPartner.store} <ExternalLink className="w-3 h-3 ml-1" />
                  </a>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  };

  return (
    <AppLayout>
      <div className="px-6 py-8 space-y-6 animate-in fade-in duration-300">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Your Stack</h1>
            <p className="text-muted-foreground">Curated for {{ lose_fat: "fat loss", build_muscle: "muscle gain", maintain: "maintenance", recomp: "body recomposition" }[profile?.goal ?? ""] ?? profile?.goal}</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => setSupplements([])}>
            Refresh
          </Button>
        </div>

        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="p-4 flex items-start space-x-3">
            <Droplets className="w-5 h-5 text-primary shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-primary">Partner Discount</p>
              <p className="text-xs text-foreground/80 mt-1">Use code <span className="font-bold">{brand.supplementPartner.discountCode}</span> for {brand.supplementPartner.discountPct}% off all orders at {brand.supplementPartner.store}</p>
            </div>
          </CardContent>
        </Card>

        <div className="pb-8">
          {renderSection("Essential", essential)}
          {renderSection("Highly Recommended", recommended)}
          {renderSection("Optional Support", optional)}
        </div>
      </div>
    </AppLayout>
  );
}