from django.db import migrations, models


class Migration(migrations.Migration):

    dependencies = [
        ("accounts", "0001_initial"),
    ]

    operations = [
        migrations.AlterField(
            model_name="user",
            name="role",
            field=models.CharField(
                choices=[("admin", "Admin"), ("customer", "Customer"), ("delivery_boy", "Delivery Boy")],
                default="customer",
                max_length=20,
            ),
        ),
    ]
