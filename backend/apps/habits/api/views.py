from drf_yasg.utils import swagger_auto_schema
from rest_framework import generics, status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.habits.api.serializers import (
    CalendarSerializer,
    HabitCreateUpdateSerializer,
    HabitRecordSerializer,
    HabitSerializer,
)
from apps.habits.services.habit_service import HabitRecordService, HabitService
from utils.response.resp import APIResponse

TAG = ["habits"]


class HabitListCreateAPIView(generics.ListCreateAPIView):
    serializer_class = HabitSerializer

    def get_queryset(self):
        return HabitService.get_habits_for_user(self.request.user)

    def get_serializer_class(self):
        if self.request.method == "POST":
            return HabitCreateUpdateSerializer
        return HabitSerializer

    @swagger_auto_schema(
        tags=TAG,
        operation_description=(
            "List all habits for the current authenticated user. "
            "Requires authentication. Synchronous. Returns a paginated list of habits."
        ),
        responses={200: HabitSerializer(many=True)},
    )
    def get(self, request, *args, **kwargs):
        return super().get(request, *args, **kwargs)

    @swagger_auto_schema(
        tags=TAG,
        operation_description=(
            "Create a new habit for the current authenticated user. "
            "The user is added as the first member of the habit. "
            "Requires authentication. Synchronous."
        ),
        request_body=HabitCreateUpdateSerializer,
        responses={
            201: HabitSerializer,
            400: "Validation error",
        },
    )
    def post(self, request, *args, **kwargs):
        serializer = HabitCreateUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        habit = HabitService.create_habit(request.user, serializer.validated_data)
        response_serializer = HabitSerializer(habit)
        return Response(
            APIResponse.get_response(
                message="Habit created successfully.",
                data=response_serializer.data,
            ),
            status=status.HTTP_201_CREATED,
        )


class HabitDetailAPIView(APIView):
    @swagger_auto_schema(
        tags=TAG,
        operation_description=(
            "Update an existing habit for the current authenticated user. "
            "The user must be a member of the habit. "
            "Requires authentication. Synchronous."
        ),
        request_body=HabitCreateUpdateSerializer,
        responses={
            200: HabitSerializer,
            404: "Habit not found",
            400: "Validation error",
        },
    )
    def put(self, request, habit_id):
        serializer = HabitCreateUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        habit = HabitService.update_habit(
            request.user, habit_id, serializer.validated_data
        )
        response_serializer = HabitSerializer(habit)
        return Response(
            APIResponse.get_response(
                message="Habit updated successfully.",
                data=response_serializer.data,
            )
        )

    @swagger_auto_schema(
        tags=TAG,
        operation_description=(
            "Delete an existing habit for the current authenticated user. "
            "The user must be a member of the habit. "
            "Requires authentication. Synchronous."
        ),
        responses={
            200: "Habit deleted",
            404: "Habit not found",
        },
    )
    def delete(self, request, habit_id):
        HabitService.delete_habit(request.user, habit_id)
        return Response(
            APIResponse.get_response(message="Habit deleted successfully."),
            status=status.HTTP_200_OK,
        )


class CalendarListAPIView(APIView):
    @swagger_auto_schema(
        tags=TAG,
        operation_description=(
            "Return all HabitRecords for the given habit and month for the "
            "current authenticated user. The user must be a member of the habit. "
            "Requires authentication. Synchronous. Used to display the calendar view."
        ),
        responses={
            200: CalendarSerializer,
            404: "Habit not found",
        },
    )
    def get(self, request, habit, year_int, month_int):
        habit_obj, records = HabitService.get_calendar(
            request.user, habit, year_int, month_int
        )
        data = {
            "habit": HabitSerializer(habit_obj).data,
            "records": HabitRecordSerializer(records, many=True).data,
        }
        return Response(APIResponse.get_response(data=data))


class CalendarRecordCreateAPIView(APIView):
    @swagger_auto_schema(
        tags=TAG,
        operation_description=(
            "Create a HabitRecord for the given habit and date for the current "
            "authenticated user. Creating a record for a day that is already marked "
            "done by the same user is idempotent and returns the existing record. "
            "Requires authentication. Synchronous."
        ),
        responses={
            201: HabitRecordSerializer,
            404: "Habit not found",
        },
    )
    def post(self, request, habit, year_int, month_int, day_int):
        record = HabitRecordService.create_record(
            request.user,
            habit,
            year_int,
            month_int,
            day_int,
        )
        response_serializer = HabitRecordSerializer(record)
        return Response(
            APIResponse.get_response(
                message="Habit record created successfully.",
                data=response_serializer.data,
            ),
            status=status.HTTP_201_CREATED,
        )
