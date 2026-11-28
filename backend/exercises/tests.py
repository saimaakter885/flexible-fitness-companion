from django.test import TestCase
from django.contrib.auth.models import User
from rest_framework.test import APIClient
from exercises.models import Exercise

class ExerciseAPITests(TestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username="testuser",
            password="TestPassword123!"
        )
        self.client = APIClient()
        self.client.force_authenticate(user=self.user)

        self.exercise = Exercise.objects.create(
            exercise_id="test_exercise_1",
            name="Push-Up",
            level="beginner",
            category="strength",
            equipment="body only",
            primary_muscles=["chest"],
            secondary_muscles=["triceps"],
            instructions=["Start in a plank position.", "Lower your body."],
            images=[],
            required_items=[],
            locations=["home", "gym"],
            fitness_goals=["build_muscle"],
            estimated_duration=5
        )

    def test_exercise_list_returns_success(self):
        response = self.client.get("/api/exercises/")
        self.assertEqual(response.status_code, 200)

    def test_exercise_list_contains_exercise(self):
        response = self.client.get("/api/exercises/")
        exercises = response.json()
        self.assertEqual(len(exercises), 1)
        self.assertEqual(exercises[0]["name"], "Push-Up")
        self.assertEqual(exercises[0]["level"], "beginner")

    def test_exercise_list_contains_correct_information(self):
        response = self.client.get("/api/exercises/")
        exercise = response.json()[0]
        self.assertEqual(exercise["estimated_duration"], 5)
        self.assertEqual(exercise["primary_muscles"], ["chest"])
        self.assertEqual(exercise["locations"], ["home", "gym"])
        self.assertEqual(exercise["fitness_goals"], ["build_muscle"])