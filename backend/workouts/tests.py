from django.contrib.auth import get_user_model
from django.urls import reverse
from django.utils import timezone
from rest_framework import status
from rest_framework.test import APITestCase

from .models import SavedWorkout


class SavedWorkoutDeletionTests(APITestCase):
    def setUp(self):
        self.user = get_user_model().objects.create_user(
            username="workout-test@example.com",
            email="workout-test@example.com",
            password="test-password",
        )
        self.client.force_authenticate(self.user)
        self.workout_data = {
            "name": "Test workout",
            "exercises": [{"name": "Test exercise"}],
        }

    def create_workout(self, workout_status):
        scheduled_date = timezone.localdate()
        return SavedWorkout.objects.create(
            user=self.user,
            day=scheduled_date.strftime("%A"),
            scheduled_date=scheduled_date,
            start_time="10:00",
            end_time="11:00",
            workout=self.workout_data,
            status=workout_status,
        )

    def test_deleting_scheduled_workout_removes_database_record(self):
        scheduled = self.create_workout("scheduled")

        response = self.client.delete(reverse("workout-detail", args=[scheduled.pk]))

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.assertFalse(SavedWorkout.objects.filter(pk=scheduled.pk).exists())

    def test_deleting_completed_workout_archives_it_and_preserves_progress(self):
        completed = self.create_workout("completed")
        progress_url = reverse("workout-progress")
        progress_before = self.client.get(progress_url).json()

        response = self.client.delete(reverse("workout-detail", args=[completed.pk]))

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        completed.refresh_from_db()
        self.assertTrue(completed.archived)
        self.assertEqual(self.client.get(reverse("workout-list")).json(), [])

        progress_after = self.client.get(progress_url).json()
        self.assertEqual(progress_after["completed_workouts"], progress_before["completed_workouts"])
        self.assertEqual(progress_after["total_minutes"], progress_before["total_minutes"])
        self.assertEqual(progress_after["weekly_completed"], progress_before["weekly_completed"])
        self.assertEqual(progress_after["weekly_minutes"], progress_before["weekly_minutes"])

    def test_deleting_missed_workout_archives_it_and_preserves_success_rate(self):
        completed = self.create_workout("completed")
        missed = self.create_workout("missed")
        progress_url = reverse("workout-progress")
        progress_before = self.client.get(progress_url).json()

        response = self.client.delete(reverse("workout-detail", args=[missed.pk]))

        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        missed.refresh_from_db()
        self.assertTrue(missed.archived)
        visible_ids = [item["id"] for item in self.client.get(reverse("workout-list")).json()]
        self.assertEqual(visible_ids, [completed.pk])

        progress_after = self.client.get(progress_url).json()
        self.assertEqual(progress_after["missed_workouts"], progress_before["missed_workouts"])
        self.assertEqual(progress_after["completion_rate"], progress_before["completion_rate"])
