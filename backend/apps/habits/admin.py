from django.contrib import admin

from apps.habits.models import Habit, HabitRecord


@admin.register(Habit)
class HabitAdmin(admin.ModelAdmin):
    list_display = ("id", "name", "created_at")


@admin.register(HabitRecord)
class HabitRecordAdmin(admin.ModelAdmin):
    list_display = ("id", "habit", "user", "date")
