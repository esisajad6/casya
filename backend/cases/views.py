import os

from django.db.models import Q
from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import permissions, viewsets
from rest_framework.exceptions import ValidationError
from rest_framework.parsers import FormParser, JSONParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Case, CaseDocument, CaseMessage
from .serializers import CaseDocumentSerializer, CaseMessageSerializer, CaseSerializer

ALLOWED_EXTENSIONS = {
    "pdf",
    "doc",
    "docx",
    "txt",
    "jpg",
    "jpeg",
    "png",
    "webp",
    "mp3",
    "wav",
    "ogg",
    "mp4",
    "mov",
    "webm",
}
MAX_FILE_SIZE = 25 * 1024 * 1024


def infer_kind(uploaded):
    content_type = getattr(uploaded, "content_type", "") or ""
    name = getattr(uploaded, "name", "") or ""
    ext = name.rsplit(".", 1)[-1].lower() if "." in name else ""
    if content_type.startswith("image/") or ext in {"jpg", "jpeg", "png", "webp"}:
        return CaseDocument.Kind.IMAGE
    if content_type.startswith("audio/") or ext in {"mp3", "wav", "ogg"}:
        return CaseDocument.Kind.AUDIO
    if content_type.startswith("video/") or ext in {"mp4", "mov", "webm"}:
        return CaseDocument.Kind.VIDEO
    return CaseDocument.Kind.FILE


def validate_upload(uploaded):
    ext = uploaded.name.rsplit(".", 1)[-1].lower() if "." in uploaded.name else ""
    if ext not in ALLOWED_EXTENSIONS:
        raise ValidationError({"file": "فرمت این فایل مجاز نیست."})
    if uploaded.size > MAX_FILE_SIZE:
        raise ValidationError({"file": "حجم فایل بیشتر از ۲۵ مگابایت است."})
    return {
        "original_name": os.path.basename(uploaded.name)[:255],
        "content_type": (getattr(uploaded, "content_type", "") or "")[:100],
        "size_bytes": uploaded.size,
    }


def can_view_all_cases(user):
    return bool(
        user
        and user.is_authenticated
        and (
            user.is_staff
            or user.is_superuser
            or getattr(user, "can_view_all_cases", False)
            or getattr(user, "can_manage_users", False)
            or getattr(user, "role", "") == "admin"
        )
    )


def is_lawyer(user):
    return bool(
        user and user.is_authenticated and getattr(user, "role", "") == "lawyer"
    )


def can_access_case(user, case):
    if not user or not user.is_authenticated or case is None:
        return False
    return bool(
        case.user_id == user.id
        or can_view_all_cases(user)
        or getattr(case, "assigned_lawyer_id", None) == user.id
    )


def accessible_cases(user):
    qs = (
        Case.objects.filter(deleted_at__isnull=True)
        .prefetch_related("documents")
        .select_related("user", "assigned_lawyer")
    )
    if can_view_all_cases(user):
        return qs
    if is_lawyer(user):
        return qs.filter(Q(user=user) | Q(assigned_lawyer=user)).distinct()
    return qs.filter(user=user)


def get_accessible_case_or_404(user, pk):
    return get_object_or_404(accessible_cases(user), id=pk)


class CaseViewSet(viewsets.ModelViewSet):
    serializer_class = CaseSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return accessible_cases(self.request.user)

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

    def perform_destroy(self, instance):
        if instance.user_id != self.request.user.id and not can_view_all_cases(
            self.request.user
        ):
            from rest_framework.exceptions import PermissionDenied

            raise PermissionDenied("فقط مالک پرونده یا مدیر می‌تواند پرونده را حذف کند.")
        instance.deleted_at = timezone.now()
        instance.save(update_fields=["deleted_at", "updated_at"])


class CaseDocumentViewSet(viewsets.ModelViewSet):
    serializer_class = CaseDocumentSerializer
    permission_classes = [permissions.IsAuthenticated]
    parser_classes = [JSONParser, MultiPartParser, FormParser]

    def get_case(self):
        return get_accessible_case_or_404(self.request.user, self.kwargs["case_id"])

    def get_queryset(self):
        return CaseDocument.objects.filter(
            case=self.get_case(), deleted_at__isnull=True
        )

    def perform_create(self, serializer):
        case = self.get_case()
        uploaded = serializer.validated_data.get("file")
        extra = {"case": case, "user": self.request.user}
        if uploaded is not None:
            extra.update(validate_upload(uploaded))
            if not serializer.validated_data.get("kind"):
                extra["kind"] = infer_kind(uploaded)
        serializer.save(**extra)

    def perform_update(self, serializer):
        uploaded = serializer.validated_data.get("file")
        extra = validate_upload(uploaded) if uploaded is not None else {}
        serializer.save(**extra)

    def perform_destroy(self, instance):
        instance.deleted_at = timezone.now()
        instance.save(update_fields=["deleted_at", "updated_at"])


class CaseChatView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get_case(self):
        return get_accessible_case_or_404(self.request.user, self.kwargs["case_id"])

    def get(self, request, case_id):
        case = self.get_case()
        msgs = CaseMessage.objects.filter(case=case).order_by("created_at")
        return Response(CaseMessageSerializer(msgs, many=True).data)

    def post(self, request, case_id):
        case = self.get_case()
        if case.user_id != request.user.id:
            from rest_framework.exceptions import PermissionDenied

            raise PermissionDenied("چت پرونده فقط توسط مالک پرونده انجام می‌شود.")
        content = (request.data.get("content") or "").strip()
        if not content:
            raise ValidationError({"content": "متن پیام خالی است."})
        user_msg = CaseMessage.objects.create(
            case=case, user=request.user, role=CaseMessage.Role.USER, content=content
        )
        # پاسخ موقت ساختاری: بعداً با AI واقعی جایگزین می‌شود
        reply = (
            f"پیام شما درباره پرونده «{case.title}» ثبت شد. "
            "دستیار هوشمند به‌زودی پاسخ دقیق‌تری بر اساس "
            "مدارک این پرونده ارائه می‌کند."
        )
        assistant_msg = CaseMessage.objects.create(
            case=case, user=request.user, role=CaseMessage.Role.ASSISTANT, content=reply
        )
        return Response(
            {
                "user": CaseMessageSerializer(user_msg).data,
                "assistant": CaseMessageSerializer(assistant_msg).data,
            },
            status=201,
        )
