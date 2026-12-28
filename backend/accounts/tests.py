from django.test import TestCase
from django.urls import reverse
from rest_framework import status
from rest_framework.test import APIClient

from .models import User


class DeliveryBoyApiTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_user(
            username="admin",
            email="admin@example.com",
            password="admin123",
            role="admin",
        )
        self.client.force_authenticate(user=self.admin)

    def test_delivery_boy_route_exists_under_auth_prefix(self):
        response = self.client.get("/api/auth/delivery-boys/")
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_demo_admin_login_upgrades_role_to_admin(self):
        user = User.objects.create_user(
            username="demo-admin",
            email="admin@tenzoo.com",
            password="admin123",
            role="customer",
        )

        response = self.client.post(
            "/api/auth/login/",
            {"username": "admin@tenzoo.com", "password": "admin123"},
            format="json",
        )

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        user.refresh_from_db()
        self.assertEqual(user.role, "admin")

    def test_admin_can_create_and_manage_delivery_boys(self):
        create_response = self.client.post(
            reverse("delivery-boy-list"),
            {
                "username": "driver1",
                "email": "driver1@example.com",
                "password": "driver123",
                "phone": "9876543210",
                "address": "Madurai",
                "aadhar": "123456789012",
                "licence": "TN12345",
                "bike": "Honda Shine",
                "bike_number": "TN01AB1234",
            },
            format="json",
        )

        self.assertEqual(create_response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(create_response.json()["role"], "delivery_boy")

        delivery_boy_id = create_response.json()["id"]
        detail_url = reverse("delivery-boy-detail", args=[delivery_boy_id])

        update_response = self.client.patch(
            detail_url,
            {"phone": "9999999999"},
            format="json",
        )
        self.assertEqual(update_response.status_code, status.HTTP_200_OK)
        self.assertEqual(update_response.json()["phone"], "9999999999")

        delete_response = self.client.delete(detail_url)
        self.assertEqual(delete_response.status_code, status.HTTP_204_NO_CONTENT)
