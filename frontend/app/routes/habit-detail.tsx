/**
 * /habits/:habitId route module
 *
 * - clientLoader: requires authentication (redirects to /login otherwise).
 * - Default export: renders the habit detail page with a month calendar,
 *   a month/year dropdown, and click-to-mark day records.
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Navigate } from "react-router";
import { useState } from "react";
import { getCurrentUser, getValidAccessToken } from "~/lib/auth";
import { createRecord, getCalendar } from "~/lib/habits";
import { AppHeader } from "~/components/layout/AppHeader";
import { CalendarView } from "~/components/habits/CalendarView";
import type { Route } from "./+types/habit-detail";

const MONTH_NAMES = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

export function meta({}: Route.MetaArgs) {
  return [{ title: "Habit" }];
}

export async function clientLoader({ params }: Route.ClientLoaderArgs) {
  const token = await getValidAccessToken();
  if (!token) {
    throw new Response("Unauthorized", { status: 401 });
  }
  return { habitId: Number(params.habitId) };
}

export function ErrorBoundary() {
  return <Navigate to="/login" replace />;
}

interface MonthState {
  year: number;
  month: number; // 1-12
}

function currentMonth(): MonthState {
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() + 1 };
}

export default function HabitDetail({ loaderData }: Route.ComponentProps) {
  const { habitId } = loaderData;
  const queryClient = useQueryClient();
  const currentUser = getCurrentUser();
  const [viewedMonth, setViewedMonth] = useState<MonthState>(currentMonth());
  const [isUpdatingDay, setIsUpdatingDay] = useState<number | null>(null);

  const { data, isPending, isError } = useQuery({
    queryKey: ["calendar", habitId, viewedMonth.year, viewedMonth.month],
    queryFn: () =>
      getCalendar(habitId, viewedMonth.year, viewedMonth.month),
  });

  const recordMutation = useMutation({
    mutationFn: (day: number) =>
      createRecord(habitId, viewedMonth.year, viewedMonth.month, day),
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["calendar", habitId, viewedMonth.year, viewedMonth.month],
      });
    },
    onSettled: () => setIsUpdatingDay(null),
  });

  const handleMarkDay = (day: number) => {
    setIsUpdatingDay(day);
    recordMutation.mutate(day);
  };

  const shiftMonth = (delta: number) => {
    setViewedMonth((prev) => {
      const index = prev.month - 1 + delta;
      const year = prev.year + Math.floor(index / 12);
      const month = ((index % 12) + 12) % 12 + 1;
      return { year, month };
    });
  };

  if (isPending) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <AppHeader />
        <div className="mx-auto max-w-4xl px-4 py-8 text-gray-500 dark:text-gray-400">
          Loading…
        </div>
      </div>
    );
  }

  if (isError || !data) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
        <AppHeader />
        <div className="mx-auto max-w-4xl px-4 py-8 text-center text-gray-500 dark:text-gray-400">
          This habit could not be loaded.
        </div>
      </div>
    );
  }

  const { habit, records } = data;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <AppHeader />
      <main className="mx-auto max-w-4xl px-4 py-8">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          {habit.name}
        </h1>
        {habit.description && (
          <p className="mt-1 text-gray-600 dark:text-gray-400">
            {habit.description}
          </p>
        )}

        <div className="mt-6 flex items-center justify-between rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
          <button
            type="button"
            onClick={() => shiftMonth(-1)}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
          >
            ‹
          </button>

          <select
            value={viewedMonth.month}
            onChange={(event) =>
              setViewedMonth((prev) => ({
                ...prev,
                month: Number(event.target.value),
              }))
            }
            className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-sm font-medium text-gray-700 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-200"
          >
            {MONTH_NAMES.map((name, index) => (
              <option key={name} value={index + 1}>
                {name} {viewedMonth.year}
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => shiftMonth(1)}
            className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
          >
            ›
          </button>
        </div>

        <div className="mt-4 rounded-xl border border-gray-200 bg-white p-4 dark:border-gray-800 dark:bg-gray-900">
          <CalendarView
            year={viewedMonth.year}
            month={viewedMonth.month}
            habit={habit}
            records={records}
            currentUserId={currentUser?.id ?? 0}
            isUpdatingDay={isUpdatingDay}
            onMarkDay={handleMarkDay}
          />
        </div>

        {habit.users.length > 1 && (
          <p className="mt-4 text-xs text-gray-500 dark:text-gray-400">
            Shared habit · {habit.users.length} members. Click a day to mark it
            done for you.
          </p>
        )}
      </main>
    </div>
  );
}
