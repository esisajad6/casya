from django.urls import re_path
from rest_framework.routers import DefaultRouter

from .views import CaseChatView, CaseDocumentViewSet, CaseViewSet

router = DefaultRouter()
router.register(
    r"(?P<case_id>[^/.]+)/documents", CaseDocumentViewSet, basename="case-document"
)
router.register(r"", CaseViewSet, basename="case")

urlpatterns = router.urls + [
    re_path(r"(?P<case_id>[^/.]+)/chat/", CaseChatView.as_view(), name="case-chat")
]
