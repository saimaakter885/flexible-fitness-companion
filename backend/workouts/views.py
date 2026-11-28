from rest_framework import viewsets
from rest_framework.permissions import IsAuthenticated
from .models import SavedWorkout
from .serializers import SavedWorkoutSerializer

class SavedWorkoutViewSet(viewsets.ModelViewSet):
    serializer_class = SavedWorkoutSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return SavedWorkout.objects.filter(
            user=self.request.user
        ).order_by("created_at")

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
