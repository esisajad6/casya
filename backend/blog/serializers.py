from rest_framework import serializers

from .models import Post


class PostSerializer(serializers.ModelSerializer):
    author_phone = serializers.CharField(source="author.phone", read_only=True)
    author_name = serializers.CharField(source="author.full_name", read_only=True)

    class Meta:
        model = Post
        fields = [
            "id",
            "title",
            "slug",
            "summary",
            "content",
            "image_url",
            "author",
            "author_phone",
            "author_name",
            "status",
            "published_at",
            "seo_title",
            "seo_description",
            "seo_keywords",
            "created_at",
            "updated_at",
        ]
        read_only_fields = [
            "id",
            "author",
            "author_phone",
            "author_name",
            "created_at",
            "updated_at",
        ]
