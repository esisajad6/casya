from rest_framework.routers import DefaultRouter

from .views import CaseDocumentViewSet, CaseViewSet

router = DefaultRouter()
router.register(
    r"(?P<case_id>[^/.]+)/documents", CaseDocumentViewSet, basename="case-document"
)
router.register(r"", CaseViewSet, basename="case")

urlpatterns = router.urls
