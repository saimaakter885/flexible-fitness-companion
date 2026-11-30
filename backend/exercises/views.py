from rest_framework.views import APIView
from rest_framework.generics import RetrieveUpdateDestroyAPIView, CreateAPIView
from rest_framework.response import Response
from rest_framework.permissions import IsAdminUser
from django_filters.rest_framework import DjangoFilterBackend
from exercises.models import Exercise
from exercises.serializers import ExerciseSerializer


class ListExercisesView(APIView):
    """
    View to list all exercises available

    Requires authentication as a normal users
    """

    def get(self, request, format=None):
        """
        Return a list of exercises
        """
        exercises = list(Exercise.objects.values())
        return Response(exercises)

class ModifyExerciseView(RetrieveUpdateDestroyAPIView):
    """
    View to update, modify, or delete an exercise from the database

    Requires authentication as an admin account
    """

    permission_classes = (IsAdminUser,)

    serializer_class = ExerciseSerializer
    queryset = Exercise.objects.all()
    lookup_field = 'exercise_id'

class CreateExerciseView(CreateAPIView):
    """
    View to create a new exercise

    Requires authentication as an admin account
    """

    permission_classes = (IsAdminUser,)

    serializer_class = ExerciseSerializer
    queryset = Exercise.objects.all()