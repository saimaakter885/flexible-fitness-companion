import json

with open("data/exercises.json", "r", encoding="utf-8") as file:
    exercises = json.load(file)

missing_equipment = 0
for exercise in exercises:
    if exercise["equipment"] is None:
        missing_equipment += 1
print("Exercises with missing equipment:", missing_equipment)

equipment_updates = {
    "Arm Circles": [],
    "Bodyweight Walking Lunge": [],
    "Mountain Climbers": [],
    "Bench Dips": ["bench or sturdy chair"],
    "Bench Jump": ["box or bench"],
    "Chair Lower Back Stretch": ["chair"],
    "Decline Push-Up": ["box or bench"],
    "Decline Crunch": ["decline bench"],
    "Hyperextensions With No Hyperextension Bench": ["flat bench", "partner"],
    "Natural Glute Ham Raise": ["lat pulldown machine or preacher bench"],
    "Russian Twist": ["stable foot support or partner"],
    "Hamstring Stretch": ["belt, band, or rope"],
    "Inverted Row": ["bar", "rack"],
    "Scapular Pull-Up": ["pull-up bar"],
    "Adductor/Groin": ["partner"],
    "Alternate Leg Diagonal Bound": [],
    "Ankle Circles": [],
    "Ankle On The Knee": [],
    "Calf Stretch Elbows Against Wall": ["wall"],
    "Calf Stretch Hands Against Wall": ["wall"],
    "Carioca Quick Step": [],
    "Cat Stretch": [],
    "Child's Pose": [],
    "Chin To Chest Stretch": [],
    "Crossover Reverse Lunge": [],
    "Close-Grip Push-Up off of a Dumbbell": ["dumbbell"],
    "Dancer's Stretch": [],
    "Dynamic Back Stretch": [],
    "Dynamic Chest Stretch": [],
    "Elbow Circles": [],
    "Elbows Back": [],
    "Floor Glute-Ham Raise": ["partner or stable foot support"],
    "Frog Hops": [],
    "Groin and Back Stretch": [],
    "Gorilla Chin/Crunch": ["pull-up bar"],
    "Hug Knees To Chest": [],
    "Iron Crosses (stretch)": [],
    "Knee Across The Body": [],
    "Kneeling Arm Drill": [],
    "Kneeling Forearm Stretch": [],
    "Kneeling Hip Flexor": [],
    "Leg-Up Hamstring Stretch": [],
    "Linear 3-Part Start Technique": [],
    "Linear Acceleration Wall Drill": ["wall"],
    "Looking At Ceiling": [],
    "Middle Back Stretch": [],
    "Moving Claw Series": [],
    "On Your Side Quad Stretch": [],
    "One Arm Against Wall": ["wall or doorway"],
    "One Half Locust": [],
    "One Knee To Chest": [],
    "Overhead Stretch": [],
    "Pelvic Tilt Into Bridge": [],
    "Prone Manual Hamstring": ["partner"],
    "Runner's Stretch": [],
    "Seated Calf Stretch": [],
    "Seated Floor Hamstring Stretch": [],
    "Seated Hamstring": ["partner"],
    "Seated Overhead Stretch": [],
    "Shoulder Circles": [],
    "Shoulder Raise": [],
    "Shoulder Stretch": [],
    "Side-Lying Floor Stretch": [],
    "Side Lying Groin Stretch": [],
    "Side Neck Stretch": [],
    "Side Standing Long Jump": [],
    "Side Wrist Pull": [],
    "Sit Squats": [],
    "Spinal Stretch": ["chair"],
    "Split Squats": [],
    "Standing Gastrocnemius Calf Stretch": ["step"],
    "Standing Hip Flexors": [],
    "Standing Lateral Stretch": [],
    "Standing Pelvic Tilt": [],
    "Standing Soleus And Achilles Stretch": [],
    "Standing Toe Touches": [],
    "The Straddle": [],
    "Trail Running/Walking": [],
    "Tricep Side Stretch": [],
    "Triceps Stretch": [],
    "Upper Back-Leg Grab": [],
    "Upper Back Stretch": [],
    "Upward Stretch": [],
    "Windmills": [],
    "World's Greatest Stretch": [],
    "Wide-Grip Rear Pull-Up": ["pull-up bar"],
    "Ab Roller": ["ab roller"],
    "Anterior Tibialis-SMR": ["muscle roller or rolling pin"],
    "Atlas Stone Trainer": ["atlas stone trainer", "weight plates"],
    "Atlas Stones": ["atlas stone"],
    "Axle Deadlift": ["axle bar", "weight plates"],
    "Backward Drag": ["weighted sled", "rope or straps"],
    "Balance Board": ["balance board"],
    "Band Assisted Pull-Up": ["resistance band", "pull-up bar"],
    "Battling Ropes": ["battle ropes", "secure anchor"],
    "Bear Crawl Sled Drags": ["weighted sled", "harness or weight belt"],
    "Behind Head Chest Stretch": ["partner"],
    "Bench Sprint": ["bench or box"],
    "Bicycling": ["bicycle"],
    "Bodyweight Mid Row": ["pull-up apparatus"],
    "Box Jump (Multiple Response)": ["plyometric box"],
    "Box Skip": ["multiple plyometric boxes"],
    "Car Deadlift": ["car deadlift apparatus", "heavy load"],
    "Chain Handle Extension": ["chains", "two cable handles", "flat bench"],
    "Chain Press": ["chains", "two cable handles", "flat bench"],
    "Chair Leg Extended Stretch": ["chair"],
    "Chair Upper Body Stretch": ["chair"],
    "Chest And Front Of Shoulder Stretch": [],
    "Circus Bell": ["circus dumbbell"],
    "Conan's Wheel": ["Conan's wheel apparatus"],
    "Crucifix": ["strongman crucifix apparatus"],
    "Depth Jump Leap": ["plyometric box"],
    "Dips - Chest Version": ["parallel bars"],
    "Donkey Calf Raises": ["raised platform", "partner or weight"],
    "Drop Push": ["plyometric box"],
    "Farmer's Walk": ["two heavy weights"],
    "Foot-SMR": ["massage ball or roller"],
    "Forward Drag with Press": ["weighted sled", "rope or straps"],
    "Front Box Jump": ["plyometric box"],
    "Front Cone Hops (or hurdle hops)": ["cones or hurdles"],
    "Front Plate Raise": ["weight plate"],
    "Gironda Sternum Chins": ["pull-up bar"],
    "Heavy Bag Thrust": ["heavy punching bag"],
    "Hurdle Hops": ["hurdles"],
    "Hyperextensions (Back Extensions)": ["hyperextension bench"],
    "IT Band and Glute Stretch": [],
    "Incline Push-Up Depth Jump": ["two sturdy elevated platforms"],
    "Intermediate Groin Stretch": [],
    "Intermediate Hip Flexor and Quad Stretch": [],
    "Inverted Row with Straps": ["suspension straps", "secure anchor"],
    "Keg Load": ["weighted keg", "raised platform"],
    "Kipping Muscle Up": ["pull-up bar"],
    "Knee/Hip Raise On Parallel Bars": ["parallel bars"],
    "Lateral Box Jump": ["plyometric box"],
    "Lateral Cone Hops": ["cones"],
    "Linear Depth Jump": ["plyometric box"],
    "Log Lift": ["strongman log"],
    "London Bridges": ["pull-up bar"],
    "Lying Bent Leg Groin": [],
    "Lying Face Down Plate Neck Resistance": ["weight plate", "flat bench"],
    "Lying Face Up Plate Neck Resistance": ["weight plate", "flat bench"],
    "Lying Hamstring": [],
    "Mixed Grip Chin": ["pull-up bar"],
    "Muscle Up": ["pull-up bar"],
    "Neck-SMR": ["massage ball or roller"],
    "On-Your-Back Quad Stretch": [],
    "One Arm Chin-Up": ["pull-up bar"],
    "One Handed Hang": ["pull-up bar"],
    "Otis-Up": ["weight plate"],
    "Overhead Lat": ["stable overhead support"],
    "Parallel Bar Dip": ["parallel bars"],
    "Peroneals Stretch": [],
    "Plate Pinch": ["weight plates"],
    "Plate Twist": ["weight plate"],
    "Platform Hamstring Slides": ["sliding platform"],
    "Posterior Tibialis Stretch": [],
    "Power Stairs": ["weighted implements", "raised steps"],
    "Prowler Sprint": ["prowler sled"],
    "Quad Stretch": [],
    "Quick Leap": [],
    "Reverse Plate Curls": ["weight plate"],
    "Rickshaw Carry": ["rickshaw apparatus", "weight plates"],
    "Rickshaw Deadlift": ["rickshaw apparatus", "weight plates"],
    "Ring Dips": ["gymnastic rings", "secure anchor"],
    "Rocky Pull-Ups/Pulldowns": ["pull-up bar or lat pulldown machine"],
    "Rope Climb": ["climbing rope", "secure anchor"],
    "Rope Jumping": ["jump rope"],
    "Round The World Shoulder Stretch": [],
    "Sandbag Load": ["sandbag", "raised platform"],
    "Seated Band Hamstring Curl": ["resistance band", "secure anchor"],
    "Seated Hamstring and Calf Stretch": [],
    "Seated Head Harness Neck Resistance": ["head harness", "weight plates"],
    "Side Hop-Sprint": [],
    "Side To Side Chins": ["pull-up bar"],
    "Side to Side Box Shuffle": ["plyometric box"],
    "Single-Cone Sprint Drill": ["cone"],
    "Single-Leg High Box Squat": ["high box or bench"],
    "Single-Leg Hop Progression": [],
    "Single-Leg Lateral Hop": [],
    "Single-Leg Stride Jump": [],
    "Single Leg Push-off": ["raised platform"],
    "Skating": ["skates"],
    "Sled Drag - Harness": ["weighted sled", "harness"],
    "Sled Overhead Backward Walk": ["weighted sled", "handles"],
    "Sled Overhead Triceps Extension": ["weighted sled", "handles"],
    "Sled Push": ["weighted sled"],
    "Sled Reverse Flye": ["weighted sled", "handles"],
    "Sled Row": ["weighted sled", "handles"],
    "Sledgehammer Swings": ["sledgehammer", "tire"],
    "Standing Biceps Stretch": ["wall or stable support"],
    "Standing Elevated Quad Stretch": ["raised platform"],
    "Standing Hamstring and Calf Stretch": [],
    "Standing Olympic Plate Hand Squeeze": ["weight plate"],
    "Stride Jump Crossover": [],
    "Suspended Fallout": ["suspension straps", "secure anchor"],
    "Suspended Push-Up": ["suspension straps", "secure anchor"],
    "Suspended Reverse Crunch": ["suspension straps", "secure anchor"],
    "Suspended Row": ["suspension straps", "secure anchor"],
    "Suspended Split Squat": ["suspension straps", "secure anchor"],
    "Svend Press": ["weight plates"],
    "Tire Flip": ["large tire"],
    "Trap Bar Deadlift": ["trap bar", "weight plates"],
    "Weighted Bench Dip": ["bench", "weight plate"],
    "Weighted Pull Ups": ["pull-up bar", "added weight"],
    "Weighted Sit-Ups - With Bands": ["resistance band", "secure anchor"],
    "Weighted Squat": ["barbell", "weight plates", "squat rack"],
    "Wrist Roller": ["wrist roller", "weight plate"],
    "Yoke Walk": ["strongman yoke", "weight plates"],
    "Alternate Incline Dumbbell Curl": ["dumbbell", "incline bench"],
    "Anti-Gravity Press": ["barbell", "incline bench"],
    "Arnold Dumbbell Press": ["dumbbell", "bench with back support"],
    "Around The Worlds": ["dumbbell", "flat bench"],
    "Barbell Bench Press - Medium Grip": ["barbell", "flat bench", "bench press rack"],
    "Barbell Curls Lying Against An Incline": ["barbell", "incline bench"],
    "Barbell Full Squat": ["barbell", "squat rack"],
    "Barbell Guillotine Bench Press": ["barbell", "flat bench", "bench press rack"],
    "Barbell Hip Thrust": ["barbell", "flat bench"],
    "Barbell Incline Bench Press - Medium Grip": ["barbell", "incline bench", "bench press rack"],
    "Barbell Incline Shoulder Raise": ["barbell", "incline bench"],
    "Barbell Lunge": ["barbell", "squat rack"],
    "Barbell Rollout from Bench": ["barbell", "flat bench", "weight plates"],
    "Barbell Seated Calf Raise": ["barbell", "flat bench", "block", "partner"],
    "Barbell Shoulder Press": ["barbell", "bench with back support", "squat rack"],
    "Barbell Squat": ["barbell", "squat rack"],
    "Barbell Squat To A Bench": ["barbell", "squat rack", "box or bench"],
    "Barbell Step Ups": ["barbell", "elevated platform"],
    "Bench Press - Powerlifting": ["barbell", "flat bench", "bench press rack"],
    "Bench Press - With Bands": ["resistance bands", "flat bench"],
    "Bench Press with Chains": ["barbell", "flat bench", "chains"],
    "Bent Over Dumbbell Rear Delt Raise With Head On Bench": ["dumbbell", "flat bench"],
    "Bent Over One-Arm Long Bar Row": ["barbell", "weight plates", "secure bar anchor"],
    "Bent Over Two-Arm Long Bar Row": ["barbell", "weight plates", "secure bar anchor"],
    "Bent-Arm Barbell Pullover": ["barbell", "flat bench"],
    "Bent-Arm Dumbbell Pullover": ["dumbbell", "flat bench"],
    "Board Press": ["barbell", "flat bench", "boards"],
    "Body Tricep Press": ["bar", "rack"],
    "Box Squat": ["barbell", "power rack", "box"],
    "Box Squat with Bands": ["barbell", "power rack", "box", "resistance bands"],
    "Box Squat with Chains": ["barbell", "power rack", "box", "chains"],
    "Cable Crunch": ["cable", "rope attachment"],
    "Cable Hammer Curls - Rope Attachment": ["cable", "rope attachment"],
    "Cable Hip Adduction": ["cable", "ankle cuff"],
    "Cable Incline Pushdown": ["cable", "incline bench", "straight bar attachment"],
    "Cable Incline Triceps Extension": ["cable", "incline bench", "straight bar attachment"],
    "Cable Judo Flip": ["cable", "rope attachment"],
    "Cable Lying Triceps Extension": ["cable", "flat bench", "straight bar attachment"],
    "Cable One Arm Tricep Extension": ["cable", "handle attachment"],
    "Cable Preacher Curl": ["cable", "preacher bench"],
    "Cable Seated Crunch": ["cable", "flat bench", "rope attachment"],
    "Chin-Up": ["pull-up bar"],
    "Close-Grip Barbell Bench Press": ["barbell", "flat bench", "bench press rack"],
    "Close-Grip Dumbbell Press": ["dumbbell", "flat bench"],
    "Close-Grip EZ-Bar Press": ["e-z curl bar", "flat bench"],
    "Concentration Curls": ["dumbbell", "flat bench"],
    "Crunch - Legs On Exercise Ball": ["exercise ball"],
    "Deadlift with Bands": ["barbell", "resistance bands"],
    "Deadlift with Chains": ["barbell", "chains"],
    "Decline Barbell Bench Press": ["barbell", "decline bench", "bench press rack"],
    "Decline Close-Grip Bench To Skull Crusher": ["barbell", "decline bench"],
    "Decline Dumbbell Bench Press": ["dumbbell", "decline bench"],
    "Decline Dumbbell Flyes": ["dumbbell", "decline bench"],
    "Decline Dumbbell Triceps Extension": ["dumbbell", "decline bench"],
    "Decline EZ Bar Triceps Extension": ["e-z curl bar", "decline bench"],
    "Decline Oblique Crunch": ["decline bench"],
    "Decline Reverse Crunch": ["decline bench"],
    "Deficit Deadlift": ["barbell", "raised platform"],
    "Dumbbell Bench Press": ["dumbbell", "flat bench"],
    "Dumbbell Bench Press with Neutral Grip": ["dumbbell", "flat bench"],
    "Dumbbell Flyes": ["dumbbell", "flat bench"],
    "Dumbbell Incline Row": ["dumbbell", "incline bench"],
    "Dumbbell Incline Shoulder Raise": ["dumbbell", "incline bench"],
    "Dumbbell Lying One-Arm Rear Lateral Raise": ["dumbbell", "incline bench"],
    "Dumbbell Lying Pronation": ["dumbbell", "flat bench"],
    "Dumbbell Lying Rear Lateral Raise": ["dumbbell", "incline bench"],
    "Dumbbell Lying Supination": ["dumbbell", "flat bench"],
    "Dumbbell One-Arm Shoulder Press": ["dumbbell", "bench with back support"],
    "Dumbbell One-Arm Triceps Extension": ["dumbbell", "bench with back support"],
    "Dumbbell Prone Incline Curl": ["dumbbell", "incline bench"],
    "Dumbbell Seated Box Jump": ["dumbbell", "box", "bench"],
    "Dumbbell Seated One-Leg Calf Raise": ["dumbbell", "flat bench", "block"],
    "Dumbbell Shoulder Press": ["dumbbell", "bench with back support"],
    "Dumbbell Squat To A Bench": ["dumbbell", "flat bench"],
    "Dumbbell Step Ups": ["dumbbell", "elevated platform"],
    "Dumbbell Tricep Extension -Pronated Grip": ["dumbbell", "flat bench"],
    "EZ-Bar Skullcrusher": ["e-z curl bar", "flat bench"],
    "External Rotation": ["dumbbell", "flat bench"],
    "Face Pull": ["cable", "rope attachment"],
    "Flat Bench Cable Flyes": ["cable", "flat bench"],
    "Flat Bench Leg Pull-In": ["flat bench"],
    "Flat Bench Lying Leg Raise": ["flat bench"],
    "Flexor Incline Dumbbell Curls": ["dumbbell", "incline bench"],
    "Flutter Kicks": ["flat bench"],
    "Front Barbell Squat": ["barbell", "squat rack"],
    "Front Barbell Squat To A Bench": ["barbell", "squat rack", "box or bench"],
    "Front Incline Dumbbell Raise": ["dumbbell", "incline bench"],
    "Front Raise And Pullover": ["barbell", "flat bench"],
    "Front Squat (Clean Grip)": ["barbell", "squat rack"],
    "Good Morning": ["barbell", "squat rack"],
    "Hammer Grip Incline DB Bench Press": ["dumbbell", "incline bench"],
    "Handstand Push-Ups": ["wall"],
    "Hanging Leg Raise": ["pull-up bar"],
    "Hanging Pike": ["pull-up bar"],
    "Incline Barbell Triceps Extension": ["barbell", "incline bench"],
    "Incline Cable Flye": ["cable", "incline bench"],
    "Incline Dumbbell Bench With Palms Facing In": ["dumbbell", "incline bench"],
    "Incline Dumbbell Curl": ["dumbbell", "incline bench"],
    "Incline Dumbbell Flyes": ["dumbbell", "incline bench"],
    "Incline Dumbbell Flyes - With A Twist": ["dumbbell", "incline bench"],
    "Incline Dumbbell Press": ["dumbbell", "incline bench"],
    "Incline Hammer Curls": ["dumbbell", "incline bench"],
    "Incline Inner Biceps Curl": ["dumbbell", "incline bench"],
    "Incline Push-Up": ["bench or sturdy elevated platform"],
    "Incline Push-Up Close-Grip": ["smith machine bar or sturdy elevated platform"],
    "Incline Push-Up Medium": ["smith machine bar or sturdy elevated platform"],
    "Incline Push-Up Reverse Grip": ["smith machine bar or sturdy elevated platform"],
    "Incline Push-Up Wide": ["smith machine bar or sturdy elevated platform"],
    "JM Press": ["barbell", "flat bench"],
    "Kneeling Cable Crunch With Alternating Oblique Twists": ["cable", "rope attachment"],
    "Kneeling Cable Triceps Extension": ["cable", "bench", "straight bar attachment"],
    "Kneeling High Pulley Row": ["cable", "rope attachment"],
    "Low Cable Triceps Extension": ["cable", "flat bench", "rope attachment"],
    "Low Pulley Row To Neck": ["cable", "rope attachment"],
    "Lying Cable Curl": ["cable", "handle attachment"],
    "Lying Close-Grip Barbell Triceps Extension Behind The Head": ["barbell", "flat bench"],
    "Lying Close-Grip Barbell Triceps Press To Chin": ["barbell or e-z curl bar", "flat bench"],
    "Lying Crossover": ["partner"],
    "Lying Glute": ["partner"],
    "Lying Prone Quadriceps": ["partner"],
    "Lying Triceps Press": ["e-z curl bar or straight bar", "flat bench"],
    "Narrow Stance Squats": ["barbell", "squat rack"],
    "Neck Press": ["barbell", "flat bench", "bench press rack"],
    "One Arm Dumbbell Bench Press": ["dumbbell", "flat bench"],
    "One Arm Dumbbell Preacher Curl": ["dumbbell", "preacher bench"],
    "One Arm Pronated Dumbbell Triceps Extension": ["dumbbell", "flat bench"],
    "One Arm Supinated Dumbbell Triceps Extension": ["dumbbell", "flat bench"],
    "One Leg Barbell Squat": ["barbell", "bench"],
    "One-Arm Dumbbell Row": ["dumbbell", "flat bench"],
    "One-Arm Flat Bench Dumbbell Flye": ["dumbbell", "flat bench"],
    "One-Arm Incline Lateral Raise": ["dumbbell", "incline bench"],
    "Overhead Triceps": ["partner"],
    "Palms-Down Dumbbell Wrist Curl Over A Bench": ["dumbbell", "flat bench"],
    "Palms-Down Wrist Curl Over A Bench": ["barbell", "flat bench"],
    "Palms-Up Barbell Wrist Curl Over A Bench": ["barbell", "flat bench"],
    "Palms-Up Dumbbell Wrist Curl Over A Bench": ["dumbbell", "flat bench"],
    "Pin Presses": ["barbell", "power rack"],
    "Preacher Curl": ["barbell", "preacher bench"],
    "Preacher Hammer Dumbbell Curl": ["dumbbell", "preacher bench"],
    "Pull Through": ["cable", "rope attachment"],
    "Pullups": ["pull-up bar"],
    "Push-Ups With Feet Elevated": ["bench or sturdy elevated platform"],
    "Rack Pull with Bands": ["barbell", "resistance bands", "power rack"],
    "Rack Pulls": ["barbell", "power rack"],
    "Reverse Band Bench Press": ["barbell", "flat bench", "resistance bands", "power rack"],
    "Reverse Band Box Squat": ["barbell", "power rack", "box", "resistance bands"],
    "Reverse Band Deadlift": ["barbell", "resistance bands", "power rack"],
    "Reverse Band Power Squat": ["barbell", "resistance bands", "power rack"],
    "Reverse Band Sumo Deadlift": ["barbell", "resistance bands", "power rack"],
    "Reverse Barbell Preacher Curls": ["e-z curl bar", "preacher bench"],
    "Reverse Cable Curl": ["cable", "handle attachment"],
    "Reverse Grip Triceps Pushdown": ["cable", "handle attachment"],
    "Reverse Triceps Bench Press": ["barbell", "flat bench", "bench press rack"],
    "Romanian Deadlift from Deficit": ["barbell", "raised platform"],
    "Rope Crunch": ["cable", "rope attachment"],
    "Rope Straight-Arm Pulldown": ["cable", "rope attachment"],
    "Seated Barbell Military Press": ["barbell", "bench with back support"],
    "Seated Bent-Over One-Arm Dumbbell Triceps Extension": ["dumbbell", "bench"],
    "Seated Bent-Over Rear Delt Raise": ["dumbbell", "bench"],
    "Seated Bent-Over Two-Arm Dumbbell Triceps Extension": ["dumbbell", "bench"],
    "Seated Biceps": ["partner"],
    "Seated Close-Grip Concentration Barbell Curl": ["barbell", "flat bench"],
    "Seated Dumbbell Curl": ["dumbbell", "flat bench"],
    "Seated Dumbbell Inner Biceps Curl": ["dumbbell", "flat bench"],
    "Seated Dumbbell Palms-Down Wrist Curl": ["dumbbell", "flat bench"],
    "Seated Dumbbell Palms-Up Wrist Curl": ["dumbbell", "flat bench"],
    "Seated Dumbbell Press": ["dumbbell", "bench with back support"],
    "Seated Flat Bench Leg Pull-In": ["flat bench"],
    "Seated Front Deltoid": ["partner"],
    "Seated Glute": ["partner"],
    "Seated Good Mornings": ["barbell", "box or bench"],
    "Seated Leg Tucks": ["flat bench"],
    "Seated One-Arm Dumbbell Palms-Down Wrist Curl": ["dumbbell", "flat bench"],
    "Seated One-Arm Dumbbell Palms-Up Wrist Curl": ["dumbbell", "flat bench"],
    "Seated Side Lateral Raise": ["dumbbell", "flat bench"],
    "Seated Triceps Press": ["dumbbell", "flat bench"],
    "Smith Incline Shoulder Raise": ["smith machine", "incline bench"],
    "Smith Machine Bench Press": ["smith machine", "flat bench"],
    "Smith Machine Close-Grip Bench Press": ["smith machine", "flat bench"],
    "Smith Machine Decline Press": ["smith machine", "decline bench"],
    "Smith Machine Hip Raise": ["smith machine", "bench"],
    "Smith Machine Incline Bench Press": ["smith machine", "incline bench"],
    "Smith Machine Overhead Shoulder Press": ["smith machine", "bench with back support"],
    "Smith Single-Leg Split Squat": ["smith machine", "bench"],
    "Speed Band Overhead Triceps": ["bands", "bench"],
    "Speed Box Squat": ["barbell", "box"],
    "Spider Curl": ["e-z curl bar", "incline bench"],
    "Squat with Bands": ["barbell", "resistance bands", "squat rack"],
    "Squat with Chains": ["barbell", "chains", "squat rack"],
    "Standing One-Arm Dumbbell Curl Over Incline Bench": ["dumbbell", "incline bench"],
    "Standing Palm-In One-Arm Dumbbell Press": ["dumbbell", "stable support"],
    "Standing Rope Crunch": ["cable", "rope attachment"],
    "Standing Towel Triceps Extension": ["towel", "partner"],
    "Step-up with Knee Raise": ["box or bench"],
    "Straight Bar Bench Mid Rows": ["barbell", "flat bench"],
    "Straight Raises on Incline Bench": ["barbell", "incline bench"],
    "Straight-Arm Dumbbell Pullover": ["dumbbell", "flat bench"],
    "Sumo Deadlift with Bands": ["barbell", "resistance bands"],
    "Sumo Deadlift with Chains": ["barbell", "chains"],
    "Tate Press": ["dumbbell", "flat bench"],
    "Triceps Overhead Extension with Rope": ["cable", "rope attachment"],
    "Triceps Pushdown - Rope Attachment": ["cable", "rope attachment"],
    "Triceps Pushdown - V-Bar Attachment": ["cable", "v-bar attachment"],
    "Two-Arm Dumbbell Preacher Curl": ["dumbbell", "preacher bench"],
    "Upright Cable Row": ["cable", "straight bar attachment"],
    "V-Bar Pullup": ["pull-up bar", "v-bar attachment"],
    "Weighted Crunches": ["medicine ball", "bench"],
    "Weighted Sissy Squat": ["weight plate", "squat rack"],
    "Wide Stance Barbell Squat": ["barbell", "squat rack"],
    "Wide-Grip Barbell Bench Press": ["barbell", "flat bench", "bench press rack"],
    "Wide-Grip Decline Barbell Bench Press": ["barbell", "decline bench", "bench press rack"],
    "Zercher Squats": ["barbell", "squat rack"],
    "Zottman Preacher Curl": ["dumbbell", "preacher bench"],
}

equipment_corrections = {
    "Incline Bench Pull": ["dumbbell", "incline bench"],
    "Weighted Squat": ["two flat benches", "weighted belt", "weight plates"],
    "Bosu Ball Cable Crunch With Side Bends": ["cable", "bosu ball"],
    "Close-Grip EZ-Bar Curl with Band": ["e-z curl bar", "bands"],
    "Speed Box Squat": ["barbell", "box", "resistance bands"],
    "Quick Leap": ["box"],
    "Single-Leg Stride Jump": ["box"],
    "Stride Jump Crossover": ["box"],
    "Lying Bent Leg Groin": ["partner"],
    "Lying Hamstring": ["partner"],
    "Standing Hamstring and Calf Stretch": ["belt, band, or rope"],
    "On-Your-Back Quad Stretch": ["flat bench or step"],
    "Weighted Sit-Ups - With Bands": ["resistance band", "decline bench", "secure anchor"],
    "Decline Smith Press": ["smith machine", "decline bench"],
    "Cable Seated Lateral Raise": ["cable", "flat bench"],
    "Cable Wrist Curl": ["cable", "flat bench", "straight bar attachment"],
    "Lying Dumbbell Tricep Extension": ["dumbbell", "flat bench"],
    "Band Skull Crusher": ["bands", "bench", "secure anchor"],
}
equipment_updates.update(equipment_corrections)

for exercise in exercises:
    if exercise["name"] in equipment_updates:
        exercise["required_items"] = equipment_updates[exercise["name"]]
    elif exercise["equipment"] == "body only":
        exercise["required_items"] = []
    elif exercise["equipment"] is not None:
        exercise["required_items"] = [exercise["equipment"]]
    else:
        exercise["required_items"] = None
    

print("Total exercises:", len(exercises))
print("First exercise:")
print(exercises[0])

gym_equipment = [
    "barbell",
    "cable",
    "machine",
    "smith machine",
    "e-z curl bar"
]

for exercise in exercises:
    items = exercise["required_items"]

    if items is None:
        exercise["locations"] = None

    elif items == []:
        exercise["locations"] = ["home", "campus", "gym", "outdoors"]

    elif any(item in gym_equipment for item in items):
        exercise["locations"] = ["gym"]

    elif items in [
        ["dumbbell"],
        ["kettlebells"],
        ["bands"],
        ["medicine ball"],
        ["exercise ball"],
        ["foam roll"]
    ]:
        exercise["locations"] = ["home", "campus", "gym"]

    elif items in [
        ["chair"],
        ["belt, band, or rope"],
        ["box or bench"],
        ["bar", "rack"],
        ["pull-up bar"],
        ["rack"],
        ["step"],
        ["wall"],
        ["wall or doorway"],
        ["partner"],
        ["partner or stable foot support"]
    ]:
        exercise["locations"] = ["home", "campus", "gym"]

    else:
        home_campus_gym = [
            "ab roller",
            "balance board",
            "bench",
            "bench or box",
            "bicycle",
            "chains",
            "cone",
            "cones",
            "flat bench",
            "jump rope",
            "massage ball or roller",
            "muscle roller or rolling pin",
            "raised platform",
            "raised steps",
            "resistance band",
            "rope or straps",
            "suspension straps",
            "wall or stable support",
            "weight plate",
            "weight plates",
            "wrist roller",
            "cones or hurdles",
            "high box or bench",
            "hurdles",
            "multiple plyometric boxes",
            "plyometric box",
            "pull-up bar",
            "raised steps",
            "resistance band",
            "skates",
            "suspension straps",
            "two heavy weights",
            "two sturdy elevated platforms",
        ]

        gym_only = [
            "Conan's wheel apparatus",
            "atlas stone",
            "atlas stone trainer",
            "axle bar",
            "car deadlift apparatus",
            "circus dumbbell",
            "hyperextension bench",
            "prowler sled",
            "rickshaw apparatus",
            "strongman crucifix apparatus",
            "strongman log",
            "strongman yoke",
            "trap bar",
            "weighted keg",
            "weighted sled",
            "climbing rope",
            "heavy punching bag",
            "parallel bars",
            "pull-up apparatus",
            "pull-up bar or lat pulldown machine",
            "two cable handles",
            "large tire",
        ]

        if items and all(item in home_campus_gym for item in items):
            exercise["locations"] = ["home", "campus", "gym"]

        elif items and any(item in gym_only for item in items):
            exercise["locations"] = ["gym"]

        else:
            special_locations = {
            "Battling Ropes": ["gym", "outdoors"],
            "Bench Dips": ["home", "campus", "gym"],
            "Bench Jump": ["home", "campus", "gym"],
            "Donkey Calf Raises": ["home", "campus", "gym"],
            "Decline Crunch": ["gym"],
            "Hyperextensions With No Hyperextension Bench": ["home", "campus", "gym"],
            "Natural Glute Ham Raise": ["gym"],
            "Russian Twist": ["home", "campus", "gym"],
            "Inverted Row with Straps": ["home", "campus", "gym"],
            "Overhead Lat": ["home", "campus", "gym"],
            "Platform Hamstring Slides": ["gym"],
            "Power Stairs": ["gym"],
            "Ring Dips": ["gym"],
            "Sandbag Load": ["gym"],
            "Seated Band Hamstring Curl": ["home", "campus", "gym"],
            "Seated Head Harness Neck Resistance": ["gym"],
            "Sledgehammer Swings": ["gym", "outdoors"],
            "Suspended Fallout": ["home", "campus", "gym"],
            "Suspended Push-Up": ["home", "campus", "gym"],
            "Suspended Reverse Crunch": ["home", "campus", "gym"],
            "Suspended Row": ["home", "campus", "gym"],
            "Suspended Split Squat": ["home", "campus", "gym"],
            "Weighted Pull Ups": ["gym"],
            "Weighted Sit-Ups - With Bands": ["home", "campus", "gym"],
            "Close-Grip Push-Up off of a Dumbbell": ["home", "campus", "gym"],
            "Gorilla Chin/Crunch": ["home", "campus", "gym"],
            "Wide-Grip Rear Pull-Up": ["home", "campus", "gym"],
        }
            exercise["locations"] = special_locations.get(exercise["name"])

gym_keywords = [
    "barbell",
    "cable",
    "smith machine",
    "squat rack",
    "power rack",
    "bench press rack",
    "preacher bench",
    "e-z curl bar",
    "weight plates",
    "chains",
    "boards",
]

all_location_exercises = {
    "Handstand Push-Ups",
    "Incline Push-Up",
    "Lying Crossover",
    "Lying Glute",
    "Lying Prone Quadriceps",
    "Overhead Triceps",
    "Push-Ups With Feet Elevated",
    "Seated Biceps",
    "Seated Front Deltoid",
    "Seated Glute",
    "Standing Towel Triceps Extension",
    "Step-up with Knee Raise",
}

gym_pullup_exercises = {
    "Chin-Up",
    "Pullups",
    "Hanging Leg Raise",
    "Hanging Pike",
    "V-Bar Pullup",
}
location_updates = {
    "Quick Leap": ["home", "campus", "gym"],
    "Single-Leg Stride Jump": ["home", "campus", "gym"],
    "Stride Jump Crossover": ["home", "campus", "gym"],
    "Incline Push-Up Close-Grip": ["home", "campus", "gym"],
    "Incline Push-Up Medium": ["home", "campus", "gym"],
    "Incline Push-Up Reverse Grip": ["home", "campus", "gym"],
    "Incline Push-Up Wide": ["home", "campus", "gym"],
}
for exercise in exercises:
    name = exercise["name"]
    items = exercise["required_items"]

    if items is None:
        continue
    if name in location_updates:
        exercise["locations"] = location_updates[name]
        continue
    if exercise["locations"] is not None:
        continue
    if name in all_location_exercises:
        exercise["locations"] = ["home", "campus", "gym", "outdoors"]
    elif name in gym_pullup_exercises:
        exercise["locations"] = ["gym"]
    elif any(
        keyword in item.lower()
        for item in items
        for keyword in gym_keywords
    ):
        exercise["locations"] = ["gym"]
    elif items:
        exercise["locations"] = ["home", "campus", "gym"]

valid_locations = {"home", "campus", "gym", "outdoors"}
assert len(exercises) == 876, "Unexpected number of exercises"
assert len({exercise["id"] for exercise in exercises}) == len(exercises), "Duplicate IDs"
for exercise in exercises:
    assert isinstance(exercise["required_items"], list), exercise["name"]
    assert all(isinstance(item, str) and item.strip() for item in exercise["required_items"]), exercise["name"]
    assert isinstance(exercise["locations"], list) and exercise["locations"], exercise["name"]
    assert set(exercise["locations"]) <= valid_locations, exercise["name"]
    assert exercise["level"] in {"beginner", "intermediate", "expert"}, exercise["name"]

with open("data/exercises_prepared.json", "w", encoding="utf-8") as file:
    json.dump(exercises, file, indent=4)

print("Prepared dataset saved successfully!")

missing_items = 0
for exercise in exercises:
    if exercise["required_items"] is None:
        missing_items += 1
print("Exercises needing equipment review:", missing_items)

print("\nExercises still needing review:")
for exercise in exercises:
    if exercise["required_items"] is None:
        print(exercise["name"])

location_review = 0
for exercise in exercises:
    if exercise["locations"] is None:
        location_review += 1
print("Exercises needing location review:", location_review)

equipment_to_review = {}

for exercise in exercises:
    if exercise["locations"] is None:
        for item in exercise["required_items"]:
            if item not in equipment_to_review:
                equipment_to_review[item] = 0

            equipment_to_review[item] += 1

print("\nEquipment needing location rules:")

for item, count in sorted(equipment_to_review.items()):
    print(item, ":", count)

print("\nExercises still needing location review:")
for exercise in exercises:
    if exercise["locations"] is None:
        print("Name:", exercise["name"])
        print("Required items:", exercise["required_items"])
        print()


        
        




