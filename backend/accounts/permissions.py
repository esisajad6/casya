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


MAIN_ADMIN_PHONE = "09189838939"


def is_main_admin(user):
    return bool(
        user
        and user.is_authenticated
        and (getattr(user, "phone", "") == MAIN_ADMIN_PHONE or user.is_superuser)
    )


class IsMainAdmin(BasePermission):
    """فقط ادمین اصلی: تعیین نقش کاربر/وکیل/ادمین و دسترسی‌ها."""

    def has_permission(self, request, view):
        return is_main_admin(request.user)
