from rest_framework.reverse import reverse

from apps.habits import factories as habit_factories
from apps.habits.models import Habit


def test_habit_list_requires_authentication(api_client):
    response = api_client.get(reverse("habits-list-create"))

    assert response.status_code in (401, 403)


def test_habit_list_returns_only_owned_habits(bob_user, bob_user_api_client):
    my_habit = habit_factories.HabitFactory.create()
    my_habit.users.add(bob_user)
    other_habit = habit_factories.HabitFactory.create()

    response = bob_user_api_client.get(reverse("habits-list-create"))

    assert response.status_code == 200
    habit_ids = [habit["id"] for habit in response.json()["data"]]
    assert my_habit.id in habit_ids
    assert other_habit.id not in habit_ids


def test_habit_create_creates_belongs_to_user(bob_user, bob_user_api_client):
    response = bob_user_api_client.post(
        reverse("habits-list-create"),
        {"name": "Meditate", "description": "Ten minutes"},
    )

    assert response.status_code == 201
    data = response.json()["data"]
    assert data["name"] == "Meditate"
    assert data["description"] == "Ten minutes"
    assert bob_user.id in [user["id"] for user in data["users"]]


def test_habit_update_updates_habit(bob_user, bob_user_api_client):
    habit = habit_factories.HabitFactory.create()
    habit.users.add(bob_user)

    response = bob_user_api_client.put(
        reverse("habits-detail", kwargs={"habit_id": habit.id}),
        {"name": "Run", "description": "5k"},
    )

    assert response.status_code == 200
    data = response.json()["data"]
    assert data["name"] == "Run"
    assert data["description"] == "5k"
    assert Habit.objects.get(id=habit.id).name == "Run"


def test_habit_delete_deletes_habit(bob_user, bob_user_api_client):
    habit = habit_factories.HabitFactory.create()
    habit.users.add(bob_user)

    response = bob_user_api_client.delete(
        reverse("habits-detail", kwargs={"habit_id": habit.id})
    )

    assert response.status_code == 200
    assert not Habit.objects.filter(id=habit.id).exists()
