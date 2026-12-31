from django.urls import path

from core.views import HealthCheck

urlpatterns = [
    path("api/health/", HealthCheck.as_view(), name="health_check"),
]
