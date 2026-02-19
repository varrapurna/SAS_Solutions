"""
ML Models admin configuration
"""
from django.contrib import admin
from .models import MLModel, ClassificationResult, Prediction, CustomerSegment, AnomalyDetection


@admin.register(MLModel)
class MLModelAdmin(admin.ModelAdmin):
    list_display = ['name', 'model_type', 'accuracy', 'status', 'last_trained_at', 'created_at']
    list_filter = ['model_type', 'status', 'created_at']
    search_fields = ['name', 'description']
    readonly_fields = ['accuracy', 'precision', 'recall', 'f1_score', 'last_trained_at']


@admin.register(ClassificationResult)
class ClassificationResultAdmin(admin.ModelAdmin):
    list_display = ['ml_model', 'dataset', 'run_by', 'accuracy', 'samples_count', 'created_at']
    list_filter = ['created_at']
    search_fields = ['ml_model__name', 'dataset__filename']
    readonly_fields = ['accuracy', 'precision', 'recall', 'f1_score']


@admin.register(Prediction)
class PredictionAdmin(admin.ModelAdmin):
    list_display = ['classification_result', 'predicted_class', 'confidence', 'created_at']
    list_filter = ['created_at']


@admin.register(CustomerSegment)
class CustomerSegmentAdmin(admin.ModelAdmin):
    list_display = ['name', 'dataset', 'customer_count', 'total_revenue', 'is_active']
    list_filter = ['is_active', 'created_at']
    search_fields = ['name', 'description']


@admin.register(AnomalyDetection)
class AnomalyDetectionAdmin(admin.ModelAdmin):
    list_display = ['anomaly_type', 'dataset', 'severity', 'is_resolved', 'detected_at']
    list_filter = ['severity', 'is_resolved', 'detected_at']
    search_fields = ['anomaly_type', 'description']
