from django.urls import path

from apps.habits.api.views import (
    CalendarListAPIView,
    CalendarRecordCreateAPIView,
    HabitDetailAPIView,
    HabitListCreateAPIView,
)

urlpatterns = [
    path("habits/", HabitListCreateAPIView.as_view(), name="habits-list-create"),
    path(
        "habits/<int:habit_id>/",
        HabitDetailAPIView.as_view(),
        name="habits-detail",
    ),
    path(
        "calendar/<int:habit>/<int:year_int>/<int:month_int>/",
        CalendarListAPIView.as_view(),
        name="calendar-list",
    ),
    path(
        "calendar/<int:habit>/<int:year_int>/<int:month_int>/<int:day_int>/",
        CalendarRecordCreateAPIView.as_view(),
        name="calendar-record-create",
    ),
]
