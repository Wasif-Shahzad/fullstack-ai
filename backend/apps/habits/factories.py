import factory
from factory.django import DjangoModelFactory

from apps.habits import models
from apps.users import factories as user_factories


class HabitFactory(DjangoModelFactory):
    class Meta:
        model = models.Habit

    name = factory.Faker("word")
    description = factory.Faker("sentence")


class HabitRecordFactory(DjangoModelFactory):
    class Meta:
        model = models.HabitRecord

    date = factory.Faker("date_object")
    habit = factory.SubFactory(HabitFactory)
    user = factory.SubFactory(user_factories.UserFactory)
