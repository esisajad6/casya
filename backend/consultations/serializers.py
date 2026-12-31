from rest_framework import serializers

from .models import ConsultationRequest


class ConsultationRequestSerializer(serializers.ModelSerializer):
    status_display = serializers.CharField(
        source="get_status_display", read_only=True
    )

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
        read_only_fields = ["id", "status", "created_at", "updated_at"]
