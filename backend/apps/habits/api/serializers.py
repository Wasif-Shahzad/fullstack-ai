from rest_framework import serializers

from apps.habits.models import Habit, HabitRecord
from apps.users.models import User


class HabitUserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            "id",
            "name",
            "email",
        ]


class HabitSerializer(serializers.ModelSerializer):
    users = HabitUserSerializer(many=True, read_only=True)

    class Meta:
        model = Habit
        fields = [
            "id",
            "name",
            "description",
            "users",
            "created_at",
            "updated_at",
        ]


class HabitCreateUpdateSerializer(serializers.ModelSerializer):
    class Meta:
        model = Habit
        fields = [
            "name",
            "description",
        ]


class HabitRecordSerializer(serializers.ModelSerializer):
    user = HabitUserSerializer(read_only=True)

    class Meta:
        model = HabitRecord
        fields = [
            "id",
            "date",
            "user",
            "created_at",
        ]


class CalendarSerializer(serializers.Serializer):
    habit = HabitSerializer(read_only=True)
    records = HabitRecordSerializer(many=True, read_only=True)
