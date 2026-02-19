"""
Reports serializers
"""
from rest_framework import serializers
from .models import Report, ReportTemplate, ScheduledReport
from accounts.serializers import UserSerializer
from datasets.serializers import DatasetSerializer


class ReportSerializer(serializers.ModelSerializer):
    """Serializer for Report"""
    created_by = UserSerializer(read_only=True)
    dataset_detail = DatasetSerializer(source='dataset', read_only=True)
    file_size_formatted = serializers.CharField(read_only=True)

    class Meta:
        model = Report
        fields = [
            'id', 'name', 'report_type', 'dataset', 'dataset_detail', 'created_by',
            'filters', 'config', 'file', 'file_size', 'file_size_formatted',
            'status', 'error_message', 'generated_at', 'download_count',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'file', 'file_size', 'status', 'error_message', 'generated_at', 'created_at', 'updated_at']


class ReportCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating Report"""
    
    class Meta:
        model = Report
        fields = ['name', 'report_type', 'dataset', 'filters', 'config']


class ReportTemplateSerializer(serializers.ModelSerializer):
    """Serializer for ReportTemplate"""
    
    class Meta:
        model = ReportTemplate
        fields = ['id', 'name', 'description', 'report_type', 'config', 'is_default', 'created_at']
        read_only_fields = ['id', 'created_at']


class ScheduledReportSerializer(serializers.ModelSerializer):
    """Serializer for ScheduledReport"""
    created_by = UserSerializer(read_only=True)
    report_template_detail = ReportTemplateSerializer(source='report_template', read_only=True)
    dataset_detail = DatasetSerializer(source='dataset', read_only=True)

    class Meta:
        model = ScheduledReport
        fields = [
            'id', 'name', 'report_template', 'report_template_detail',
            'dataset', 'dataset_detail', 'created_by',
            'frequency', 'day_of_week', 'day_of_month', 'time',
            'email_recipients', 'is_active', 'last_run_at', 'next_run_at',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'last_run_at', 'next_run_at', 'created_at', 'updated_at']
