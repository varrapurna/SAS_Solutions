"""
Reports admin configuration
"""
from django.contrib import admin
from .models import Report, ReportTemplate, ScheduledReport


@admin.register(Report)
class ReportAdmin(admin.ModelAdmin):
    list_display = ['name', 'report_type', 'dataset', 'created_by', 'status', 'created_at']
    list_filter = ['report_type', 'status', 'created_at']
    search_fields = ['name', 'dataset__filename', 'created_by__username']
    readonly_fields = ['file_size', 'generated_at', 'download_count']


@admin.register(ReportTemplate)
class ReportTemplateAdmin(admin.ModelAdmin):
    list_display = ['name', 'report_type', 'is_active', 'is_default', 'created_at']
    list_filter = ['report_type', 'is_active', 'is_default']
    search_fields = ['name', 'description']


@admin.register(ScheduledReport)
class ScheduledReportAdmin(admin.ModelAdmin):
    list_display = ['name', 'frequency', 'is_active', 'last_run_at', 'next_run_at']
    list_filter = ['frequency', 'is_active']
    search_fields = ['name', 'created_by__username']
