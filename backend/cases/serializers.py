from rest_framework import serializers

from .models import Case


class CaseSerializer(serializers.ModelSerializer):
    status_display = serializers.CharField(source="get_status_display", read_only=True)
    is_deleted = serializers.BooleanField(read_only=True)

    class Meta:
        model = Case
        fields = [
            "id",
            "title",
            "case_number",
            "lawyer_name",
            "court",
            "subject",
            "description",
            "status",
            "status_display",
            "next_hearing_at",
            "is_deleted",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "is_deleted", "created_at", "updated_at"]
