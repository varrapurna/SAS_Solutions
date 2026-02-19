"""
Analytics serializers
"""
from rest_framework import serializers
from .models import DashboardWidget, SavedView, KPIThreshold
from accounts.serializers import UserSerializer
from datasets.serializers import DatasetSerializer


class DashboardWidgetSerializer(serializers.ModelSerializer):
    """Serializer for DashboardWidget"""
    user = UserSerializer(read_only=True)
    dataset_detail = DatasetSerializer(source='dataset', read_only=True)

    class Meta:
        model = DashboardWidget
        fields = [
            'id', 'user', 'name', 'widget_type', 'dataset', 'dataset_detail', 'config',
            'position_x', 'position_y', 'width', 'height',
            'is_active', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'user', 'created_at', 'updated_at']


class DashboardWidgetCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating DashboardWidget"""
    
    class Meta:
        model = DashboardWidget
        fields = ['name', 'widget_type', 'dataset', 'config', 'position_x', 'position_y', 'width', 'height']


class SavedViewSerializer(serializers.ModelSerializer):
    """Serializer for SavedView"""
    user = UserSerializer(read_only=True)
    dataset_detail = DatasetSerializer(source='dataset', read_only=True)

    class Meta:
        model = SavedView
        fields = ['id', 'user', 'name', 'dataset', 'dataset_detail', 'filters', 'is_default', 'created_at', 'updated_at']
        read_only_fields = ['id', 'user', 'created_at', 'updated_at']


class SavedViewCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating SavedView"""
    
    class Meta:
        model = SavedView
        fields = ['name', 'dataset', 'filters', 'is_default']


class KPIThresholdSerializer(serializers.ModelSerializer):
    """Serializer for KPIThreshold"""
    
    class Meta:
        model = KPIThreshold
        fields = [
            'id', 'name', 'dataset', 'metric_field', 'aggregation',
            'comparison', 'threshold_value', 'alert_enabled', 'alert_email',
            'is_active', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class ChartDataSerializer(serializers.Serializer):
    """Generic serializer for chart data"""
    labels = serializers.ListField(child=serializers.CharField())
    datasets = serializers.ListField(child=serializers.DictField())
