from django.db import models

# Create your models here.

class ScheduleActivity(models.Model):
    name = models.CharField(max_length=255)
    weekdays = models.JSONField(default=list)
    start_time = models.TimeField()
    end_time = models.TimeField()

    def __str__(self):
        return self.name

