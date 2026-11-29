from datetime import datetime, timedelta
from django.db import transaction
from django.utils import timezone
from rest_framework import viewsets, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from .models import SavedWorkout, FitnessGoal
from .serializers import SavedWorkoutSerializer, FitnessGoalSerializer
from schedules.models import ScheduleActivity

class SavedWorkoutViewSet(viewsets.ModelViewSet):
    serializer_class = SavedWorkoutSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        workouts = SavedWorkout.objects.filter(
            user=self.request.user
        ).order_by("created_at")
        if self.action == "list":
            return workouts.filter(archived=False)
        return workouts

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def destroy(self, request, *args, **kwargs):
        workout = self.get_object()
        if workout.status == "completed":
            workout.archived = True
            workout.save(update_fields=["archived"])
            return Response(status=status.HTTP_204_NO_CONTENT)
        if workout.status == "scheduled":
            self.perform_destroy(workout)
            return Response(status=status.HTTP_204_NO_CONTENT)
        return Response(
            {"error": "Only scheduled or completed workouts can be deleted."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    @action(detail=False, methods=["get", "patch"])
    def goals(self, request):
        goal, created = FitnessGoal.objects.get_or_create(
            user=request.user
        )
        if request.method == "PATCH":
            serializer = FitnessGoalSerializer(
                goal, data=request.data, partial=True
            )
            serializer.is_valid(raise_exception=True)
            serializer.save()
            return Response(serializer.data)

        serializer = FitnessGoalSerializer(goal)
        return Response(serializer.data)

    @action(detail=False, methods=["get"])
    def progress(self, request):
        workouts = self.get_queryset()
        completed = workouts.filter(status="completed")
        missed = workouts.filter(status="missed")
        completed_count = completed.count()
        missed_count = missed.count()
        scheduled_count = workouts.filter(status="scheduled").count()
        total_minutes = 0

        for workout in completed:
            start = datetime.combine(workout.created_at.date(), workout.start_time)
            end = datetime.combine(workout.created_at.date(), workout.end_time)
            total_minutes += int((end - start).total_seconds() / 60)

        total_finished = completed_count + missed_count
        completion_rate = round(completed_count / total_finished * 100, 1) if total_finished else 0
        today = timezone.localdate()
        week_start = today - timedelta(days=today.weekday())
        week_end = week_start + timedelta(days=6)
        weekly_completed = completed.filter(
            scheduled_date__range=(week_start, week_end)
        )
        weekly_minutes = 0

        for workout in weekly_completed:
            start = datetime.combine(workout.scheduled_date, workout.start_time)
            end = datetime.combine(workout.scheduled_date, workout.end_time)
            weekly_minutes += int((end - start).total_seconds() / 60)

        weekly_activity = []
        for i in range(7):
            date = week_start + timedelta(days=i)
            weekly_activity.append({
                "day": date.strftime("%A"),
                "date": date.isoformat(),
                "completed": weekly_completed.filter(scheduled_date=date).count(),
            })

        return Response({
            "completed_workouts": completed_count,
            "missed_workouts": missed_count,
            "scheduled_workouts": scheduled_count,
            "total_minutes": total_minutes,
            "completion_rate": completion_rate,
            "weekly_completed": weekly_completed.count(),
            "weekly_minutes": weekly_minutes,
            "weekly_activity": weekly_activity,
        })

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
