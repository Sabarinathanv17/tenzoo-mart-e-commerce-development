from django.db import models
from categories.models import Category


class Product(models.Model):
    name = models.CharField(max_length=200)
    description = models.TextField()

    price = models.DecimalField(max_digits=10, decimal_places=2)

    rating = models.DecimalField(
        max_digits=2,
        decimal_places=1,
        default=4.5
    )

    reviews = models.PositiveIntegerField(default=0)

    stock = models.PositiveIntegerField(default=0)

    image = models.ImageField(
        upload_to="products/",
        blank=True,
        null=True
    )

    category = models.ForeignKey(
        Category,
        on_delete=models.CASCADE,
        related_name="products"
    )

    unit = models.CharField(max_length=50, blank=True, default="1 unit")
    badge = models.CharField(max_length=100, blank=True, default="")

    # Multi-gallery images, highlights, and specifications
    images = models.JSONField(blank=True, default=list)
    highlights = models.JSONField(blank=True, default=list)
    specifications = models.JSONField(blank=True, default=dict)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)


    def __str__(self):
        return self.name
    

CATEGORY_CHOICES = (
    ("electronics", "Electronics"), 
    ("fashion", "Fashion"),
    ("home", "Home"),
    ("beauty", "Beauty"),
    ("sports", "Sports"),
    ("toys", "Toys"),
    ("books", "Books"),
    ("automotive", "Automotive"),
    ("grocery", "Grocery"),
    ("health", "Health"),
    ("jewelry", "Jewelry"),
    ("music", "Music"),
    ("office", "Office"),
    ("pet", "Pet"),
    ("shoes", "Shoes"),
    ("tools", "Tools"),
    ("video_games", "Video Games"),
    ("other", "Other"),
)