from django.conf import settings
from django.db import models


class Post(models.Model):
    class Status(models.TextChoices):
        DRAFT = "draft", "پیش‌نویس"
        PUBLISHED = "published", "منتشر شده"

    title = models.CharField("عنوان", max_length=200)
    slug = models.SlugField("نامک", max_length=220, unique=True)
    summary = models.TextField("خلاصه", blank=True)
    content = models.TextField("متن")
    image_url = models.URLField("آدرس تصویر", blank=True, max_length=500)
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="blog_posts",
        verbose_name="نویسنده",
    )
    status = models.CharField(
        "وضعیت",
        max_length=20,
        choices=Status.choices,
        default=Status.DRAFT,
    )
    published_at = models.DateTimeField("تاریخ انتشار", null=True, blank=True)
    seo_title = models.CharField("عنوان سئو", max_length=200, blank=True)
    seo_description = models.TextField("توضیحات سئو", blank=True)
    seo_keywords = models.CharField("کلمات کلیدی سئو", max_length=300, blank=True)
    created_at = models.DateTimeField("زمان ثبت", auto_now_add=True)
    updated_at = models.DateTimeField("زمان بروزرسانی", auto_now=True)

    class Meta:
        verbose_name = "پست"
        verbose_name_plural = "پست‌ها"
        ordering = ["-published_at", "-created_at"]

    def __str__(self):
        return self.title
