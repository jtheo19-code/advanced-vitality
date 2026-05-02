export interface WeightTrend {
  isLosingAtTargetRate: boolean;
  noLossForTwoWeeks: boolean;
  trendingDown: boolean;
  trendingUpForTwoWeeks: boolean;
  isStable: boolean;
  slightlyUp: boolean;
  trendingDownTooFast: boolean;
  gainingAtTargetRate: boolean;
  notGainingForTwoWeeks: boolean;
  gainingTooFast: boolean;
}

export interface CheckInInput {
  mealAdherence: number;
  cardioAdherence: number;
  trainingAdherence: number;
  stepsAdherence: number;
  clothesFit?: string;
  lookLeaner?: boolean;
  waistTrend?: string;
  hunger?: string;
  energy?: string;
  sleepQuality?: string;
  stress?: string;
  digestion?: string;
  bloating?: boolean;
  waterRetention?: boolean;
  trainingPerformance?: string;
  symptomsReported?: boolean;
}

export interface DecisionResult {
  action: string;
  changeType?: string;
  reason: string;
  recommendation: string;
  coachReviewNeeded: boolean;
  calorieDelta?: number;
  cardioSessionsDelta?: number;
}

export function calcWeightTrend(
  entries: Array<{ date: string; weightLbs: number | string }>,
): WeightTrend {
  const noData: WeightTrend = {
    isLosingAtTargetRate: false,
    noLossForTwoWeeks: false,
    trendingDown: false,
    trendingUpForTwoWeeks: false,
    isStable: true,
    slightlyUp: false,
    trendingDownTooFast: false,
    gainingAtTargetRate: false,
    notGainingForTwoWeeks: true,
    gainingTooFast: false,
  };

  if (!entries || entries.length < 2) return noData;

  const sorted = [...entries]
    .map(e => ({ date: new Date(e.date), w: Number(e.weightLbs) }))
    .filter(e => !isNaN(e.w) && !isNaN(e.date.getTime()))
    .sort((a, b) => b.date.getTime() - a.date.getTime());

  if (sorted.length < 2) return noData;

  const twoWeeksAgo = new Date();
  twoWeeksAgo.setDate(twoWeeksAgo.getDate() - 14);

  const window = sorted.filter(e => e.date >= twoWeeksAgo);
  const pool = window.length >= 2 ? window : sorted.slice(0, Math.min(4, sorted.length));

  const latest = pool[0].w;
  const oldest = pool[pool.length - 1].w;
  const netChange = latest - oldest;

  const daysDiff =
    (pool[0].date.getTime() - pool[pool.length - 1].date.getTime()) /
    (1000 * 60 * 60 * 24);
  const weeksDiff = Math.max(daysDiff / 7, 0.5);
  const weeklyRate = netChange / weeksDiff;

  return {
    isLosingAtTargetRate: weeklyRate <= -0.5 && weeklyRate >= -1.5,
    noLossForTwoWeeks: netChange >= -0.25,
    trendingDown: weeklyRate < -0.25,
    trendingUpForTwoWeeks: weeklyRate > 0.5 && daysDiff >= 10,
    isStable: Math.abs(netChange) <= 1.5,
    slightlyUp: weeklyRate > 0.2 && weeklyRate <= 1.0,
    trendingDownTooFast: weeklyRate < -1.5,
    gainingAtTargetRate: weeklyRate >= 0.25 && weeklyRate <= 0.75,
    notGainingForTwoWeeks: weeklyRate < 0.25,
    gainingTooFast: weeklyRate > 0.75,
  };
}

function calcAdherence(c: CheckInInput): number {
  return (
    (c.mealAdherence + c.cardioAdherence + c.trainingAdherence + c.stepsAdherence) / 4
  );
}

function hasRedFlags(c: CheckInInput): boolean {
  return (
    c.sleepQuality === "very_poor" ||
    c.energy === "very_low" ||
    c.hunger === "extreme" ||
    c.trainingPerformance === "significantly_worse" ||
    c.digestion === "severe_bloating_or_constipation" ||
    c.stress === "very_high" ||
    c.symptomsReported === true
  );
}

function fatLossLogic(t: WeightTrend, c: CheckInInput): DecisionResult {
  if (t.isLosingAtTargetRate)
    return { action: "hold", reason: "Losing weight at target rate", recommendation: "No changes needed — you're right on track", coachReviewNeeded: false };
  if (c.clothesFit === "looser" || c.lookLeaner || c.waistTrend === "down")
    return { action: "hold", reason: "Fat loss occurring without scale movement", recommendation: "Hold your plan — body composition is improving", coachReviewNeeded: false };
  if (c.bloating || c.waterRetention || c.sleepQuality === "poor" || c.stress === "high")
    return { action: "hold", reason: "Water retention likely masking real progress", recommendation: "Hold and reassess next week once inflammation clears", coachReviewNeeded: false };
  if (t.noLossForTwoWeeks) {
    if (c.hunger === "high" || c.energy === "low" || c.trainingPerformance === "worse")
      return { action: "adjust_cardio", reason: "Plateau with signs calories are already low", recommendation: "Add one low-intensity cardio session per week before cutting calories further", coachReviewNeeded: false, cardioSessionsDelta: 1 };
    return { action: "adjust_diet", reason: "True plateau — no water retention or biofeedback signals", recommendation: "Reduce daily calories by 100 kcal to break the plateau", coachReviewNeeded: false, calorieDelta: -100 };
  }
  return { action: "hold", reason: "Trend too early to judge", recommendation: "Stay consistent and reassess next week", coachReviewNeeded: false };
}

function maintenanceLogic(t: WeightTrend, _c: CheckInInput): DecisionResult {
  if (t.isStable)
    return { action: "hold", reason: "Weight is stable", recommendation: "No changes needed", coachReviewNeeded: false };
  if (t.trendingDown)
    return { action: "adjust_diet", reason: "Unintentional weight loss occurring", recommendation: "Increase daily calories by 75 kcal to prevent further loss", coachReviewNeeded: false, calorieDelta: +75 };
  if (t.trendingUpForTwoWeeks)
    return { action: "adjust_diet_or_cardio", reason: "Consistent upward weight trend", recommendation: "Either reduce calories by 75 kcal or add 2 cardio sessions per week", coachReviewNeeded: false, calorieDelta: -75, cardioSessionsDelta: 2 };
  return { action: "hold", reason: "Normal weight fluctuation", recommendation: "Monitor another week before acting", coachReviewNeeded: false };
}

function recompLogic(t: WeightTrend, c: CheckInInput): DecisionResult {
  if (t.isStable && (c.waistTrend === "down" || c.lookLeaner) && c.trainingPerformance !== "worse")
    return { action: "hold", reason: "Classic recomp — stable weight with improving body composition", recommendation: "No changes — this is exactly what successful recomp looks like", coachReviewNeeded: false };
  if (t.slightlyUp && c.trainingPerformance === "better")
    return { action: "hold", reason: "Slight weight gain with better performance suggests muscle gain", recommendation: "Hold plan — this is a positive sign", coachReviewNeeded: false };
  if (t.trendingDownTooFast)
    return { action: "adjust_diet", reason: "Losing weight too fast — risking muscle loss", recommendation: "Increase calories by 75 kcal to protect lean mass", coachReviewNeeded: false, calorieDelta: +75 };
  if (t.trendingUpForTwoWeeks && c.waistTrend === "up")
    return { action: "adjust_diet_or_cardio", reason: "Fat gain occurring — waist and weight both trending up", recommendation: "Reduce calories by 75 kcal or add 1 cardio session per week to stop fat accumulation", coachReviewNeeded: false, calorieDelta: -75, cardioSessionsDelta: 1 };
  return { action: "hold", reason: "Recomp is a slow process", recommendation: "Stay consistent — reassess in 2 weeks", coachReviewNeeded: false };
}

function muscleGainLogic(t: WeightTrend, c: CheckInInput): DecisionResult {
  if (t.gainingAtTargetRate)
    return { action: "hold", reason: "Gaining at the ideal rate for muscle growth", recommendation: "No changes needed", coachReviewNeeded: false };
  if (t.notGainingForTwoWeeks)
    return { action: "adjust_diet", reason: "Scale not moving — likely in too small a surplus", recommendation: "Increase daily calories by 125 kcal to jumpstart growth", coachReviewNeeded: false, calorieDelta: +125 };
  if (t.gainingTooFast)
    return { action: "adjust_diet", reason: "Gaining too quickly — likely accumulating excess fat", recommendation: "Reduce calories by 75 kcal to slow the rate of gain", coachReviewNeeded: false, calorieDelta: -75 };
  if (c.digestion === "severe_bloating_or_constipation" || c.digestion === "poor")
    return { action: "coach_review", reason: "Digestive issues limiting food intake", recommendation: "Resolve digestion before increasing food volume", coachReviewNeeded: true };
  return { action: "hold", reason: "Monitor trend", recommendation: "Reassess next week with more data", coachReviewNeeded: false };
}

export function generateWeeklyAdjustment(
  goal: string,
  weightTrend: WeightTrend,
  checkIn: CheckInInput,
): DecisionResult {
  const adherence = calcAdherence(checkIn);

  if (adherence < 85) {
    return {
      action: "hold",
      changeType: "adherence",
      reason: `Adherence is ${Math.round(adherence)}% — below the 85% threshold`,
      recommendation: "Focus on consistency before adjusting calories or cardio. No plan change will work without adherence.",
      coachReviewNeeded: false,
    };
  }

  if (hasRedFlags(checkIn)) {
    return {
      action: "coach_review",
      changeType: "review",
      reason: "Red flags detected in biofeedback (sleep, stress, digestion, energy, or symptoms)",
      recommendation: "Coach should review your data before any adjustments are made",
      coachReviewNeeded: true,
    };
  }

  switch (goal) {
    case "lose_fat":   return fatLossLogic(weightTrend, checkIn);
    case "maintenance": return maintenanceLogic(weightTrend, checkIn);
    case "recomp":     return recompLogic(weightTrend, checkIn);
    case "build_muscle": return muscleGainLogic(weightTrend, checkIn);
    default:
      return {
        action: "coach_review",
        reason: "Goal not recognized",
        recommendation: "Manual review required",
        coachReviewNeeded: true,
      };
  }
}
