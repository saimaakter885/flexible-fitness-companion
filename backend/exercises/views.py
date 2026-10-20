from django.http import JsonResponse
from exercises.models import Exercise

def exercise_list(request):
    exercises = list(Exercise.objects.values())
    return JsonResponse(exercises, safe=False)

# Create your views here.
