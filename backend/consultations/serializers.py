from rest_framework import serializers

from cases.models import Case

from .models import ConsultationRequest


class ConsultationRequestSerializer(serializers.ModelSerializer):
    status_display = serializers.CharField(source="get_status_display", read_only=True)
    case_title = serializers.CharField(
        source="case.title", read_only=True, default=None
    )

    def validate_case(self, value):
        request = self.context.get("request")
        if request is None or request.user.is_staff:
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
        # status عمداً read_only نیست تا Staff بتواند آن را تغییر دهد.
        # جلوگیری از تغییر توسط کاربر عادی در views.py انجام می‌شود.
        read_only_fields = ["id", "created_at", "updated_at"]
