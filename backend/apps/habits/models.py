from django.db import models

from apps.users.models import User
from utils.db.models import BaseModel


class Habit(BaseModel):
    name = models.TextField()
    description = models.TextField(blank=True, default="")
    users = models.ManyToManyField(User)

    def __str__(self):
        return self.name

    def get_record(self, year_int, month_int):
        return list(
            self.habitrecord_set.filter(
                date__year=year_int,
                date__month=month_int,
            )
        )


class HabitRecord(BaseModel):
    date = models.DateField()
    habit = models.ForeignKey(Habit, on_delete=models.CASCADE)
    user = models.ForeignKey(User, on_delete=models.CASCADE)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["habit", "user", "date"],
                name="unique_habit_user_date",
            )
        ]

    def __str__(self):
        return f"{self.habit}: {self.date}"
