from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    class Role(models.TextChoices):
        USER = "user", "کاربر عادی"
        ADMIN = "admin", "مدیر"
        CONTENT_PRODUCER = "content_producer", "تولیدکننده محتوا"
        LAWYER = "lawyer", "وکیل"

    phone = models.CharField("شماره موبایل", max_length=11, unique=True)
    full_name = models.CharField("نام و نام خانوادگی", max_length=120, blank=True)
    role = models.CharField(
        "نقش",
        max_length=20,
        choices=Role.choices,
        default=Role.USER,
    )

    can_view_all_cases = models.BooleanField("مشاهده همه پرونده‌ها", default=False)
    can_manage_consultations = models.BooleanField("مدیریت مشاوره‌ها", default=False)
    can_manage_users = models.BooleanField("مدیریت کاربران", default=False)
    can_publish_content = models.BooleanField("انتشار محتوا", default=False)

    USERNAME_FIELD = "phone"
    REQUIRED_FIELDS = ["username"]

    class Meta:
        verbose_name = "کاربر"
        verbose_name_plural = "کاربران"

    def __str__(self):
        return self.phone


class PasswordResetOTP(models.Model):
    """کد یک‌بارمصرف فقط برای بازنشانی رمز عبور."""

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="password_reset_otps",
        verbose_name="کاربر",
    )
    phone = models.CharField("شماره موبایل", max_length=11, db_index=True)
    code_hash = models.CharField("هش کد", max_length=255)
    purpose = models.CharField(
        "هدف",
        max_length=32,
        default="password_reset",
        choices=[("password_reset", "بازنشانی رمز عبور")],
    )
    attempts = models.PositiveSmallIntegerField("تعداد تلاش", default=0)
    expires_at = models.DateTimeField("زمان انقضا", db_index=True)
    consumed_at = models.DateTimeField("زمان مصرف", null=True, blank=True)
    created_at = models.DateTimeField("زمان ایجاد", auto_now_add=True)

    class Meta:
        verbose_name = "کد بازنشانی رمز"
        verbose_name_plural = "کدهای بازنشانی رمز"
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["phone", "purpose", "expires_at"]),
        ]

    def __str__(self):
        return f"{self.phone} - {self.purpose}"
