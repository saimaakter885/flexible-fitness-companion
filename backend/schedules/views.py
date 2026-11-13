from rest_framework import viewsets
from .models import ScheduleActivity
from .serializers import ScheduleActivitySerializer


class ScheduleActivityViewSet(viewsets.ModelViewSet):
    queryset = ScheduleActivity.objects.all()
    serializer_class = ScheduleActivitySerializer

