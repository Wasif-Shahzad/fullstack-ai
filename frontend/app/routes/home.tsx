/**
 * / (index) route module
 *
 * - clientLoader: checks whether the user is authenticated.
 * - If not authenticated → shows the public landing page ("Track your habits").
 * - If authenticated → shows the user's habit list with create/edit/delete.
 */

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { getValidAccessToken } from "~/lib/auth";
import {
  createHabit,
  deleteHabit,
  listHabits,
  updateHabit,
} from "~/lib/habits";
import type { Habit } from "~/lib/types";
import { AppHeader } from "~/components/layout/AppHeader";
import { LandingPage } from "~/components/landing/LandingPage";
import { HabitFormModal } from "~/components/habits/HabitFormModal";
import { HabitList } from "~/components/habits/HabitList";
import type { Route } from "./+types/home";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Habit Tracker" },
    { name: "description", content: "Track your daily habits" },
  ];
}

export async function clientLoader() {
  const token = await getValidAccessToken();
  return { isAuthenticated: Boolean(token) };
}

interface ModalState {
  open: boolean;
  habit: Habit | null;
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const isAuthenticated = loaderData.isAuthenticated;
  const queryClient = useQueryClient();
  const [modal, setModal] = useState<ModalState>({ open: false, habit: null });

  const {
    data: habits = [],
    isPending,
  } = useQuery({
    queryKey: ["habits"],
    queryFn: listHabits,
    enabled: isAuthenticated,
  });

  const invalidateHabits = () => queryClient.invalidateQueries({ queryKey: ["habits"] });

  const createMutation = useMutation({
    mutationFn: createHabit,
    onSuccess: () => {
      setModal({ open: false, habit: null });
      invalidateHabits();
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, input }: { id: number; input: { name: string; description: string } }) =>
      updateHabit(id, input),
    onSuccess: () => {
      setModal({ open: false, habit: null });
      invalidateHabits();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteHabit,
    onSuccess: invalidateHabits,
  });

  const handleSubmit = async (name: string, description: string) => {
    if (modal.habit) {
      await updateMutation.mutateAsync({
        id: modal.habit.id,
        input: { name, description },
      });
    } else {
      await createMutation.mutateAsync({ name, description });
    }
  };

  const handleDelete = (habit: Habit) => {
    if (window.confirm(`Delete "${habit.name}"?`)) {
      deleteMutation.mutate(habit.id);
    }
  };

  if (!isAuthenticated) {
    return <LandingPage />;
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <AppHeader />
      <HabitList
        habits={habits}
        isPending={isPending}
        onNew={() => setModal({ open: true, habit: null })}
        onEdit={(habit) => setModal({ open: true, habit })}
        onDelete={handleDelete}
      />
      {modal.open && (
        <HabitFormModal
          habit={modal.habit}
          onClose={() => setModal({ open: false, habit: null })}
          onSubmit={handleSubmit}
        />
      )}
    </div>
  );
}
