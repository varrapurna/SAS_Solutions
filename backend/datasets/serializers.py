"""
Datasets serializers
"""
from rest_framework import serializers
from .models import Dataset, SalesData, DataImportLog
from accounts.serializers import UserSerializer


class DatasetSerializer(serializers.ModelSerializer):
    """Serializer for Dataset"""
    uploaded_by = UserSerializer(read_only=True)
    file_size_formatted = serializers.CharField(read_only=True)
    
    class Meta:
        model = Dataset
        fields = [
            'id', 'filename', 'file', 'uploaded_by', 'row_count', 'column_count',
            'columns', 'status', 'error_message', 'file_size', 'file_size_formatted',
            'description', 'tags', 'is_active', 'created_at', 'updated_at', 'processed_at'
        ]
        read_only_fields = ['id', 'row_count', 'column_count', 'columns', 'status', 'file_size', 'created_at', 'updated_at', 'processed_at']


class DatasetCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating Dataset"""
    
    class Meta:
        model = Dataset
        fields = ['file', 'description', 'tags']
    
    def validate_file(self, value):
        """Validate uploaded file"""
        # Check file extension
        allowed_extensions = ['.csv', '.xlsx', '.xls', '.json']
        import os
        ext = os.path.splitext(value.name)[1].lower()
        if ext not in allowed_extensions:
            raise serializers.ValidationError(f"Only {', '.join(allowed_extensions)} files are allowed.")
        
        # Check file size (max 100MB)
        if value.size > 100 * 1024 * 1024:
            raise serializers.ValidationError("File size cannot exceed 100MB.")
        
        return value


class DatasetUpdateSerializer(serializers.ModelSerializer):
    """Serializer for updating Dataset metadata"""
    
    class Meta:
        model = Dataset
        fields = ['description', 'tags', 'is_active']


class SalesDataSerializer(serializers.ModelSerializer):
    """Serializer for SalesData"""
    
    class Meta:
        model = SalesData
        fields = [
            'id', 'dataset', 'order_id', 'date', 'product', 'category',
            'price', 'quantity', 'total_amount', 'region', 'city', 'country',
            'payment_method', 'shipping_method', 'customer_segment',
            'customer_id', 'discount', 'tax', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class SalesDataSummarySerializer(serializers.Serializer):
    """Serializer for sales data summary"""
    total_revenue = serializers.DecimalField(max_digits=15, decimal_places=2)
    total_orders = serializers.IntegerField()
    average_order_value = serializers.DecimalField(max_digits=12, decimal_places=2)
    total_quantity = serializers.IntegerField()
    unique_products = serializers.IntegerField()
    unique_customers = serializers.IntegerField()


class DataImportLogSerializer(serializers.ModelSerializer):
    """Serializer for DataImportLog"""
    
    class Meta:
        model = DataImportLog
        fields = ['id', 'dataset', 'status', 'rows_processed', 'rows_failed', 'error_details', 'started_at', 'completed_at']
        read_only_fields = ['id', 'started_at']


class CSVPreviewSerializer(serializers.Serializer):
    """Serializer for CSV preview"""
    columns = serializers.ListField(child=serializers.CharField())
    rows = serializers.ListField(child=serializers.DictField())
    total_rows = serializers.IntegerField()
    sample_size = serializers.IntegerField()


class DataFilterSerializer(serializers.Serializer):
    """Serializer for filtering sales data"""
    start_date = serializers.DateField(required=False)
    end_date = serializers.DateField(required=False)
    categories = serializers.ListField(child=serializers.CharField(), required=False)
    regions = serializers.ListField(child=serializers.CharField(), required=False)
    customer_segments = serializers.ListField(child=serializers.CharField(), required=False)
    min_price = serializers.DecimalField(max_digits=12, decimal_places=2, required=False)
    max_price = serializers.DecimalField(max_digits=12, decimal_places=2, required=False)
