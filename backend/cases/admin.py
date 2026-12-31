from django.contrib import admin

from .models import Case


@admin.register(Case)
class CaseAdmin(admin.ModelAdmin):
    list_display = ["title", "case_number", "user", "status", "next_hearing_at"]
    list_filter = ["status"]
    search_fields = ["title", "case_number", "subject"]
