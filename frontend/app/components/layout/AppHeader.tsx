/**
 * AppHeader — top navigation for authenticated pages (habit list + detail).
 * Shows the app brand and a logout button.
 */

import { Link, useNavigate } from "react-router";
import { clearTokens } from "~/lib/auth";

export function AppHeader() {
  const navigate = useNavigate();

  const handleLogout = () => {
    clearTokens();
    navigate("/");
  };

  return (
    <header className="sticky top-0 z-20 border-b border-gray-200 bg-white/80 backdrop-blur dark:border-gray-800 dark:bg-gray-950/80">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
        <Link
          to="/"
          className="text-lg font-bold tracking-tight text-primary-600 dark:text-primary-400"
        >
          Habit Tracker
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="rounded-lg border border-gray-300 px-3 py-1.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
        >
          Log out
        </button>
      </div>
    </header>
  );
}
