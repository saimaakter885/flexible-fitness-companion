import json

with open("data/exercises_prepared.json", "r", encoding="utf-8") as file:
    exercises = json.load(file)

durations = {
    "strength": 8,
    "cardio": 15,
    "stretching": 5,
    "plyometrics": 8,
    "powerlifting": 12,
    "olympic weightlifting": 12,
    "strongman": 12
}

for exercise in exercises:
    exercise["estimated_duration"] = durations.get(exercise["category"], 8)

with open("data/exercises_prepared.json", "w", encoding="utf-8") as file:
    json.dump(exercises, file, indent=4, ensure_ascii=False)

print("Total exercises:", len(exercises))
print("Exercises with duration:", sum(e["estimated_duration"] > 0 for e in exercises))
print("All durations in minutes:", all(isinstance(e["estimated_duration"], int) for e in exercises))
print("Duration added successfully!")
