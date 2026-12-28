from django.contrib import admin
from .models import User


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = (
        "username",
        "email",
        "role",
        "phone",
    )

    list_filter = ("role",)

    search_fields = (
        "username",
        "email",
        "phone",
    )

# The following customizations were originally limiting the admin view to only delivery_boy users.
# They have been commented out to allow the Django admin site to display and manage all user types.
# If you need specific behavior for delivery_boy creation, consider adding a separate admin class.
#
# def get_queryset(self, request):
#     return super().get_queryset(request).filter(
#         role="delivery_boy"
#     )
#
# def save_model(self, request, obj, form, change):
#     obj.role = "delivery_boy"
#
#     if not change:
#         obj.set_unusable_password()
#
#     super().save_model(request, obj, form, change)