from django.conf import settings
from django.db import models

# Create your models here.

class ScheduleActivity(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="schedule_activities",
    )
    name = models.CharField(max_length=255)
    weekdays = models.JSONField(default=list)
    start_time = models.TimeField()
    end_time = models.TimeField()

    def __str__(self):
        return self.name

