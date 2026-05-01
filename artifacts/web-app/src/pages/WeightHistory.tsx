import React from "react";
import { AppLayout } from "@/components/layout/AppLayout";
import { useAppContext } from "@/context/AppContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Trash2, TrendingDown, TrendingUp, Minus } from "lucide-react";
import { Link } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { format, subDays } from "date-fns";
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export default function WeightHistory() {
  const { state, deleteWeightEntry } = useAppContext();
  const { weightEntries } = state;
  const { toast } = useToast();

  const sortedEntries = [...weightEntries].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  
  const chartData = sortedEntries.map(entry => ({
    date: format(new Date(entry.date), "MMM d"),
    weight: entry.weightLbs
  }));

  const handleDelete = (id: string) => {
    deleteWeightEntry(id);
    toast({ title: "Entry deleted" });
  };

  const getStats = () => {
    if (weightEntries.length < 2) return null;
    const latest = sortedEntries[sortedEntries.length - 1].weightLbs;
    const oldest = sortedEntries[0].weightLbs;
    const diff = latest - oldest;
    
    return {
      diff,
      isLoss: diff < 0,
      isGain: diff > 0
    };
  };

  const stats = getStats();

  return (
    <AppLayout>
      <div className="px-6 py-4 flex items-center border-b border-border bg-background sticky top-0 z-10">
        <Link href="/progress">
          <Button variant="ghost" size="icon" className="-ml-2 mr-2">
            <ArrowLeft className="w-5 h-5" />
          </Button>
        </Link>
        <h1 className="font-semibold">Weight History</h1>
      </div>

      <div className="px-6 py-8 space-y-6 animate-in fade-in duration-300">
        
        {weightEntries.length > 0 && (
          <Card>
            <CardContent className="p-6">
              <div className="h-[200px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={chartData}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#E2E8F0" />
                    <XAxis 
                      dataKey="date" 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: '#64748B' }}
                      dy={10}
                    />
                    <YAxis 
                      domain={['auto', 'auto']} 
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: '#64748B' }}
                      dx={-10}
                    />
                    <Tooltip 
                      contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                      itemStyle={{ color: '#06B6D4', fontWeight: 'bold' }}
                    />
                    <Line 
                      type="monotone" 
                      dataKey="weight" 
                      stroke="#06B6D4" 
                      strokeWidth={3}
                      dot={{ r: 4, fill: '#06B6D4', strokeWidth: 0 }}
                      activeDot={{ r: 6, fill: '#06B6D4' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {stats && (
                <div className="mt-4 pt-4 border-t flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Total Change</span>
                  <div className={`flex items-center font-bold ${stats.isLoss ? 'text-green-600' : stats.isGain ? 'text-orange-600' : 'text-muted-foreground'}`}>
                    {stats.isLoss ? <TrendingDown className="w-4 h-4 mr-1" /> : stats.isGain ? <TrendingUp className="w-4 h-4 mr-1" /> : <Minus className="w-4 h-4 mr-1" />}
                    {Math.abs(stats.diff).toFixed(1)} lbs
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        <div className="space-y-3">
          <h2 className="text-lg font-bold">All Entries</h2>
          {weightEntries.length === 0 ? (
            <p className="text-center text-muted-foreground py-8 bg-gray-50 rounded-xl border border-dashed">No weight entries yet.</p>
          ) : (
            <div className="space-y-2">
              {[...weightEntries].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()).map((entry) => (
                <div key={entry.id} className="flex items-center justify-between p-4 bg-white rounded-xl border border-border shadow-sm">
                  <div>
                    <p className="font-bold text-lg">{entry.weightLbs} <span className="text-sm font-normal text-muted-foreground">lbs</span></p>
                    <p className="text-xs text-muted-foreground">{format(new Date(entry.date), "MMMM d, yyyy 'at' h:mm a")}</p>
                  </div>
                  <Button variant="ghost" size="icon" onClick={() => handleDelete(entry.id)} className="text-muted-foreground hover:text-destructive hover:bg-destructive/10">
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </AppLayout>
  );
}