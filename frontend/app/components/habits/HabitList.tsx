/**
 * HabitList — list of habits for the authenticated home page.
 * Each habit links to its detail page and offers edit/delete actions.
 */

import { Link } from "react-router";
import type { Habit } from "~/lib/types";

interface HabitListProps {
  habits: Habit[];
  isPending: boolean;
  onNew: () => void;
  onEdit: (habit: Habit) => void;
  onDelete: (habit: Habit) => void;
}

export function HabitList({
  habits,
  isPending,
  onNew,
  onEdit,
  onDelete,
}: HabitListProps) {
  return (
    <div className="mx-auto w-full max-w-4xl px-4 py-8">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
          Your habits
        </h1>
        <button
          type="button"
          onClick={onNew}
          className="rounded-lg bg-primary-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-primary-700"
        >
          + New habit
        </button>
      </div>

      {isPending ? (
        <p className="text-gray-500 dark:text-gray-400">Loading habits…</p>
      ) : habits.length === 0 ? (
        <div className="rounded-xl border border-dashed border-gray-300 p-10 text-center text-gray-500 dark:border-gray-700 dark:text-gray-400">
          <p className="mb-2 font-medium">No habits yet</p>
          <p className="text-sm">Create your first habit to start tracking.</p>
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {habits.map((habit) => (
            <li
              key={habit.id}
              className="group flex flex-col justify-between rounded-xl border border-gray-200 bg-white p-5 transition hover:border-primary-300 hover:shadow-sm dark:border-gray-800 dark:bg-gray-900 dark:hover:border-primary-700"
            >
              <div className="mb-3">
                <Link
                  to={`/habits/${habit.id}`}
                  className="text-lg font-semibold text-gray-900 hover:text-primary-600 dark:text-gray-100 dark:hover:text-primary-400"
                >
                  {habit.name}
                </Link>
                {habit.description && (
                  <p className="mt-1 text-sm text-gray-600 line-clamp-2 dark:text-gray-400">
                    {habit.description}
                  </p>
                )}
                <p className="mt-2 text-xs font-medium text-gray-500 dark:text-gray-400">
                  {habit.users.length}{" "}
                  {habit.users.length === 1 ? "member" : "members"}
                </p>
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => onEdit(habit)}
                  className="rounded-lg border border-gray-300 px-3 py-1.5 text-xs font-medium text-gray-700 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
                >
                  Edit
                </button>
                <button
                  type="button"
                  onClick={() => onDelete(habit)}
                  className="rounded-lg border border-red-300 px-3 py-1.5 text-xs font-medium text-red-600 transition hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-950"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
