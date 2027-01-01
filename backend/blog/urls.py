from rest_framework.routers import DefaultRouter

from .views import PostViewSet, SitePageViewSet

router = DefaultRouter()
router.register(r"site-pages", SitePageViewSet, basename="sitepage")
router.register(r"", PostViewSet, basename="post")

urlpatterns = router.urls
