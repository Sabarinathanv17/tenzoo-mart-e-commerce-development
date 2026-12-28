import random
import string

from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from accounts.models import User
from .models import Order
from .serializers import OrderSerializer


def generate_otp(length=4):
    return ''.join(random.choices(string.digits, k=length))


def generate_tracking():
    return 'TZ' + ''.join(random.choices(string.ascii_uppercase + string.digits, k=8))


class OrderListCreateView(generics.ListCreateAPIView):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_admin() or user.is_employee():
            return Order.objects.select_related("customer", "delivery_boy").all()
        if user.is_delivery_boy():
            return Order.objects.select_related("customer", "delivery_boy").filter(delivery_boy=user)
        return Order.objects.select_related("customer", "delivery_boy").filter(customer=user)

    def perform_create(self, serializer):
        serializer.save(
            customer=self.request.user,
            tracking_number=generate_tracking(),
            delivery_otp=generate_otp(),
        )


class OrderDetailView(generics.RetrieveAPIView):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_admin() or user.is_employee():
            return Order.objects.select_related("customer", "delivery_boy").all()
        if user.is_delivery_boy():
            return Order.objects.select_related("customer", "delivery_boy").filter(delivery_boy=user)
        return Order.objects.select_related("customer", "delivery_boy").filter(customer=user)


class AssignDeliveryBoyView(generics.UpdateAPIView):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Order.objects.select_related("customer", "delivery_boy").all()

    def update(self, request, *args, **kwargs):
        try:
            order = self.get_object()
        except Exception:
            return Response({"detail": "Order not found."}, status=status.HTTP_404_NOT_FOUND)

        if not request.user.is_admin():
            return Response(
                {"detail": "Only admins can assign delivery boys."},
                status=status.HTTP_403_FORBIDDEN,
            )

        delivery_boy_id = request.data.get("delivery_boy")
        if not delivery_boy_id:
            return Response(
                {"detail": "delivery_boy is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        # Validate that delivery_boy_id is a valid integer (not a local frontend ID like "user_123")
        try:
            delivery_boy_id = int(delivery_boy_id)
        except (ValueError, TypeError):
            return Response(
                {"detail": f"Invalid delivery_boy id '{delivery_boy_id}'. Must be a numeric backend user ID."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            delivery_boy = User.objects.get(pk=delivery_boy_id, role="delivery_boy")
        except User.DoesNotExist:
            return Response(
                {"detail": f"Delivery boy with id {delivery_boy_id} not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        order.delivery_boy = delivery_boy
        # Auto-advance status to accepted when assigning
        if order.status in ("pending", "confirmed"):
            order.status = "accepted"
        order.save(update_fields=["delivery_boy_id", "status", "updated_at"])
        serializer = self.get_serializer(order)
        return Response(serializer.data, status=status.HTTP_200_OK)


class UpdateOrderStatusView(generics.UpdateAPIView):
    serializer_class = OrderSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        return Order.objects.select_related("customer", "delivery_boy").all()

    def update(self, request, *args, **kwargs):
        try:
            order = self.get_object()
        except Exception:
            return Response({"detail": "Order not found."}, status=status.HTTP_404_NOT_FOUND)

        user = request.user

        # Allow admin to update any order status
        if user.is_admin():
            pass
        elif user.is_delivery_boy():
            # Delivery boy can only update orders assigned to them
            if order.delivery_boy_id != user.id:
                return Response(
                    {"detail": "You can only update orders assigned to you."},
                    status=status.HTTP_403_FORBIDDEN,
                )
        else:
            return Response(
                {"detail": "Only admins or assigned delivery boys can update order status."},
                status=status.HTTP_403_FORBIDDEN,
            )

        new_status = request.data.get("status")
        if not new_status:
            return Response(
                {"detail": "status is required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        valid_statuses = list(dict(Order.STATUS_CHOICES).keys())
        if new_status not in valid_statuses:
            return Response(
                {"detail": f"Invalid status '{new_status}'. Valid: {valid_statuses}"},
                status=status.HTTP_400_BAD_REQUEST,
            )

        order.status = new_status
        order.save(update_fields=["status", "updated_at"])
        serializer = self.get_serializer(order)
        return Response(serializer.data, status=status.HTTP_200_OK)
