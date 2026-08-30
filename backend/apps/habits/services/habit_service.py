from django.utils import timezone

from apps.habits.models import Habit, HabitRecord
from utils.exceptions.errors import CoreResourceNotFoundError
from utils.exceptions.exceptions import CoreResourceNotFoundException


class HabitService:
    @staticmethod
    def get_habits_for_user(user):
        return user.habit_set.prefetch_related("users").order_by("-created_at")

    @staticmethod
    def create_habit(user, data):
        habit = Habit.objects.create(
            name=data["name"],
            description=data.get("description", ""),
        )
        habit.users.add(user)
        return Habit.objects.prefetch_related("users").get(id=habit.id)

    @staticmethod
    def update_habit(user, habit_id, data):
        habit = HabitService.get_habit_for_user(user, habit_id)
        habit.name = data.get("name", habit.name)
        habit.description = data.get("description", habit.description)
        habit.save()
        return Habit.objects.prefetch_related("users").get(id=habit.id)

    @staticmethod
    def delete_habit(user, habit_id):
        habit = HabitService.get_habit_for_user(user, habit_id)
        habit.delete()

    @staticmethod
    def get_habit_for_user(user, habit_id):
        try:
            return user.habit_set.prefetch_related("users").get(id=habit_id)
        except Habit.DoesNotExist:
            raise CoreResourceNotFoundException(
                CoreResourceNotFoundError.RESOURCE_NOT_FOUND
            )

    @staticmethod
    def get_calendar(user, habit_id, year_int, month_int):
        habit = HabitService.get_habit_for_user(user, habit_id)
        records = (
            habit.habitrecord_set.select_related("user")
            .filter(
                date__year=year_int,
                date__month=month_int,
            )
            .order_by("date")
        )
        return habit, records


class HabitRecordService:
    @staticmethod
    def create_record(user, habit_id, year_int, month_int, day_int):
        habit = HabitService.get_habit_for_user(user, habit_id)
        record_date = timezone.datetime(year_int, month_int, day_int).date()
        record, _ = HabitRecord.objects.get_or_create(
            habit=habit,
            user=user,
            date=record_date,
        )
        return record
