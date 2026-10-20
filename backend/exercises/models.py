from django.db import models

# Create your models here.
class Exercise(models.Model):
    exercise_id = models.CharField(max_length=200, unique=True)
    name = models.CharField(max_length=255)
    level = models.CharField(max_length=50)
    category = models.CharField(max_length=100)
    equipment = models.CharField(max_length=100, null=True, blank=True)
    force = models.CharField(max_length=50, null=True, blank=True)
    mechanic = models.CharField(max_length=50, null=True, blank=True)
    primary_muscles = models.JSONField(default=list)
    secondary_muscles = models.JSONField(default=list)
    instructions = models.JSONField(default=list)
    images = models.JSONField(default=list)
    required_items = models.JSONField(default=list)
    locations = models.JSONField(default=list)
    fitness_goals = models.JSONField(default=list)
    estimated_duration = models.PositiveIntegerField()

    def __str__(self):
        return self.name

