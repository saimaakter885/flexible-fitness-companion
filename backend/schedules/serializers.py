from rest_framework import serializers
from .models import ScheduleActivity

class ScheduleActivitySerializer(serializers.ModelSerializer):
    class Meta:
        model = ScheduleActivity
        fields = ["id", "name", "weekdays", "start_time", "end_time"]
