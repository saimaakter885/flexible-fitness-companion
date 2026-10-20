import json
from pathlib import Path
from django.core.management.base import BaseCommand
from exercises.models import Exercise

class Command(BaseCommand):
    help = "Import exercises from the prepared JSON file"

    def handle(self, *args, **options):
        file_path = Path("/app/exercises_prepared.json")
        with open(file_path, "r", encoding="utf-8") as file:
            exercises = json.load(file)
        count = 0
        for exercise in exercises:
            obj, created = Exercise.objects.update_or_create(
                exercise_id=exercise["id"],
                defaults={
                    "name": exercise["name"],
                    "level": exercise["level"],
                    "category": exercise["category"],
                    "equipment": exercise.get("equipment"),
                    "force": exercise.get("force"),
                    "mechanic": exercise.get("mechanic"),
                    "primary_muscles": exercise["primaryMuscles"],
                    "secondary_muscles": exercise["secondaryMuscles"],
                    "instructions": exercise["instructions"],
                    "images": exercise["images"],
                    "required_items": exercise["required_items"],
                    "locations": exercise["locations"],
                    "fitness_goals": exercise["fitness_goals"],
                    "estimated_duration": exercise["estimated_duration"]
                }
            )
            if created:
                count += 1
        self.stdout.write(self.style.SUCCESS(f"Imported {count} new exercises."))
        self.stdout.write(f"Total exercises in database: {Exercise.objects.count()}")
