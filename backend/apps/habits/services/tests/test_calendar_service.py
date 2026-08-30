import pytest

from apps.habits import factories as habit_factories
from apps.habits.models import HabitRecord
from apps.habits.services.habit_service import HabitRecordService, HabitService
from apps.users import factories as user_factories
from utils.exceptions.exceptions import CoreResourceNotFoundException


@pytest.mark.django_db
def test_get_record_returns_records_for_month():
    user = user_factories.UserFactory.create()
    habit = habit_factories.HabitFactory.create()
    habit.users.add(user)
    habit_factories.HabitRecordFactory.create(habit=habit, user=user, date="2026-08-05")
    habit_factories.HabitRecordFactory.create(habit=habit, user=user, date="2026-08-20")
    habit_factories.HabitRecordFactory.create(habit=habit, user=user, date="2026-09-01")

    records = habit.get_record(2026, 8)

    assert len(records) == 2
    assert all(record.date.month == 8 for record in records)


@pytest.mark.django_db
def test_create_record_creates_record():
    user = user_factories.UserFactory.create()
    habit = habit_factories.HabitFactory.create()
    habit.users.add(user)

    record = HabitRecordService.create_record(user, habit.id, 2026, 8, 15)

    assert record.habit == habit
    assert record.user == user
    assert record.date.isoformat() == "2026-08-15"


@pytest.mark.django_db
def test_create_record_is_idempotent():
    user = user_factories.UserFactory.create()
    habit = habit_factories.HabitFactory.create()
    habit.users.add(user)

    first = HabitRecordService.create_record(user, habit.id, 2026, 8, 15)
    second = HabitRecordService.create_record(user, habit.id, 2026, 8, 15)

    assert first.id == second.id
    assert HabitRecord.objects.filter(habit=habit, user=user).count() == 1


@pytest.mark.django_db
def test_get_calendar_returns_habit_and_records():
    user = user_factories.UserFactory.create()
    habit = habit_factories.HabitFactory.create()
    habit.users.add(user)
    record = habit_factories.HabitRecordFactory.create(
        habit=habit, user=user, date="2026-08-10"
    )

    habit_obj, records = HabitService.get_calendar(user, habit.id, 2026, 8)

    assert habit_obj == habit
    assert list(records) == [record]


@pytest.mark.django_db
def test_create_record_raises_not_found_for_non_member():
    user = user_factories.UserFactory.create()
    habit = habit_factories.HabitFactory.create()

    with pytest.raises(CoreResourceNotFoundException):
        HabitRecordService.create_record(user, habit.id, 2026, 8, 15)
