from django.utils import timezone
from rest_framework import viewsets
from rest_framework.permissions import SAFE_METHODS, AllowAny

from accounts.permissions import IsAdminOrContentProducer

from .models import Post, SitePage, SitePage
from .serializers import PostSerializer, SitePageSerializer


class PostViewSet(viewsets.ModelViewSet):
    serializer_class = PostSerializer
    lookup_field = "slug"
    lookup_value_regex = "[^/.]+"

    def get_permissions(self):
        if self.request.method in SAFE_METHODS:
            return [AllowAny()]
        return [IsAdminOrContentProducer()]

    def get_queryset(self):
        qs = Post.objects.select_related("author")
        user = self.request.user
        can_manage = user.is_authenticated and (
            user.is_superuser
            or getattr(user, "role", "") in {"admin", "content_producer"}
        )
        if can_manage:
            return qs
        return qs.filter(status=Post.Status.PUBLISHED)

    def perform_create(self, serializer):
        serializer.save(author=self.request.user)

    def perform_update(self, serializer):
        post = serializer.save()
        if post.status == Post.Status.PUBLISHED and post.published_at is None:
            post.published_at = timezone.now()
            post.save(update_fields=["published_at", "updated_at"])


class SitePageViewSet(viewsets.ModelViewSet):
    """خواندن عمومی؛ ویرایش فقط مدیر/تولیدکننده محتوا."""

    serializer_class = SitePageSerializer
    queryset = SitePage.objects.all()
    lookup_field = "key"

    def get_permissions(self):
        if self.request.method in SAFE_METHODS:
            return [AllowAny()]
        return [IsAdminOrContentProducer()]

    def perform_create(self, serializer):
        serializer.save()
