"""
Datasets admin configuration
"""
from django.contrib import admin
from .models import Dataset, SalesData, DataImportLog


@admin.register(Dataset)
class DatasetAdmin(admin.ModelAdmin):
    """Dataset Admin"""
    list_display = ['filename', 'uploaded_by', 'row_count', 'column_count', 'status', 'created_at']
    list_filter = ['status', 'created_at', 'is_active']
    search_fields = ['filename', 'uploaded_by__username', 'uploaded_by__email']
    ordering = ['-created_at']
    readonly_fields = ['id', 'row_count', 'column_count', 'file_size', 'created_at', 'updated_at', 'processed_at']


@admin.register(SalesData)
class SalesDataAdmin(admin.ModelAdmin):
    """Sales Data Admin"""
    list_display = ['order_id', 'product', 'category', 'price', 'quantity', 'total_amount', 'date', 'region']
    list_filter = ['category', 'region', 'date', 'customer_segment']
    search_fields = ['order_id', 'product', 'category', 'region', 'city']
    ordering = ['-date']
    readonly_fields = ['id', 'created_at']
    
    def has_add_permission(self, request):
        return False


@admin.register(DataImportLog)
class DataImportLogAdmin(admin.ModelAdmin):
    """Data Import Log Admin"""
    list_display = ['dataset', 'status', 'rows_processed', 'rows_failed', 'started_at', 'completed_at']
    list_filter = ['status', 'started_at']
    ordering = ['-started_at']
    readonly_fields = ['id', 'started_at']
