from rest_framework import serializers

from .models import Post, SitePage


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
            "section",
            "video_url",
            "audio_url",
            "file_url",
            "file_name",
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


class SitePageSerializer(serializers.ModelSerializer):
    class Meta:
        model = SitePage
        fields = [
            "id",
            "key",
            "title",
            "subtitle",
            "body",
            "image_url",
            "video_url",
            "audio_url",
            "file_url",
            "file_name",
            "seo_title",
            "seo_description",
            "updated_at",
        ]
        read_only_fields = ["id", "key", "updated_at"]
