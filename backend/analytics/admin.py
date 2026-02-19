"""
Analytics admin configuration
"""
from django.contrib import admin
from .models import DashboardWidget, SavedView, KPIThreshold


@admin.register(DashboardWidget)
class DashboardWidgetAdmin(admin.ModelAdmin):
    list_display = ['name', 'user', 'widget_type', 'dataset', 'is_active', 'created_at']
    list_filter = ['widget_type', 'is_active', 'created_at']
    search_fields = ['name', 'user__username']


@admin.register(SavedView)
class SavedViewAdmin(admin.ModelAdmin):
    list_display = ['name', 'user', 'dataset', 'is_default', 'created_at']
    list_filter = ['is_default', 'created_at']
    search_fields = ['name', 'user__username']


@admin.register(KPIThreshold)
class KPIThresholdAdmin(admin.ModelAdmin):
    list_display = ['name', 'user', 'metric_field', 'comparison', 'threshold_value', 'alert_enabled']
    list_filter = ['alert_enabled', 'comparison', 'created_at']
    search_fields = ['name', 'user__username']
