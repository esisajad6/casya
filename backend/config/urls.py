from django.urls import include, path

from core.views import HealthCheck

urlpatterns = [
    path("api/health/", HealthCheck.as_view(), name="health_check"),
    path("api/health", HealthCheck.as_view(), name="health_check_no_slash"),
    path("api/auth/", include("accounts.urls")),
    path("api/auth", include("accounts.urls")),
    path("api/consultations/", include("consultations.urls")),
    path("api/consultations", include("consultations.urls")),
    path("api/cases/", include("cases.urls")),
    path("api/blog/", include("blog.urls")),
]
