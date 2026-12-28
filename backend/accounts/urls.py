from django.urls import path
from rest_framework_simplejwt.views import TokenRefreshView

from .views import (
    LoginView,
    RegisterView,
    ProfileView,
    UserListView,
    DeliveryBoyListCreateView,
    DeliveryBoyDetailView,
)

urlpatterns = [
    path("register/", RegisterView.as_view(), name="register"),
    path("login/", LoginView.as_view(), name="login"),
    path("refresh/", TokenRefreshView.as_view(), name="refresh"),
    path("profile/", ProfileView.as_view(), name="profile"),
    path("users/", UserListView.as_view(), name="user-list"),

    path(
        "delivery-boys/",
        DeliveryBoyListCreateView.as_view(),
        name="delivery-boy-list",
    ),
    path(
        "delivery-boys/<int:pk>/",
        DeliveryBoyDetailView.as_view(),
        name="delivery-boy-detail",
    ),
]