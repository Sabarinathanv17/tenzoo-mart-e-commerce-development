from django.contrib import admin
from .models import Product

@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = (
        "name",
        "price",
        "rating",
        "reviews",
        "stock",
        "category",
    )

    fields = (
        "name",
        "description",
        "price",
        "rating",
        "reviews",
        "stock",
        "image",
        "category",
    )