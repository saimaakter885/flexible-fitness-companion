from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from knox.auth import TokenAuthentication as KnoxTokenAuthentication
from .models import ScheduleActivity
from .serializers import ScheduleActivitySerializer


class ScheduleActivityViewSet(viewsets.ModelViewSet):
    queryset = ScheduleActivity.objects.all()
    serializer_class = ScheduleActivitySerializer
    authentication_classes = [KnoxTokenAuthentication]
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return ScheduleActivity.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

