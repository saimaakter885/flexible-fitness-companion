
import json

path = "data/exercises_prepared.json"

with open(path, "r", encoding="utf-8") as file:
    exercises = json.load(file)

fixes = {
    "Chest And Front Of Shoulder Stretch": ["bodybar or broomstick"],
    "IT Band and Glute Stretch": ["belt or rope or resistance band"],
    "Intermediate Groin Stretch": ["belt or rope or resistance band"],
    "Intermediate Hip Flexor and Quad Stretch": ["rope or belt or resistance band"],
    "Round The World Shoulder Stretch": ["bodybar or broomstick"],
    "Side Hop-Sprint": ["cone or hurdle"],
    "Single-Leg Hop Progression": ["cones"],
    "Single-Leg Lateral Hop": ["cone or hurdle"]
}

location_fixes = [
    "Side Hop-Sprint",
    "Single-Leg Hop Progression",
    "Single-Leg Lateral Hop"
]

updated = 0

for exercise in exercises:
    name = exercise["name"]

    if name in fixes:
        exercise["required_items"] = fixes[name]
        updated += 1

    if name in location_fixes:
        exercise["locations"] = ["campus", "gym", "outdoors"]

assert updated == 8

with open(path, "w", encoding="utf-8") as file:
    json.dump(exercises, file, indent=4, ensure_ascii=False)

print("Equipment corrections:", updated)
print("Location corrections:", len(location_fixes))
print("Total exercises:", len(exercises))
print("Final corrections completed!")
