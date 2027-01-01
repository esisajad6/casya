from django.conf import settings
from django.db import models


class ConsultationRequest(models.Model):
    class ReceiptStatus(models.TextChoices):
        NOT_REQUIRED = "not_required", "بدون رسید"
        PENDING = "pending", "در انتظار بررسی فیش"
        APPROVED = "approved", "فیش تأیید شده"
        REJECTED = "rejected", "فیش رد شده"

    class Status(models.TextChoices):
        PENDING = "pending", "در انتظار بررسی"
        REVIEWING = "reviewing", "در حال بررسی"
        ANSWERED = "answered", "پاسخ داده شده"
        CLOSED = "closed", "بسته شده"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="consultation_requests",
        verbose_name="کاربر",
    )
    case = models.ForeignKey(
        "cases.Case",
        on_delete=models.CASCADE,
        related_name="consultation_requests",
        verbose_name="پرونده",
        null=True,
        blank=True,
    )
    subject = models.CharField("موضوع", max_length=200)
    description = models.TextField("شرح مسئله")
    status = models.CharField(
        "وضعیت",
        max_length=20,
        choices=Status.choices,
        default=Status.PENDING,
    )
    is_urgent = models.BooleanField("عجله دارم", default=False)
    receipt = models.FileField(
        "عکس فیش واریزی",
        upload_to="consultation-receipts/%Y/%m/",
        blank=True,
        null=True,
    )
    receipt_status = models.CharField(
        "وضعیت فیش",
        max_length=20,
        choices=ReceiptStatus.choices,
        default=ReceiptStatus.NOT_REQUIRED,
    )
    admin_note = models.TextField("یادداشت مدیر", blank=True, default="")
    assigned_lawyer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        related_name="assigned_consultations",
        verbose_name="وکیل تخصیص‌یافته",
        null=True,
        blank=True,
    )
    created_at = models.DateTimeField("زمان ثبت", auto_now_add=True)
    updated_at = models.DateTimeField("زمان بروزرسانی", auto_now=True)

    class Meta:
        verbose_name = "درخواست مشاوره"
        verbose_name_plural = "درخواست‌های مشاوره"
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.subject} - {self.user.phone} - {self.case_id}"
