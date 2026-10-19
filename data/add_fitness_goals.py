import json

with open("data/exercises_prepared.json", "r", encoding="utf-8") as file:
    exercises = json.load(file)

goal_rules = {
    "strength": ["build_muscle", "improve_strength", "general_fitness"],
    "cardio": ["lose_weight", "improve_endurance", "general_fitness"],
    "stretching": ["improve_flexibility", "general_fitness"],
    "plyometrics": ["improve_strength", "improve_endurance", "general_fitness"],
    "powerlifting": ["build_muscle", "improve_strength"],
    "olympic weightlifting": ["improve_strength", "general_fitness"],
    "strongman": ["build_muscle", "improve_strength"]
}

for exercise in exercises:
    exercise["fitness_goals"] = goal_rules.get(exercise["category"], ["general_fitness"])

with open("data/exercises_prepared.json", "w", encoding="utf-8") as file:
    json.dump(exercises, file, indent=4, ensure_ascii=False)

print("Total exercises:", len(exercises))
print("Exercises with fitness goals:", sum(bool(e["fitness_goals"]) for e in exercises))
print("Fitness goals added successfully!")
