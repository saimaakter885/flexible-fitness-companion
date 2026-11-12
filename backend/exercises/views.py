from rest_framework.views import APIView
from rest_framework.response import Response
from exercises.models import Exercise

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
