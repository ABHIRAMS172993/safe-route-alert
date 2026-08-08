from django.contrib import admin
from .models import FloodReport

@admin.register(FloodReport)
class FloodReportAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "title",
        "user",
        "latitude",
        "longitude",
        "created_at",
    )
    list_filter = ("created_at",)
    search_fields = ("title", "description", "user__username")
    ordering = ("-created_at",)