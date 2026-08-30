/**
 * CalendarView — a literal month calendar grid for a habit's records.
 *
 * Shared-habit progress coloring (agents.md):
 *  - Fully done: every member of the habit marked the day → success (green)
 *  - Partial: some members marked the day → in-progress (amber)
 *  - Not done: no records → neutral
 *
 * Clicking a day marks it done for the current user (backend POST is idempotent).
 */

import type { Habit, HabitRecord } from "~/lib/types";

const WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

interface CalendarViewProps {
  year: number;
  month: number; // 1-12
  habit: Habit;
  records: HabitRecord[];
  currentUserId: number;
  isUpdatingDay: number | null;
  onMarkDay: (day: number) => void;
}

function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

function firstWeekday(year: number, month: number): number {
  return new Date(year, month - 1, 1).getDay();
}

export function CalendarView({
  year,
  month,
  habit,
  records,
  currentUserId,
  isUpdatingDay,
  onMarkDay,
}: CalendarViewProps) {
  const totalUsers = habit.users.length;
  const dayCount = daysInMonth(year, month);
  const leadingBlanks = firstWeekday(year, month);

  const recordsByDay = new Map<number, HabitRecord[]>();
  for (const record of records) {
    const day = Number(record.date.slice(8, 10));
    const list = recordsByDay.get(day) ?? [];
    list.push(record);
    recordsByDay.set(day, list);
  }

  const cells: Array<number | null> = [
    ...Array.from({ length: leadingBlanks }, () => null),
    ...Array.from({ length: dayCount }, (_, index) => index + 1),
  ];

  const dayStyles = (day: number): string => {
    const dayRecords = recordsByDay.get(day) ?? [];
    const doneCount = new Set(dayRecords.map((record) => record.user.id)).size;

    if (totalUsers > 0 && doneCount >= totalUsers) {
      return "bg-success-500 text-white hover:bg-success-600";
    }
    if (doneCount > 0) {
      return "bg-progress-500 text-white hover:bg-progress-400";
    }
    return "bg-gray-100 text-gray-700 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-200 dark:hover:bg-gray-700";
  };

  const daySubtitle = (day: number): string => {
    const dayRecords = recordsByDay.get(day) ?? [];
    const doneCount = new Set(dayRecords.map((record) => record.user.id)).size;
    if (doneCount === 0) return "";
    return totalUsers > 1 ? `${doneCount}/${totalUsers}` : "✓";
  };

  return (
    <div>
      <div className="mb-2 grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS.map((weekday) => (
          <div
            key={weekday}
            className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400"
          >
            {weekday}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((day, index) =>
          day === null ? (
            <div key={`blank-${index}`} className="aspect-square" />
          ) : (
            <button
              key={day}
              type="button"
              disabled={isUpdatingDay === day}
              onClick={() => onMarkDay(day)}
              className={`flex aspect-square flex-col items-center justify-center rounded-lg text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-50 ${dayStyles(day)}`}
            >
              <span>{day}</span>
              {daySubtitle(day) && (
                <span className="text-[10px] font-medium leading-tight opacity-90">
                  {daySubtitle(day)}
                </span>
              )}
            </button>
          )
        )}
      </div>
    </div>
  );
}
