from django.conf import settings
from django.db import models


class Case(models.Model):
    class Status(models.TextChoices):
        OPEN = "open", "باز"
        IN_PROGRESS = "in_progress", "در حال پیگیری"
        HEARING_SCHEDULED = "hearing_scheduled", "جلسه رسیدگی تعیین شده"
        CLOSED = "closed", "بسته شده"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="cases",
        verbose_name="کاربر",
    )
    title = models.CharField("عنوان پرونده", max_length=200)
    case_number = models.CharField(
        "شماره پرونده",
        max_length=50,
        blank=True,
        db_index=True,
    )
    lawyer_name = models.CharField("نام وکیل", max_length=150, blank=True)
    court = models.CharField("مرجع رسیدگی", max_length=200, blank=True)
    subject = models.CharField("موضوع پرونده", max_length=200, blank=True)
    description = models.TextField("توضیحات", blank=True)
    status = models.CharField(
        "وضعیت",
        max_length=20,
        choices=Status.choices,
        default=Status.OPEN,
    )
    next_hearing_at = models.DateTimeField("زمان جلسه بعد", null=True, blank=True)

    # حذف نرم: رکورد روی سرور می‌ماند، فقط از دسترسی کاربر خارج می‌شود
    deleted_at = models.DateTimeField("زمان حذف", null=True, blank=True)

    created_at = models.DateTimeField("زمان ثبت", auto_now_add=True)
    updated_at = models.DateTimeField("زمان بروزرسانی", auto_now=True)

    class Meta:
        verbose_name = "پرونده"
        verbose_name_plural = "پرونده‌ها"
        ordering = ["-updated_at"]

    def __str__(self):
        return f"{self.title} - {self.user.phone}"

    @property
    def is_deleted(self):
        return self.deleted_at is not None
