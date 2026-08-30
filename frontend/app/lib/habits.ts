/**
 * Habits service — API calls for habits and calendar records.
 *
 * All calls go through apiFetch, which unwraps the backend envelope
 * (data is returned directly). Habit endpoints require authentication.
 */

import { apiFetch } from "./api";
import type { CalendarData, Habit, HabitRecord } from "./types";

export interface HabitInput {
  name: string;
  description: string;
}

export async function listHabits(): Promise<Habit[]> {
  return apiFetch<Habit[]>("/api/habits/", { auth: true });
}

export async function createHabit(input: HabitInput): Promise<Habit> {
  return apiFetch<Habit>("/api/habits/", {
    method: "POST",
    auth: true,
    body: input,
  });
}

export async function updateHabit(
  habitId: number,
  input: HabitInput
): Promise<Habit> {
  return apiFetch<Habit>(`/api/habits/${habitId}/`, {
    method: "PUT",
    auth: true,
    body: input,
  });
}

export async function deleteHabit(habitId: number): Promise<void> {
  await apiFetch(`/api/habits/${habitId}/`, {
    method: "DELETE",
    auth: true,
  });
}

export async function getCalendar(
  habitId: number,
  year: number,
  month: number
): Promise<CalendarData> {
  return apiFetch<CalendarData>(
    `/api/calendar/${habitId}/${year}/${month}/`,
    { auth: true }
  );
}

export async function createRecord(
  habitId: number,
  year: number,
  month: number,
  day: number
): Promise<HabitRecord> {
  return apiFetch<HabitRecord>(
    `/api/calendar/${habitId}/${year}/${month}/${day}/`,
    { method: "POST", auth: true }
  );
}
