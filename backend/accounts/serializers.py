from django.contrib.auth import get_user_model
from rest_framework import serializers

User = get_user_model()


class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)

    class Meta:
        model = User
        fields = ["phone", "full_name", "password"]

    def create(self, validated_data):
        return User.objects.create_user(
            username=validated_data["phone"],
            phone=validated_data["phone"],
            full_name=validated_data.get("full_name", ""),
            password=validated_data["password"],
        )


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = [
            "id",
            "phone",
            "full_name",
            "is_staff",
            "is_superuser",
            "role",
            "is_active",
            "can_view_all_cases",
            "can_manage_consultations",
            "can_manage_users",
            "can_publish_content",
            "date_joined",
            "last_login",
        ]
        read_only_fields = ["id", "phone", "date_joined", "last_login"]


class PasswordResetRequestSerializer(serializers.Serializer):
    phone = serializers.CharField(max_length=11)

    def validate_phone(self, value):
        value = value.strip()
        if not value.isdigit():
            raise serializers.ValidationError("شماره موبایل معتبر نیست.")
        return value


class PasswordResetConfirmSerializer(serializers.Serializer):
    phone = serializers.CharField(max_length=11)
    code = serializers.CharField(max_length=6, min_length=6)
    new_password = serializers.CharField(write_only=True, min_length=8)

    def validate_phone(self, value):
        value = value.strip()
        if not value.isdigit():
            raise serializers.ValidationError("شماره موبایل معتبر نیست.")
        return value

    def validate_code(self, value):
        value = value.strip()
        if not value.isdigit():
            raise serializers.ValidationError("کد معتبر نیست.")
        return value
