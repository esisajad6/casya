from rest_framework import serializers

from cases.models import Case

from .models import ConsultationRequest


class ConsultationRequestSerializer(serializers.ModelSerializer):
    status_display = serializers.CharField(source="get_status_display", read_only=True)
    receipt_status_display = serializers.CharField(
        source="get_receipt_status_display", read_only=True
    )
    case_title = serializers.CharField(
        source="case.title", read_only=True, default=None
    )

    def validate_case(self, value):
        request = self.context.get("request")
        if (
            request is None
            or request.user.is_staff
            or request.user.is_superuser
            or (
                getattr(request.user, "role", "") in ("admin", "lawyer")
                or getattr(request.user, "can_manage_consultations", False)
                or getattr(request.user, "can_view_all_cases", False)
                or getattr(request.user, "can_manage_users", False)
            )
        ):
            return value
        if value is None:
            raise serializers.ValidationError(
                "برای درخواست مشاوره باید پرونده انتخاب شود."
            )
        if not Case.objects.filter(
            id=value.id, user=request.user, deleted_at__isnull=True
        ).exists():
            raise serializers.ValidationError("پرونده معتبر نیست.")
        return value

    class Meta:
        model = ConsultationRequest
        fields = [
            "id",
            "case",
            "case_title",
            "subject",
            "description",
            "status",
            "status_display",
            "created_at",
            "updated_at",
        ]
        fields = fields + [
            "is_urgent",
            "receipt",
            "receipt_status",
            "receipt_status_display",
            "admin_note",
            "assigned_lawyer",
        ]
        read_only_fields = [
            "id",
            "created_at",
            "updated_at",
            "receipt_status_display",
        ]

    def get_read_only_fields(self, request=None):
        fields = list(super().get_read_only_fields())
        user = getattr(request, "user", None)
        if not (
            user
            and (
                user.is_staff
                or user.is_superuser
                or (
                    getattr(user, "role", "") in ("admin", "lawyer")
                    or getattr(user, "can_manage_consultations", False)
                    or getattr(user, "can_view_all_cases", False)
                    or getattr(user, "can_manage_users", False)
                )
            )
        ):
            fields += ["status", "receipt_status", "admin_note", "assigned_lawyer"]
        return fields

    def validate(self, attrs):
        creating = self.instance is None
        is_urgent = attrs.get("is_urgent", getattr(self.instance, "is_urgent", False))
        receipt = attrs.get("receipt", getattr(self.instance, "receipt", None))
        if creating and is_urgent and not receipt:
            raise serializers.ValidationError(
                "برای مشاوره عجله‌دار، آپلود عکس فیش واریزی الزامی است."
            )
        return attrs

    def create(self, validated_data):
        request = self.context.get("request")
        user = getattr(request, "user", None)
        if user is not None and getattr(user, "is_authenticated", False):
            validated_data.setdefault("user", user)
        if validated_data.get("is_urgent") and validated_data.get("receipt"):
            validated_data["receipt_status"] = ConsultationRequest.ReceiptStatus.PENDING
        return super().create(validated_data)
