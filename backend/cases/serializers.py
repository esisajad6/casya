from rest_framework import serializers

from .models import Case, CaseDocument, CaseMessage


class CaseSerializer(serializers.ModelSerializer):
    status_display = serializers.CharField(source="get_status_display", read_only=True)
    is_deleted = serializers.BooleanField(read_only=True)
    documents_count = serializers.SerializerMethodField()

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
            "documents_count",
            "is_deleted",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "documents_count",
            "is_deleted",
            "created_at",
            "updated_at",
        ]

    def get_documents_count(self, obj):
        return obj.documents.filter(deleted_at__isnull=True).count()


class CaseDocumentSerializer(serializers.ModelSerializer):
    kind_display = serializers.CharField(source="get_kind_display", read_only=True)
    is_deleted = serializers.BooleanField(read_only=True)
    file_url = serializers.SerializerMethodField()

    class Meta:
        model = CaseDocument
        fields = [
            "id",
            "case",
            "title",
            "kind",
            "kind_display",
            "text",
            "file",
            "file_url",
            "original_name",
            "content_type",
            "size_bytes",
            "is_deleted",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "case",
            "file_url",
            "original_name",
            "content_type",
            "size_bytes",
            "is_deleted",
            "created_at",
            "updated_at",
        ]

    def get_file_url(self, obj):
        if not obj.file:
            return None
        request = self.context.get("request")
        return request.build_absolute_uri(obj.file.url) if request else obj.file.url

    def validate(self, attrs):
        text = (attrs.get("text") or "").strip()
        uploaded = attrs.get("file")
        if self.instance is not None and not text and uploaded is None:
            text = (self.instance.text or "").strip()
            has_file = bool(self.instance.file)
        else:
            has_file = uploaded is not None
        if not text and not has_file:
            raise serializers.ValidationError(
                "برای ساخت مدرک، حداقل متن توضیحات یا فایل لازم است."
            )
        return attrs


class CaseMessageSerializer(serializers.ModelSerializer):
    class Meta:
        model = CaseMessage
        fields = ["id", "role", "content", "created_at"]
        read_only_fields = ["id", "created_at"]
