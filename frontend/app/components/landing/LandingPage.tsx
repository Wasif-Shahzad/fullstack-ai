/**
 * LandingPage — public landing shown when the user is not logged in.
 * Just a heading and login/signup call-to-action (agents.md).
 */

import { Link } from "react-router";

export function LandingPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <h1 className="max-w-2xl text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl dark:text-gray-100">
        Track your habits
      </h1>
      <p className="mt-4 max-w-md text-base text-gray-600 dark:text-gray-400">
        Build better routines and mark your progress, one day at a time.
      </p>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <Link
          to="/signup"
          className="rounded-lg bg-primary-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-primary-700"
        >
          Get started
        </Link>
        <Link
          to="/login"
          className="rounded-lg border border-gray-300 px-6 py-3 text-sm font-semibold text-gray-700 transition hover:bg-gray-100 dark:border-gray-700 dark:text-gray-200 dark:hover:bg-gray-800"
        >
          Log in
        </Link>
      </div>
    </div>
  );
}
