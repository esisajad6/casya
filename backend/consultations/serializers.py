from rest_framework import serializers

from .models import ConsultationRequest


class ConsultationRequestSerializer(serializers.ModelSerializer):
    status_display = serializers.CharField(source="get_status_display", read_only=True)

    class Meta:
        model = ConsultationRequest
        fields = [
            "id",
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
