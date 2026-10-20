import json

path = "data/exercises_prepared.json"

with open(path, "r", encoding="utf-8") as file:
    exercises = json.load(file)

filtered = [e for e in exercises if e.get("instructions")]

print("Original exercises:", len(exercises))
print("Removed exercises:", len(exercises) - len(filtered))
print("Remaining exercises:", len(filtered))

with open(path, "w", encoding="utf-8") as file:
    json.dump(filtered, file, indent=4, ensure_ascii=False)

print("Dataset updated successfully!")
