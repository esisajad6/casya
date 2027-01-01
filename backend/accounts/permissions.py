from rest_framework.permissions import BasePermission


class IsAdminRole(BasePermission):
    """فقط مدیر؛ superuser هم مدیر محسوب می‌شود."""

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and (user.is_superuser or getattr(user, "role", None) == "admin")
        )


class IsAdminOrContentProducer(BasePermission):
    """مدیر یا تولیدکننده محتوا."""

    def has_permission(self, request, view):
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and (
                user.is_superuser
                or getattr(user, "role", None) in ("admin", "content_producer")
            )
        )
