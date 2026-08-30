import pytest

from apps.habits import factories as habit_factories
from apps.habits.models import Habit
from apps.habits.services.habit_service import HabitService
from apps.users import factories as user_factories
from utils.exceptions.exceptions import CoreResourceNotFoundException


@pytest.mark.django_db
def test_create_habit_adds_current_user():
    user = user_factories.UserFactory.create()

    habit = HabitService.create_habit(user, {"name": "Read books"})

    assert habit.name == "Read books"
    assert list(habit.users.all()) == [user]


@pytest.mark.django_db
def test_get_habits_for_user_returns_only_owned_habits():
    user = user_factories.UserFactory.create()
    other_user = user_factories.UserFactory.create()
    owned = habit_factories.HabitFactory.create()
    owned.users.add(user)
    shared = habit_factories.HabitFactory.create()
    shared.users.add(user, other_user)
    not_mine = habit_factories.HabitFactory.create()
    not_mine.users.add(other_user)

    habits = list(HabitService.get_habits_for_user(user))

    assert owned in habits
    assert shared in habits
    assert not_mine not in habits


@pytest.mark.django_db
def test_update_habit_updates_fields():
    user = user_factories.UserFactory.create()
    habit = habit_factories.HabitFactory.create()
    habit.users.add(user)

    updated = HabitService.update_habit(
        user, habit.id, {"name": "Read more", "description": "Daily"}
    )

    assert updated.name == "Read more"
    assert updated.description == "Daily"


@pytest.mark.django_db
def test_update_habit_raises_not_found_for_non_member():
    user = user_factories.UserFactory.create()
    habit = habit_factories.HabitFactory.create()

    with pytest.raises(CoreResourceNotFoundException):
        HabitService.update_habit(user, habit.id, {"name": "Read more"})


@pytest.mark.django_db
def test_delete_habit_removes_it():
    user = user_factories.UserFactory.create()
    habit = habit_factories.HabitFactory.create()
    habit.users.add(user)

    HabitService.delete_habit(user, habit.id)

    assert not Habit.objects.filter(id=habit.id).exists()
