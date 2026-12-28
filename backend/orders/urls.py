from django.urls import path

from .views import AssignDeliveryBoyView, OrderDetailView, OrderListCreateView, UpdateOrderStatusView

urlpatterns = [
    path("", OrderListCreateView.as_view(), name="order-list-create"),
    path("<int:pk>/", OrderDetailView.as_view(), name="order-detail"),
    path("<int:pk>/assign-delivery-boy/", AssignDeliveryBoyView.as_view(), name="assign-delivery-boy"),
    path("<int:pk>/update-status/", UpdateOrderStatusView.as_view(), name="update-order-status"),
]
