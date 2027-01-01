from rest_framework import generics, permissions
from rest_framework.exceptions import PermissionDenied

from .models import ConsultationRequest
from .serializers import ConsultationRequestSerializer


def is_privileged(user):
    return bool(
        user
        and user.is_authenticated
        and (
            user.is_staff
            or user.is_superuser
            or getattr(user, "role", "") == "admin"
            or getattr(user, "can_manage_consultations", False)
            or getattr(user, "can_view_all_cases", False)
            or getattr(user, "can_manage_users", False)
        )
    )


def is_admin_user(user):
    return bool(
        user
        and user.is_authenticated
        and (
            user.is_staff
            or user.is_superuser
            or getattr(user, "role", "") in ("admin", "lawyer")
            or getattr(user, "can_manage_consultations", False)
            or getattr(user, "can_view_all_cases", False)
            or getattr(user, "can_manage_users", False)
        )
    )


class ConsultationRequestListCreateView(generics.ListCreateAPIView):
    serializer_class = ConsultationRequestSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        qs0 = ConsultationRequest.objects.select_related(
            "user", "case", "assigned_lawyer"
        )
        if is_privileged(self.request.user):
            qs = qs0.all()
        elif getattr(self.request.user, "role", "") == "lawyer":
            from django.db.models import Q as _Q

            qs = qs0.filter(
                _Q(user=self.request.user) | _Q(assigned_lawyer=self.request.user)
            )
        else:
            qs = qs0.filter(user=self.request.user)

        case_id = self.request.query_params.get("case")
        if case_id:
            qs = qs.filter(case_id=case_id)
        return qs

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class ConsultationRequestDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = ConsultationRequestSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        qs0 = ConsultationRequest.objects.select_related(
            "user", "case", "assigned_lawyer"
        )
        if is_privileged(self.request.user):
            return qs0.all()
        if getattr(self.request.user, "role", "") == "lawyer":
            from django.db.models import Q as _Q

            return qs0.filter(
                _Q(user=self.request.user) | _Q(assigned_lawyer=self.request.user)
            )
        return qs0.filter(user=self.request.user)

    def _can_edit(self, request):
        if is_privileged(request.user):
            return True
        if getattr(request.user, "role", "") == "lawyer":
            obj = self.get_object()
            return getattr(obj, "assigned_lawyer_id", None) == request.user.id
        return False

    def update(self, request, *args, **kwargs):
        if not self._can_edit(request):
            raise PermissionDenied(
                "فقط مدیر یا وکیل تخصیص‌یافته حق ویرایش مشاوره را دارد."
            )
        return super().update(request, *args, **kwargs)

    def partial_update(self, request, *args, **kwargs):
        if not self._can_edit(request):
            raise PermissionDenied(
                "فقط مدیر یا وکیل تخصیص‌یافته حق ویرایش مشاوره را دارد."
            )
        return super().partial_update(request, *args, **kwargs)
