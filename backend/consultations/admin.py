from django.contrib import admin

from .models import ConsultationRequest


@admin.register(ConsultationRequest)
class ConsultationRequestAdmin(admin.ModelAdmin):
    list_display = ("id", "subject", "user", "status", "created_at")
    list_filter = ("status", "created_at")
    search_fields = ("subject", "description", "user__phone", "user__full_name")
    ordering = ("-created_at",)
    readonly_fields = ("created_at", "updated_at")
