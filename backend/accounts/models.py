from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    ROLE_CHOICES = (
        ("admin", "Admin"),
        ("customer", "Customer"),
        ("delivery_boy", "Delivery Boy"),
        ("employee", "Employee"),
    )

    role = models.CharField(
        max_length=20,
        choices=ROLE_CHOICES,
        default="customer"
    )

    phone = models.CharField(max_length=15, blank=True)
    address = models.TextField(blank=True)
    aadhar = models.CharField(max_length=20, blank=True)
    licence = models.CharField(max_length=50, blank=True)
    bike = models.CharField(max_length=100, blank=True)
    bike_number = models.CharField(max_length=20, blank=True)

    # Employee specific fields
    department = models.CharField(max_length=50, blank=True)
    position = models.CharField(max_length=100, blank=True)
    employee_id = models.CharField(max_length=20, blank=True)
    permissions = models.JSONField(default=dict, blank=True)

    profile_image = models.ImageField(
        upload_to="profiles/",
        blank=True,
        null=True
    )

    def is_admin(self):
        return self.role == "admin"

    def is_delivery_boy(self):
        return self.role == "delivery_boy"

    def is_employee(self):
        return self.role == "employee"

    def is_customer(self):
        return self.role == "customer"

    def __str__(self):
        return self.username