from rest_framework import serializers
from categories.models import Category
from .models import Product


class ProductSerializer(serializers.ModelSerializer):
    # Allow passing category as a name string
    category = serializers.SlugRelatedField(
        queryset=Category.objects.all(),
        slug_field='name'
    )
    category_name = serializers.CharField(source="category.name", read_only=True)

    # Frontend camelCase compatibility
    originalPrice = serializers.SerializerMethodField()
    inStock = serializers.SerializerMethodField()
    seller = serializers.SerializerMethodField()
    features = serializers.SerializerMethodField()
    addedBy = serializers.CharField(default='', read_only=True)
    addedAt = serializers.DateTimeField(source="created_at", read_only=True)

    # Additional supermarket fields (stored in model or computed)
    unit = serializers.CharField(default='1 unit', allow_blank=True, required=False)
    badge = serializers.CharField(default='', allow_blank=True, required=False)

    class Meta:
        model = Product
        fields = (
            "id",
            "name",
            "description",
            "price",
            "originalPrice",
            "rating",
            "reviews",
            "stock",
            "inStock",
            "image",
            "category",
            "category_name",
            "seller",
            "features",
            "unit",
            "badge",
            "images",
            "highlights",
            "specifications",
            "addedBy",
            "addedAt",
            "created_at",
            "updated_at",
        )
        read_only_fields = ("id", "originalPrice", "inStock", "seller", "features", "addedBy", "addedAt", "created_at", "updated_at", "category_name")


    def get_originalPrice(self, obj):
        return float(obj.price)

    def get_inStock(self, obj):
        return obj.stock > 0

    def get_seller(self, obj):
        return "Tenzoo Mart"

    def get_features(self, obj):
        return []

    def to_representation(self, instance):
        data = super().to_representation(instance)
        # Ensure image is a full URL if it exists
        request = self.context.get('request')
        if data.get('image') and request:
            if not str(data['image']).startswith('http'):
                data['image'] = request.build_absolute_uri(data['image'])
        return data
