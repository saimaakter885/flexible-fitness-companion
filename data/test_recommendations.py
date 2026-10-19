import json
import random

with open("data/exercises_prepared.json", "r", encoding="utf-8") as file:
    exercises = json.load(file)

equipment_names = {
    "dumbbells": "dumbbell",
    "kettlebells": "kettlebell",
    "band": "resistance band",
    "bands": "resistance band",
    "resistance bands": "resistance band",
    "weight plates": "weight plate",
    "cones": "cone",
    "hurdles": "hurdle",
    "bodybars": "bodybar",
    "broomsticks": "broomstick",
    "plyometric box": "box",
    "medicine balls": "medicine ball",
    "exercise ball": "stability ball",
    "exercise balls": "stability ball",
    "swiss ball": "stability ball",
    "foam rollers": "foam roll",
    "foam roller": "foam roll",
    "jump ropes": "jump rope",
    "pullup bar": "pull-up bar",
    "pull up bar": "pull-up bar"
}

def normalize(item):
    item = " ".join(item.lower().split())
    return equipment_names.get(item, item)

def has_equipment(required, available):
    if not isinstance(required, list) or not isinstance(available, (list, tuple, set)):
        return False
    available = {normalize(item) for item in available if isinstance(item, str)}
    for item in required:
        if not isinstance(item, str) or not item.strip():
            return False
        options = item.lower().replace(", or ", " or ").replace(", ", " or ").split(" or ")
        if not any(normalize(option) in available for option in options):
            return False
    return True

def recommend(location, equipment, level, goal, minutes):
    results = []
    for exercise in exercises:
        if location not in exercise["locations"]:
            continue
        if exercise["level"] != level:
            continue
        if goal not in exercise["fitness_goals"]:
            continue
        if not has_equipment(exercise["required_items"], equipment):
            continue
        if exercise["estimated_duration"] <= 0 or exercise["estimated_duration"] > minutes:
            continue
        results.append(exercise)
    return results

def generate_workout(location, equipment, level, goal, minutes):
    matching = recommend(location, equipment, level, goal, minutes)
    random.shuffle(matching)
    workout = []
    used_names = set()
    used_muscles = set()
    total_minutes = 0
    for prefer_new in [True, False]:
        for exercise in matching:
            name = exercise["name"]
            muscles = set(exercise.get("primaryMuscles") or [])
            if name in used_names:
                continue
            if prefer_new and muscles and muscles.issubset(used_muscles):
                continue
            duration = exercise["estimated_duration"]
            rest = 1 if workout else 0
            if total_minutes + duration + rest > minutes:
                continue
            workout.append(exercise)
            used_names.add(name)
            used_muscles.update(muscles)
            total_minutes += duration + rest
    return workout, total_minutes

def test_scenario(name, location, equipment, level, goal, minutes, expected):
    results = recommend(location, equipment, level, goal, minutes)
    workout, total = generate_workout(location, equipment, level, goal, minutes)
    assert total <= minutes
    assert total == sum(exercise["estimated_duration"] for exercise in workout) + max(0, len(workout) - 1)
    assert len(workout) == len({exercise["name"] for exercise in workout})
    for exercise in results:
        assert location in exercise["locations"]
        assert exercise["level"] == level
        assert goal in exercise["fitness_goals"]
        assert has_equipment(exercise["required_items"], equipment)
        assert 0 < exercise["estimated_duration"] <= minutes
    for exercise in workout:
        assert exercise in results
    if expected:
        assert results and workout
    else:
        assert not results and not workout and total == 0
    print(name, "| Matches:", len(results), "| Workout:", total, "minutes | Passed")

print("RECOMMENDATION AND WORKOUT TESTS")
print("=" * 40)

assert len(exercises) == 871
assert len({exercise["name"] for exercise in exercises}) == 871
print("Test 1 passed: dataset size and unique names")

assert has_equipment(["belt or rope or resistance band"], ["rope"])
assert has_equipment(["belt or rope or resistance band"], ["resistance band"])
assert not has_equipment(["belt or rope or resistance band"], [])
assert has_equipment(["cone or hurdle"], ["hurdle"])
assert has_equipment(["cones"], ["cone"])
assert has_equipment(["bodybar or broomstick"], ["broomstick"])
assert has_equipment(["dumbbell", "bench"], ["dumbbell", "bench"])
assert not has_equipment(["dumbbell", "bench"], ["dumbbell"])
assert has_equipment(["exercise ball"], ["stability ball"])
assert has_equipment(["pullup bar"], ["pull-up bar"])
assert has_equipment([], [])
assert not has_equipment(None, [])
print("Test 2 passed: equipment alternatives and normalization")

for exercise in exercises:
    available = [item.lower().replace(", or ", " or ").replace(", ", " or ").split(" or ")[0] for item in exercise["required_items"]]
    assert has_equipment(exercise["required_items"], available)

print("Test 3 passed: exercise equipment compatibility")

random.seed(42)

scenarios = [
    ("Beginner home", "home", [], "beginner", "general_fitness", 20, True),
    ("Beginner dumbbell", "home", ["dumbbell"], "beginner", "build_muscle", 30, True),
    ("Intermediate barbell", "gym", ["barbell"], "intermediate", "improve_strength", 45, True),
    ("Expert kettlebell", "gym", ["kettlebell"], "expert", "build_muscle", 30, True),
    ("Campus flexibility", "campus", [], "beginner", "improve_flexibility", 15, True),
    ("Outdoor endurance", "outdoors", [], "beginner", "improve_endurance", 30, True),
    ("Home resistance band", "home", ["resistance band"], "intermediate", "general_fitness", 20, True),
    ("Outdoor weight loss", "outdoors", [], "beginner", "lose_weight", 30, True),
    ("Home weight loss", "home", [], "beginner", "lose_weight", 30, True),
    ("Gym no equipment", "gym", [], "beginner", "lose_weight", 30, True),
    ("Expert outdoors no equipment", "outdoors", [], "expert", "general_fitness", 30, False),
    ("Beginner only 3 minutes", "home", [], "beginner", "general_fitness", 3, False),
    ("Beginner only 5 minutes", "home", [], "beginner", "general_fitness", 5, True),
    ("Gym dumbbell and bench", "gym", ["dumbbell", "bench"], "beginner", "build_muscle", 40, True),
    ("Intermediate campus", "campus", [], "intermediate", "general_fitness", 25, True)
]

for scenario in scenarios:
    test_scenario(*scenario)

print("Test 4 passed: realistic recommendation scenarios")

short = recommend("home", [], "beginner", "general_fitness", 5)
long = recommend("home", [], "beginner", "general_fitness", 30)
assert {exercise["name"] for exercise in short}.issubset({exercise["name"] for exercise in long})
print("Test 5 passed: increasing time keeps eligible exercises")

without = recommend("home", [], "beginner", "build_muscle", 30)
with_dumbbell = recommend("home", ["dumbbell"], "beginner", "build_muscle", 30)
assert {exercise["name"] for exercise in without}.issubset({exercise["name"] for exercise in with_dumbbell})
print("Test 6 passed: adding equipment keeps eligible exercises")

assert recommend("home", [], "beginner", "general_fitness", 0) == []
assert generate_workout("home", [], "beginner", "general_fitness", 0) == ([], 0)
print("Test 7 passed: zero available time")

print("\nALL RECOMMENDATION AND WORKOUT TESTS PASSED!")
