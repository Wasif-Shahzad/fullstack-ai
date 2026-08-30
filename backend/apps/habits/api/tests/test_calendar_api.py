from rest_framework.reverse import reverse

from apps.habits import factories as habit_factories
from apps.habits.models import HabitRecord


def test_calendar_list_requires_authentication(api_client):
    response = api_client.get(
        reverse("calendar-list", kwargs={"habit": 1, "year_int": 2026, "month_int": 8})
    )

    assert response.status_code in (401, 403)


def test_calendar_list_returns_records_with_habit(bob_user, bob_user_api_client):
    habit = habit_factories.HabitFactory.create()
    habit.users.add(bob_user)
    habit_factories.HabitRecordFactory.create(
        habit=habit, user=bob_user, date="2026-08-10"
    )

    response = bob_user_api_client.get(
        reverse(
            "calendar-list",
            kwargs={"habit": habit.id, "year_int": 2026, "month_int": 8},
        )
    )

    assert response.status_code == 200
    data = response.json()["data"]
    assert data["habit"]["id"] == habit.id
    assert len(data["records"]) == 1
    assert data["records"][0]["date"] == "2026-08-10"
    assert data["records"][0]["user"]["id"] == bob_user.id


def test_calendar_record_create_requires_authentication(api_client):
    response = api_client.post(
        reverse(
            "calendar-record-create",
            kwargs={"habit": 1, "year_int": 2026, "month_int": 8, "day_int": 10},
        )
    )

    assert response.status_code in (401, 403)


def test_calendar_record_create_creates_record(bob_user, bob_user_api_client):
    habit = habit_factories.HabitFactory.create()
    habit.users.add(bob_user)

    response = bob_user_api_client.post(
        reverse(
            "calendar-record-create",
            kwargs={"habit": habit.id, "year_int": 2026, "month_int": 8, "day_int": 10},
        )
    )

    assert response.status_code == 201
    data = response.json()["data"]
    assert data["date"] == "2026-08-10"
    assert data["user"]["id"] == bob_user.id
    assert HabitRecord.objects.filter(habit=habit, user=bob_user).count() == 1


def test_calendar_access_for_non_member_returns_404(bob_user_api_client):
    habit = habit_factories.HabitFactory.create()

    response = bob_user_api_client.get(
        reverse(
            "calendar-list",
            kwargs={"habit": habit.id, "year_int": 2026, "month_int": 8},
        )
    )

    assert response.status_code == 404
