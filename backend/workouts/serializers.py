from rest_framework import serializers
from .models import SavedWorkout, FitnessGoal

class SavedWorkoutSerializer(serializers.ModelSerializer):
    class Meta:
        model = SavedWorkout
        fields = ["id", "day", "scheduled_date", "start_time", "end_time", "workout", "status", "rescheduled_from", "created_at"]
        read_only_fields = ["id", "rescheduled_from", "created_at"]

    def validate_workout(self, value):
        if not isinstance(value, dict):
            raise serializers.ValidationError("Invalid workout data.")

        if not value.get("name") or not isinstance(value.get("exercises"), list) or not value["exercises"]:
            raise serializers.ValidationError("Workout must have a name and exercises.")
        return value

    def validate(self, data):
        start = data.get("start_time", getattr(self.instance, "start_time", None))
        end = data.get("end_time", getattr(self.instance, "end_time", None))

        if start and end and end <= start:
            raise serializers.ValidationError("End time must be after start time.")
        day = data.get("day", getattr(self.instance, "day", None))
        scheduled_date = data.get("scheduled_date", getattr(self.instance, "scheduled_date", None))
        if scheduled_date and scheduled_date.strftime("%A") != day:
            raise serializers.ValidationError("Scheduled date must match the workout day.")
        return data

class FitnessGoalSerializer(serializers.ModelSerializer):
    weekly_workouts = serializers.IntegerField(min_value=1)
    weekly_minutes = serializers.IntegerField(min_value=1)

    class Meta:
        model = FitnessGoal
        fields = ["weekly_workouts", "weekly_minutes"]