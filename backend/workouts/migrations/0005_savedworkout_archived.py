from django.db import migrations, models


class Migration(migrations.Migration):
    dependencies = [
        ("workouts", "0004_fitnessgoal"),
    ]

    operations = [
        migrations.AddField(
            model_name="savedworkout",
            name="archived",
            field=models.BooleanField(default=False),
        ),
    ]
