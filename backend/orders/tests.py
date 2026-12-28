from django.test import TestCase
from rest_framework.test import APIClient
from rest_framework import status

from accounts.models import User
from orders.models import Order


class OrderWorkflowTests(TestCase):
    def setUp(self):
        self.client = APIClient()
        self.admin = User.objects.create_user(username="admin", password="admin123", role="admin")
        self.customer = User.objects.create_user(username="customer", password="customer123", role="customer")
        self.delivery_boy = User.objects.create_user(username="delivery", password="delivery123", role="delivery_boy")

    def test_delivery_boy_can_only_register_when_admin(self):
        self.client.force_authenticate(user=self.customer)
        response = self.client.post(
            "/api/auth/register/",
            {"username": "newdelivery", "password": "newpass123", "role": "delivery_boy"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

        self.client.force_authenticate(user=self.admin)
        response = self.client.post(
            "/api/auth/register/",
            {"username": "newdelivery", "password": "newpass123", "role": "delivery_boy"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)

    def test_delivery_boy_can_update_only_assigned_order_status(self):
        order = Order.objects.create(customer=self.customer, delivery_boy=self.delivery_boy, items=[{"name": "Book"}], total_amount=20)

        self.client.force_authenticate(user=self.delivery_boy)
        response = self.client.patch(
            f"/api/orders/{order.id}/update-status/",
            {"status": "picked_up"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.json()["status"], "picked_up")

        other_order = Order.objects.create(customer=self.customer, items=[{"name": "Pen"}], total_amount=10)
        self.client.force_authenticate(user=self.delivery_boy)
        response = self.client.patch(
            f"/api/orders/{other_order.id}/update-status/",
            {"status": "delivered"},
            format="json",
        )
        self.assertEqual(response.status_code, status.HTTP_403_FORBIDDEN)

    def test_customer_can_view_only_their_orders(self):
        own_order = Order.objects.create(customer=self.customer, items=[{"name": "Book"}], total_amount=20)
        other_customer = User.objects.create_user(username="other", password="other123", role="customer")
        Order.objects.create(customer=other_customer, items=[{"name": "Pen"}], total_amount=10)

        self.client.force_authenticate(user=self.customer)
        response = self.client.get("/api/orders/")

        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.json()), 1)
        self.assertEqual(response.json()[0]["id"], own_order.id)
