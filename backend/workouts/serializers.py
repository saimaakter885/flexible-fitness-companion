from rest_framework import serializers
from .models import SavedWorkout

class SavedWorkoutSerializer(serializers.ModelSerializer):
    class Meta:
        model = SavedWorkout
        fields = ["id", "day", "start_time", "end_time", "workout", "created_at"]
        read_only_fields = ["id", "created_at"]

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
        return data