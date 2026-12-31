"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  clearMealOnDate,
  clearMealPlanWeek,
  readMealPlan,
  setMealOnDate,
  subscribeMealPlan,
  weekDates,
  type PlannedMeal,
} from "@/utils/mealPlan";

export function useMealPlan() {
  const [byDate, setByDate] = useState<Record<string, PlannedMeal>>({});
  const [dates, setDates] = useState<string[]>([]);

  useEffect(() => {
    setDates(weekDates());
    const sync = () => setByDate(readMealPlan());
    sync();
    return subscribeMealPlan(sync);
  }, []);

  const slots = useMemo(
    () => dates.map((date) => ({ date, meal: byDate[date] ?? null })),
    [byDate, dates],
  );

  const plannedCount = slots.filter((slot) => slot.meal).length;

  const setSlot = useCallback((date: string, meal: PlannedMeal) => {
    setMealOnDate(date, meal);
  }, []);

  const clearSlot = useCallback((date: string) => {
    clearMealOnDate(date);
  }, []);

  const clearWeek = useCallback(() => {
    clearMealPlanWeek(dates);
  }, [dates]);

  return { dates, slots, plannedCount, setSlot, clearSlot, clearWeek };
}
