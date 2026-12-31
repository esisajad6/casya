from django.urls import path

from .views import (
    ConsultationRequestDetailView,
    ConsultationRequestListCreateView,
)

urlpatterns = [
    path(
        "",
        ConsultationRequestListCreateView.as_view(),
        name="consultation-list-create",
    ),
    path(
        "<int:pk>",
        ConsultationRequestDetailView.as_view(),
        name="consultation-detail",
    ),
]
