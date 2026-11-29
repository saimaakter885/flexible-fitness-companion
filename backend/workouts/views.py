from datetime import datetime
from django.db import transaction
from django.utils import timezone
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import SavedWorkout
from .serializers import SavedWorkoutSerializer
from schedules.models import ScheduleActivity

class SavedWorkoutViewSet(viewsets.ModelViewSet):
    serializer_class = SavedWorkoutSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return SavedWorkout.objects.filter(
            user=self.request.user
        ).order_by("created_at")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    @action(detail=True, methods=["post"])
    @transaction.atomic
    def reschedule(self, request, pk=None):
        original = self.get_queryset().select_for_update().filter(pk=pk).first()

        if not original:
            return Response({"error": "Workout not found."}, status=404)

        if original.status != "missed":
            return Response({"error": "Only missed workouts can be rescheduled."}, status=400)

        if SavedWorkout.objects.filter(rescheduled_from=original).exists():
            return Response({"error": "Workout already rescheduled."}, status=400)

        data = {
            "day": request.data.get("day"),
            "scheduled_date": request.data.get("scheduled_date"),
            "start_time": request.data.get("start_time"),
            "end_time": request.data.get("end_time"),
            "workout": original.workout,
            "status": "scheduled",
        }

        serializer = self.get_serializer(data=data)
        serializer.is_valid(raise_exception=True)

        day = serializer.validated_data["day"]
        date = serializer.validated_data.get("scheduled_date")
        start = serializer.validated_data["start_time"]
        end = serializer.validated_data["end_time"]

        if not date:
            return Response({"error": "Scheduled date is required."}, status=400)

        now = timezone.localtime()
        if datetime.combine(date, start) <= now.replace(tzinfo=None):
            return Response({"error": "Select a future time."}, status=400)

        old_duration = datetime.combine(date, original.end_time) - datetime.combine(date, original.start_time)
        new_duration = datetime.combine(date, end) - datetime.combine(date, start)

        if old_duration != new_duration:
            return Response({"error": "Workout duration must stay the same."}, status=400)

        activities = ScheduleActivity.objects.filter(
            user=request.user,
            weekdays__contains=[day],
            start_time__lt=end,
            end_time__gt=start,
        )

        if activities.exists():
            return Response({"error": "Time conflicts with an activity."}, status=400)

        workouts = self.get_queryset().filter(
            status="scheduled",
            day=day,
            start_time__lt=end,
            end_time__gt=start,
        )

        if workouts.filter(scheduled_date=date).exists() or workouts.filter(scheduled_date__isnull=True).exists():
            return Response({"error": "Time conflicts with another workout."}, status=400)

        serializer.save(user=request.user, rescheduled_from=original)
        return Response(serializer.data, status=status.HTTP_201_CREATED)
