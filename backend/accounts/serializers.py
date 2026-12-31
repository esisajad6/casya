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
        fields = ["id", "phone", "full_name", "is_staff"]
        read_only_fields = ["id", "is_staff"]
