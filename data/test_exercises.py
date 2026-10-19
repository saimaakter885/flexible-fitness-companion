import json

with open("data/exercises_prepared.json", "r", encoding="utf-8") as file:
    exercises = json.load(file)

valid_locations = {"home", "campus", "gym", "outdoors"}
valid_levels = {"beginner", "intermediate", "expert"}
valid_goals = {"build_muscle", "improve_strength", "lose_weight", "improve_endurance", "improve_flexibility", "general_fitness"}
required_fields = ["id", "name", "instructions", "level", "category", "required_items", "locations", "fitness_goals", "estimated_duration"]

print("DATASET VALIDATION TESTS")
print("=" * 40)

assert len(exercises) == 871
assert len({exercise["id"] for exercise in exercises}) == 871
assert len({exercise["name"] for exercise in exercises}) == 871
print("Test 1 passed: 871 unique exercises")

for exercise in exercises:
    assert all(field in exercise for field in required_fields)
    assert isinstance(exercise["id"], str) and exercise["id"].strip()
    assert isinstance(exercise["name"], str) and exercise["name"].strip()
    assert isinstance(exercise["instructions"], list) and exercise["instructions"]
    assert all(isinstance(step, str) for step in exercise["instructions"])
    assert any(step.strip() for step in exercise["instructions"])
    assert exercise["level"] in valid_levels
    assert isinstance(exercise["category"], str) and exercise["category"].strip()

print("Test 2 passed: required fields and instructions")

for exercise in exercises:
    assert isinstance(exercise["required_items"], list)
    assert all(isinstance(item, str) and item.strip() for item in exercise["required_items"])
    assert isinstance(exercise["locations"], list) and exercise["locations"]
    assert set(exercise["locations"]).issubset(valid_locations)

print("Test 3 passed: equipment and locations")

for exercise in exercises:
    assert isinstance(exercise["fitness_goals"], list) and exercise["fitness_goals"]
    assert set(exercise["fitness_goals"]).issubset(valid_goals)
    assert type(exercise["estimated_duration"]) in (int, float)
    assert exercise["estimated_duration"] > 0

print("Test 4 passed: fitness goals and durations")

cardio = [exercise for exercise in exercises if exercise["category"] == "cardio"]
assert len(cardio) == 14
print("Test 5 passed: all 14 cardio exercises")

pushup_names = ["Incline Push-Up Close-Grip", "Incline Push-Up Medium", "Incline Push-Up Reverse Grip", "Incline Push-Up Wide"]

for name in pushup_names:
    matches = [exercise for exercise in exercises if exercise["name"] == name]
    assert len(matches) == 1
    assert "home" in matches[0]["locations"]
    assert "gym" in matches[0]["locations"]

print("Test 6 passed: incline push-up locations")
print("\nALL DATASET TESTS PASSED!")
