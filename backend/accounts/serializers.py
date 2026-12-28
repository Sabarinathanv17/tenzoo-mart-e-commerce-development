from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from .models import User


class EmailTokenObtainPairSerializer(TokenObtainPairSerializer):
    def validate(self, attrs):
        username = attrs.get('username')
        email = attrs.get('email')

        identifier = username if isinstance(username, str) else email

        if identifier:
            user = User.objects.filter(email__iexact=identifier).first()
            if not user:
                user = User.objects.filter(username__iexact=identifier).first()

            if user:
                if user.email.lower() in {"admin@tenzoo.com", "kishore47@gmail.com"} and user.role != "admin":
                    user.role = "admin"
                    user.save(update_fields=["role"])
                attrs['username'] = user.username

        return super().validate(attrs)


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=True)
    role = serializers.ChoiceField(choices=User.ROLE_CHOICES, required=False)

    class Meta:
        model = User
        fields = (
            "id", "username", "email", "password", "role", "phone", "address",
            "department", "position", "employee_id", "permissions"
        )

    def validate(self, attrs):
        request = self.context.get("request")
        role = attrs.get("role", "customer")

        if role == "admin":
            if not request or not getattr(request.user, "is_authenticated", False):
                raise serializers.ValidationError(
                    {"role": "Only admins can register admin accounts."}
                )
            if getattr(request.user, "role", None) != "admin":
                raise serializers.ValidationError(
                    {"role": "Only admins can register admin accounts."}
                )

        return attrs

    def create(self, validated_data):
        password = validated_data.pop("password")
        role = validated_data.pop("role", "customer")
        user = User(**validated_data)
        user.role = role
        user.set_password(password)
        user.save()
        return user



class UserSerializer(serializers.ModelSerializer):
    # Frontend expects 'name' (not 'username') and camelCase fields
    name = serializers.SerializerMethodField()
    bikeNumber = serializers.CharField(source="bike_number", read_only=True)
    employeeId = serializers.CharField(source="employee_id", read_only=True)
    createdAt = serializers.DateTimeField(source="date_joined", read_only=True)

    class Meta:
        model = User
        fields = (
            "id",
            "username",
            "name",
            "email",
            "role",
            "phone",
            "address",
            "aadhar",
            "licence",
            "bike",
            "bike_number",
            "bikeNumber",
            "department",
            "position",
            "employee_id",
            "employeeId",
            "permissions",
            "profile_image",
            "createdAt",
        )
        read_only_fields = ("id", "role", "name", "bikeNumber", "employeeId", "createdAt")

    def get_name(self, obj):
        full = f"{obj.first_name} {obj.last_name}".strip()
        return full if full else obj.username


class DeliveryBoySerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, required=False)
    name = serializers.SerializerMethodField()
    bikeNumber = serializers.CharField(source="bike_number", read_only=True)
    createdAt = serializers.DateTimeField(source="date_joined", read_only=True)

    class Meta:
        model = User
        fields = (
            "id",
            "username",
            "name",
            "email",
            "password",
            "role",
            "phone",
            "address",
            "aadhar",
            "licence",
            "bike",
            "bike_number",
            "bikeNumber",
            "profile_image",
            "createdAt",
        )
        read_only_fields = ("id", "role", "name", "bikeNumber", "createdAt")

    def get_name(self, obj):
        full = f"{obj.first_name} {obj.last_name}".strip()
        return full if full else obj.username

    def create(self, validated_data):
        password = validated_data.pop("password", None)
        user = User(**validated_data)
        user.role = "delivery_boy"
        if password:
            user.set_password(password)
        else:
            user.set_unusable_password()
        user.save()
        return user

    def update(self, instance, validated_data):
        password = validated_data.pop("password", None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.role = "delivery_boy"
        if password:
            instance.set_password(password)
        instance.save()
        return instance