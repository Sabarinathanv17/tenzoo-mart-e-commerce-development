from rest_framework import serializers

from accounts.models import User
from .models import Order


class OrderSerializer(serializers.ModelSerializer):
    # Customer info (read only)
    customer_id = serializers.IntegerField(source="customer.id", read_only=True)
    customer_name = serializers.CharField(source="customer.username", read_only=True)
    customer_email = serializers.EmailField(source="customer.email", read_only=True)
    customer_phone = serializers.CharField(source="customer.phone", read_only=True)

    # Delivery boy info (read only exposition)
    delivery_boy_name = serializers.CharField(
        source="delivery_boy.username", read_only=True, default=None
    )
    delivery_boy_phone = serializers.CharField(
        source="delivery_boy.phone", read_only=True, default=None
    )
    delivery_boy_bike = serializers.CharField(
        source="delivery_boy.bike", read_only=True, default=None
    )
    delivery_boy_bike_number = serializers.CharField(
        source="delivery_boy.bike_number", read_only=True, default=None
    )

    # Writable FK for assignment
    delivery_boy = serializers.PrimaryKeyRelatedField(
        queryset=User.objects.filter(role="delivery_boy"),
        allow_null=True,
        required=False
    )

    class Meta:
        model = Order
        fields = (
            "id",
            "customer_id",
            "customer_name",
            "customer_email",
            "customer_phone",
            "delivery_boy",
            "delivery_boy_name",
            "delivery_boy_phone",
            "delivery_boy_bike",
            "delivery_boy_bike_number",
            "items",
            "total_amount",
            "shipping_address",
            "status",
            "payment_method",
            "payment_status",
            "tracking_number",
            "delivery_otp",
            "delivery_notes",
            "created_at",
            "updated_at",
        )
        read_only_fields = (
            "id",
            "customer_id",
            "customer_name",
            "customer_email",
            "customer_phone",
            "delivery_boy_name",
            "delivery_boy_phone",
            "delivery_boy_bike",
            "delivery_boy_bike_number",
            "created_at",
            "updated_at",
        )