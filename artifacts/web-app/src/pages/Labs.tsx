import React, { useState, useRef, useEffect } from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { FileText, Upload, Loader2, AlertCircle, CheckCircle, Info } from "lucide-react";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";

export default function Labs() {
  const { state } = useAppContext();
  const { profile, userId } = state;
  const { toast } = useToast();
  
  const [labType, setLabType] = useState("quest");
  const [labText, setLabText] = useState("");
  const [isParsing, setIsParsing] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState("");
  const [results, setResults] = useState<any | null>(null);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsParsing(true);
    const formData = new FormData();
    formData.append("pdf", file);

    try {
      const res = await fetch("/api/labs/parse-pdf", {
        method: "POST",
        body: formData
      });
      if (!res.ok) throw new Error("Failed to parse PDF");
      const data = await res.json();
      setLabText(data.text);
      toast({ title: "PDF parsed successfully" });
    } catch (err) {
      toast({ title: "Error parsing PDF", description: "Try pasting the text instead.", variant: "destructive" });
    } finally {
      setIsParsing(false);
    }
  };

  const handleAnalyze = async () => {
    if (!labText || !profile) return;
    
    setIsAnalyzing(true);
    setProgress("Initializing analysis...");
    setResults(null);

    try {
      const response = await fetch("/api/ai/analyze-labs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId,
          labText,
          labType: labType as any,
          goal: profile.goal,
          age: profile.age,
          sex: profile.sex
        })
      });

      if (!response.ok) throw new Error("Analysis failed");
      
      const reader = response.body?.getReader();
      const decoder = new TextDecoder();
      
      if (reader) {
        while (true) {
          const { value, done } = await reader.read();
          if (done) break;
          
          const chunk = decoder.decode(value, { stream: true });
          const lines = chunk.split('\n');
          
          for (const line of lines) {
            if (line.startsWith('data: ')) {
              try {
                const data = JSON.parse(line.slice(6));
                if (data.type === 'progress') {
                  setProgress(data.message || "Analyzing...");
                } else if (data.type === 'result') {
                  setResults(data.data);
                  setIsAnalyzing(false);
                } else if (data.type === 'error') {
                  throw new Error(data.error);
                }
              } catch (e) {
                // Ignore parse errors on partial chunks
              }
            }
          }
        }
      }
    } catch (error) {
      toast({ title: "Analysis failed", description: "Please try again later.", variant: "destructive" });
      setIsAnalyzing(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "normal": return "bg-green-100 text-green-700 border-green-200";
      case "low": return "bg-yellow-100 text-yellow-700 border-yellow-200";
      case "high": return "bg-yellow-100 text-yellow-700 border-yellow-200";
      case "critical_low": return "bg-red-100 text-red-700 border-red-200";
      case "critical_high": return "bg-red-100 text-red-700 border-red-200";
      default: return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  const getStatusIcon = (status: string) => {
    if (status === "normal") return <CheckCircle className="w-4 h-4 mr-1 text-green-500" />;
    if (status.includes("critical")) return <AlertCircle className="w-4 h-4 mr-1 text-red-500" />;
    return <Info className="w-4 h-4 mr-1 text-yellow-500" />;
  };

  return (
    <AppLayout>
      <div className="px-6 py-8 space-y-8 animate-in fade-in duration-300">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Lab Analyzer</h1>
          <p className="text-muted-foreground">Upload your blood work for AI insights.</p>
        </div>

        {!results && (
          <Card>
            <CardContent className="p-6 space-y-6">
              <div className="space-y-2">
                <Label>Lab Provider</Label>
                <Select value={labType} onValueChange={setLabType}>
                  <SelectTrigger className="h-12"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="quest">Quest Diagnostics</SelectItem>
                    <SelectItem value="labcorp">LabCorp</SelectItem>
                    <SelectItem value="other">Other / Unknown</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-4">
                <div className="border-2 border-dashed border-border rounded-xl p-8 text-center bg-gray-50/50 relative">
                  <input 
                    type="file" 
                    accept=".pdf" 
                    onChange={handleFileUpload} 
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <div className="flex flex-col items-center pointer-events-none">
                    {isParsing ? (
                      <Loader2 className="w-10 h-10 text-primary animate-spin mb-3" />
                    ) : (
                      <Upload className="w-10 h-10 text-primary mb-3" />
                    )}
                    <p className="font-semibold text-foreground">Upload PDF Results</p>
                    <p className="text-xs text-muted-foreground mt-1">Tap to browse files</p>
                  </div>
                </div>

                <div className="relative flex items-center py-2">
                  <div className="flex-grow border-t border-border"></div>
                  <span className="flex-shrink-0 mx-4 text-muted-foreground text-xs uppercase tracking-wider">OR PASTE TEXT</span>
                  <div className="flex-grow border-t border-border"></div>
                </div>

                <Textarea 
                  placeholder="Paste your lab results here..." 
                  className="min-h-[150px] resize-none"
                  value={labText}
                  onChange={(e) => setLabText(e.target.value)}
                />
              </div>

              <Button 
                className="w-full h-12 text-lg font-semibold" 
                onClick={handleAnalyze}
                disabled={!labText || isAnalyzing}
              >
                {isAnalyzing ? (
                  <span className="flex items-center"><Loader2 className="w-5 h-5 animate-spin mr-2" /> {progress}</span>
                ) : "Analyze Results"}
              </Button>
            </CardContent>
          </Card>
        )}

        {results && (
          <div className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-xl font-bold">Analysis Report</h2>
              <Button variant="outline" size="sm" onClick={() => setResults(null)}>New Analysis</Button>
            </div>

            {results.urgentFlags && results.urgentFlags.length > 0 && (
              <Card className="bg-red-50 border-red-200">
                <CardContent className="p-4">
                  <h3 className="font-semibold text-red-700 flex items-center mb-2">
                    <AlertCircle className="w-5 h-5 mr-2" /> Urgent Flags
                  </h3>
                  <ul className="list-disc pl-5 text-red-600 text-sm space-y-1">
                    {results.urgentFlags.map((flag: string, i: number) => <li key={i}>{flag}</li>)}
                  </ul>
                </CardContent>
              </Card>
            )}

            <Card>
              <CardContent className="p-5">
                <p className="text-sm text-foreground/80 leading-relaxed">{results.summary}</p>
              </CardContent>
            </Card>

            <h3 className="font-bold text-lg pt-2">Key Markers</h3>
            <div className="space-y-3">
              {results.markers.map((marker: any, i: number) => (
                <Card key={i} className="overflow-hidden">
                  <div className="p-4 bg-white">
                    <div className="flex justify-between items-start mb-2">
                      <div>
                        <h4 className="font-semibold text-foreground">{marker.name}</h4>
                        <p className="text-xs text-muted-foreground">Range: {marker.referenceRange} {marker.unit}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-lg">{marker.value} <span className="text-xs font-normal text-muted-foreground">{marker.unit}</span></p>
                      </div>
                    </div>
                    <Badge variant="outline" className={`mt-1 ${getStatusColor(marker.status)} flex w-fit items-center`}>
                      {getStatusIcon(marker.status)}
                      {marker.status.replace('_', ' ').toUpperCase()}
                    </Badge>
                  </div>
                  <div className="px-4 py-3 bg-gray-50 border-t text-sm text-muted-foreground">
                    {marker.interpretation}
                  </div>
                </Card>
              ))}
            </div>

            {results.recommendations && results.recommendations.length > 0 && (
              <Card className="bg-primary/5 border-primary/20">
                <CardContent className="p-5">
                  <h3 className="font-semibold text-primary mb-3">Action Plan</h3>
                  <ul className="space-y-2">
                    {results.recommendations.map((rec: string, i: number) => (
                      <li key={i} className="text-sm flex items-start">
                        <span className="text-primary mr-2 font-bold">&bull;</span>
                        <span className="text-foreground/80">{rec}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            )}

            <p className="text-[10px] text-muted-foreground/60 text-center px-4 italic pb-8">
              {results.disclaimer || "This AI analysis is for informational purposes only and does not constitute medical advice. Please consult your physician."}
            </p>
          </div>
        )}
      </div>
    </AppLayout>
  );
}