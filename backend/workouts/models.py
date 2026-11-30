from django.conf import settings
from django.db import models

class SavedWorkout(models.Model):
    DAYS = [
        ("Monday", "Monday"),
        ("Tuesday", "Tuesday"),
        ("Wednesday", "Wednesday"),
        ("Thursday", "Thursday"),
        ("Friday", "Friday"),
        ("Saturday", "Saturday"),
        ("Sunday", "Sunday"),
    ]

    STATUS_CHOICES = [
        ("scheduled", "Scheduled"),
        ("completed", "Completed"),
        ("missed", "Missed"),
    ]

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="saved_workouts",
    )
    day = models.CharField(max_length=10, choices=DAYS)
    scheduled_date = models.DateField(null=True, blank=True)
    start_time = models.TimeField()
    end_time = models.TimeField()
    workout = models.JSONField()
    status = models.CharField(
        max_length=10,
        choices=STATUS_CHOICES,
        default="scheduled",
    )
    archived = models.BooleanField(default=False)
    rescheduled_from = models.OneToOneField(
        "self",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="rescheduled_workout",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.CheckConstraint(
                condition=models.Q(end_time__gt=models.F("start_time")),
                name="valid_workout_time",
            )
        ]

    def __str__(self):
        return self.workout.get("name", "Workout")

class FitnessGoal(models.Model):
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="fitness_goal",
    )
    weekly_workouts = models.PositiveIntegerField(default=3)
    weekly_minutes = models.PositiveIntegerField(default=150)

    def __str__(self):
        return str(self.user)
