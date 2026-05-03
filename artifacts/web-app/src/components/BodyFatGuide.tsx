import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

// ── SVG silhouette paths ────────────────────────────────────────────────────
// viewBox "0 0 80 130" — front-view torso; key visual cue is waist-vs-shoulder width.
// Each tuple: [shoulderHalfW, waistHalfW, hipHalfW]; centre x=40, shoulderY=15, waistY=65, hipY=115

function buildTorsoPath(sHW: number, wHW: number, hHW: number): string {
  const cx = 40;
  const sY = 15; const wY = 65; const hY = 115;
  const sl = cx - sHW; const sr = cx + sHW;
  const wl = cx - wHW; const wr = cx + wHW;
  const hl = cx - hHW; const hr = cx + hHW;
  return [
    `M ${sl} ${sY}`,
    `C ${sl} ${sY + 30}, ${wl} ${wY - 10}, ${wl} ${wY}`,
    `C ${wl} ${wY + 25}, ${hl} ${hY - 15}, ${hl} ${hY}`,
    `L ${hr} ${hY}`,
    `C ${hr} ${hY - 15}, ${wr} ${wY + 25}, ${wr} ${wY}`,
    `C ${wr} ${wY - 10}, ${sr} ${sY + 30}, ${sr} ${sY}`,
    "Z",
  ].join(" ");
}

interface BFLevel {
  range: string;
  midpoint: number;
  label: string;
  color: string;
  fill: string;
  stroke: string;
  desc: string;
  bodyStats: [number, number, number]; // [shoulderHW, waistHW, hipHW]
}

const MEN_LEVELS: BFLevel[] = [
  {
    range: "6–12%", midpoint: 9, label: "Lean / Athletic",
    color: "text-emerald-700", fill: "#d1fae5", stroke: "#059669",
    desc: "Visible abs at rest. Clear muscle separation. Veins visible on arms. Very little fat anywhere.",
    bodyStats: [32, 15, 24],
  },
  {
    range: "13–17%", midpoint: 15, label: "Fit",
    color: "text-green-700", fill: "#dcfce7", stroke: "#16a34a",
    desc: "Abs visible when flexed. Some muscle definition. Light lines on midsection. Lean face and arms.",
    bodyStats: [32, 19, 26],
  },
  {
    range: "18–24%", midpoint: 21, label: "Average",
    color: "text-yellow-700", fill: "#fef9c3", stroke: "#ca8a04",
    desc: "Soft midsection with no visible abs. Small belly. Arms and legs still relatively lean.",
    bodyStats: [30, 24, 28],
  },
  {
    range: "25–30%", midpoint: 27, label: "Above Average",
    color: "text-orange-700", fill: "#ffedd5", stroke: "#ea580c",
    desc: "Noticeable belly. Rounded midsection. Rounder face. Less definition in limbs.",
    bodyStats: [29, 29, 30],
  },
  {
    range: "31%+", midpoint: 34, label: "High",
    color: "text-rose-700", fill: "#ffe4e6", stroke: "#e11d48",
    desc: "Large belly that protrudes past shoulders. Fat distributed across the whole body. Rounded everywhere.",
    bodyStats: [27, 34, 31],
  },
];

const WOMEN_LEVELS: BFLevel[] = [
  {
    range: "14–20%", midpoint: 17, label: "Athletic",
    color: "text-emerald-700", fill: "#d1fae5", stroke: "#059669",
    desc: "Lean arms and legs. Visible muscle definition. Clear waist. Abs visible when flexed.",
    bodyStats: [28, 17, 31],
  },
  {
    range: "21–25%", midpoint: 23, label: "Fit",
    color: "text-green-700", fill: "#dcfce7", stroke: "#16a34a",
    desc: "Defined waist. Toned appearance. Curves present but lean. Some definition in arms and legs.",
    bodyStats: [28, 21, 34],
  },
  {
    range: "26–31%", midpoint: 28, label: "Average",
    color: "text-yellow-700", fill: "#fef9c3", stroke: "#ca8a04",
    desc: "Moderate curves. Soft midsection. Waist visible but less defined. Full but not heavy.",
    bodyStats: [28, 25, 36],
  },
  {
    range: "32–38%", midpoint: 35, label: "Above Average",
    color: "text-orange-700", fill: "#ffedd5", stroke: "#ea580c",
    desc: "Fuller figure. Less waist definition. Softness in arms, thighs, and belly. Round appearance.",
    bodyStats: [29, 30, 37],
  },
  {
    range: "39%+", midpoint: 42, label: "High",
    color: "text-rose-700", fill: "#ffe4e6", stroke: "#e11d48",
    desc: "Significant fullness throughout. Belly, arms, thighs, and face all noticeably full.",
    bodyStats: [30, 35, 38],
  },
];

function BodySilhouette({ level, selected, onClick }: { level: BFLevel; selected: boolean; onClick: () => void }) {
  const [sHW, wHW, hHW] = level.bodyStats;
  const d = buildTorsoPath(sHW, wHW, hHW);
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex flex-col items-center gap-1.5 p-2 rounded-xl border-2 transition-all ${
        selected
          ? "border-primary bg-primary/5 shadow-sm"
          : "border-border hover:border-primary/40 hover:bg-muted/40"
      }`}
    >
      <svg viewBox="0 0 80 130" width="56" height="91" aria-hidden="true">
        {/* Head */}
        <circle cx="40" cy="7" r="6" fill={level.fill} stroke={level.stroke} strokeWidth="1.5" />
        {/* Neck */}
        <rect x="36" y="12" width="8" height="6" rx="2" fill={level.fill} stroke={level.stroke} strokeWidth="1.5" />
        {/* Torso */}
        <path d={d} fill={level.fill} stroke={level.stroke} strokeWidth="1.5" strokeLinejoin="round" />
        {selected && (
          <circle cx="40" cy="65" r="6" fill={level.stroke} opacity="0.8" />
        )}
      </svg>
      <span className={`text-[10px] font-bold leading-none ${selected ? "text-primary" : level.color}`}>
        {level.range}
      </span>
      <span className={`text-[9px] leading-none ${selected ? "text-primary/80" : "text-muted-foreground"}`}>
        {level.label}
      </span>
    </button>
  );
}

// ── US Navy formula ─────────────────────────────────────────────────────────
function calcNavyBF(sex: string, heightIn: number, waistIn: number, neckIn: number, hipIn?: number): number | null {
  if (!heightIn || !waistIn || !neckIn) return null;
  if (sex === "female" && !hipIn) return null;
  const h = Math.log10(heightIn);
  if (sex === "male") {
    const diff = waistIn - neckIn;
    if (diff <= 0) return null;
    return Math.round(86.010 * Math.log10(diff) - 70.041 * h + 36.76);
  } else {
    const sum = waistIn + (hipIn ?? 0) - neckIn;
    if (sum <= 0) return null;
    return Math.round(163.205 * Math.log10(sum) - 97.684 * h - 78.387);
  }
}

// ── Main component ──────────────────────────────────────────────────────────
interface Props {
  open: boolean;
  onClose: () => void;
  sex: string;
  onSelect: (value: number) => void;
}

export function BodyFatGuide({ open, onClose, sex, onSelect }: Props) {
  const levels = sex === "female" ? WOMEN_LEVELS : MEN_LEVELS;
  const [selected, setSelected] = useState<BFLevel | null>(null);

  // Navy calc state
  const [height, setHeight] = useState("");
  const [waist,  setWaist]  = useState("");
  const [neck,   setNeck]   = useState("");
  const [hips,   setHips]   = useState("");
  const navyResult = calcNavyBF(sex, parseFloat(height), parseFloat(waist), parseFloat(neck), parseFloat(hips));

  const handleConfirm = () => {
    if (selected) {
      onSelect(selected.midpoint);
      onClose();
    }
  };

  const handleNavySelect = () => {
    if (navyResult !== null) {
      onSelect(navyResult);
      onClose();
    }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-sm mx-3 rounded-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Estimate Your Body Fat</DialogTitle>
          <p className="text-xs text-muted-foreground mt-1">
            No DEXA scan? No problem — pick the body type that best matches you, or use measurements.
          </p>
        </DialogHeader>

        <Tabs defaultValue="visual">
          <TabsList className="w-full">
            <TabsTrigger value="visual" className="flex-1 text-xs">Visual Guide</TabsTrigger>
            <TabsTrigger value="measure" className="flex-1 text-xs">Measure It</TabsTrigger>
          </TabsList>

          {/* ── Visual tab ── */}
          <TabsContent value="visual" className="space-y-4 mt-3">
            <p className="text-xs text-muted-foreground">
              Tap the silhouette that best matches your current shape. The dot marks your selection.
            </p>

            <div className="grid grid-cols-5 gap-1">
              {levels.map((level) => (
                <BodySilhouette
                  key={level.range}
                  level={level}
                  selected={selected?.range === level.range}
                  onClick={() => setSelected(level)}
                />
              ))}
            </div>

            {selected && (
              <div className={`rounded-xl border p-3 space-y-1 animate-in fade-in duration-200`}
                style={{ borderColor: selected.stroke, background: selected.fill }}>
                <div className="flex items-center justify-between">
                  <p className={`text-sm font-bold ${selected.color}`}>{selected.label} — {selected.range}</p>
                  <p className={`text-xs font-semibold ${selected.color}`}>~{selected.midpoint}%</p>
                </div>
                <p className="text-xs text-foreground/80 leading-relaxed">{selected.desc}</p>
              </div>
            )}

            <div className="bg-muted/50 rounded-lg p-3 text-xs text-muted-foreground leading-relaxed">
              <span className="font-semibold text-foreground">Not sure between two?</span> Always go with the higher one — most people underestimate. You can refine it in your profile later.
            </div>

            <Button
              className="w-full h-11"
              disabled={!selected}
              onClick={handleConfirm}
            >
              {selected ? `Use ${selected.range} (~${selected.midpoint}%)` : "Select a body type above"}
            </Button>
          </TabsContent>

          {/* ── Measure tab ── */}
          <TabsContent value="measure" className="space-y-4 mt-3">
            <div className="bg-primary/5 border border-primary/20 rounded-lg p-3 text-xs text-muted-foreground leading-relaxed">
              <span className="font-semibold text-foreground">US Navy Tape Method</span> — use a soft measuring tape. Measure in inches at the widest part of each area. Accuracy is typically within ±3%.
            </div>

            <div className="space-y-3">
              <div className="space-y-1.5">
                <Label className="text-sm">Height (inches)</Label>
                <p className="text-xs text-muted-foreground">e.g. 5'10" = 70 inches</p>
                <Input type="number" placeholder="e.g. 70" value={height} onChange={e => setHeight(e.target.value)} className="h-11" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm">Neck circumference (inches)</Label>
                <p className="text-xs text-muted-foreground">Measure just below the Adam's apple</p>
                <Input type="number" placeholder="e.g. 15.5" value={neck} onChange={e => setNeck(e.target.value)} className="h-11" />
              </div>
              <div className="space-y-1.5">
                <Label className="text-sm">Waist circumference (inches)</Label>
                <p className="text-xs text-muted-foreground">
                  {sex === "female" ? "Narrowest part of your waist (belly button level)" : "At the navel, relaxed (don't suck in)"}
                </p>
                <Input type="number" placeholder="e.g. 34" value={waist} onChange={e => setWaist(e.target.value)} className="h-11" />
              </div>
              {sex === "female" && (
                <div className="space-y-1.5">
                  <Label className="text-sm">Hip circumference (inches)</Label>
                  <p className="text-xs text-muted-foreground">Widest part of your hips/glutes</p>
                  <Input type="number" placeholder="e.g. 40" value={hips} onChange={e => setHips(e.target.value)} className="h-11" />
                </div>
              )}
            </div>

            {navyResult !== null && (
              <div className="bg-primary/5 border-2 border-primary/30 rounded-xl p-4 text-center animate-in fade-in duration-200">
                <p className="text-xs text-muted-foreground mb-1">Estimated body fat</p>
                <p className="text-4xl font-bold text-primary">{navyResult}%</p>
                <p className="text-xs text-muted-foreground mt-1">US Navy Tape Method (±3% accuracy)</p>
              </div>
            )}

            <Button
              className="w-full h-11"
              disabled={navyResult === null}
              onClick={handleNavySelect}
            >
              {navyResult !== null ? `Use ${navyResult}%` : "Fill in measurements above"}
            </Button>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
