"""
ML Models serializers
"""
from rest_framework import serializers
from .models import MLModel, ClassificationResult, Prediction, CustomerSegment, AnomalyDetection
from accounts.serializers import UserSerializer
from datasets.serializers import DatasetSerializer


class MLModelSerializer(serializers.ModelSerializer):
    """Serializer for MLModel"""

    class Meta:
        model = MLModel
        fields = [
            'id', 'name', 'model_type', 'model_source', 'hf_repo_id',
            'description', 'hyperparameters',
            'features', 'target_column', 'accuracy', 'precision', 'recall',
            'f1_score', 'status', 'error_message', 'last_trained_at', 'created_at'
        ]
        read_only_fields = ['id', 'accuracy', 'precision', 'recall', 'f1_score', 'last_trained_at', 'created_at']


class ClassificationResultSerializer(serializers.ModelSerializer):
    """Serializer for ClassificationResult"""
    ml_model = MLModelSerializer(read_only=True)
    dataset = DatasetSerializer(read_only=True)
    run_by = UserSerializer(read_only=True)
    
    class Meta:
        model = ClassificationResult
        fields = [
            'id', 'ml_model', 'dataset', 'run_by', 'accuracy', 'precision',
            'recall', 'f1_score', 'confusion_matrix', 'feature_importance',
            'results', 'training_time', 'samples_count', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class PredictionSerializer(serializers.ModelSerializer):
    """Serializer for Prediction"""
    
    class Meta:
        model = Prediction
        fields = ['id', 'classification_result', 'input_data', 'predicted_class', 'confidence', 'class_probabilities', 'created_at']
        read_only_fields = ['id', 'created_at']


class CustomerSegmentSerializer(serializers.ModelSerializer):
    """Serializer for CustomerSegment"""
    dataset = DatasetSerializer(read_only=True)
    
    class Meta:
        model = CustomerSegment
        fields = [
            'id', 'name', 'description', 'criteria', 'customer_count',
            'avg_order_value', 'total_revenue', 'dataset', 'is_active', 'created_at'
        ]
        read_only_fields = ['id', 'created_at']


class AnomalyDetectionSerializer(serializers.ModelSerializer):
    """Serializer for AnomalyDetection"""
    dataset = DatasetSerializer(read_only=True)
    resolved_by = UserSerializer(read_only=True)
    
    class Meta:
        model = AnomalyDetection
        fields = [
            'id', 'dataset', 'anomaly_type', 'severity', 'description',
            'related_records', 'detected_value', 'expected_value',
            'deviation_percentage', 'is_resolved', 'resolved_at',
            'resolved_by', 'detected_at'
        ]
        read_only_fields = ['id', 'detected_at']


class TrainModelSerializer(serializers.Serializer):
    """Serializer for training model request"""
    dataset_id = serializers.UUIDField(required=True)
    features = serializers.ListField(child=serializers.CharField(), required=True)
    target_column = serializers.CharField(required=True)
    hyperparameters = serializers.DictField(required=False, default=dict)


class RunClassificationSerializer(serializers.Serializer):
    """Serializer for running classification request"""
    model_id = serializers.UUIDField(required=True)


class CreateSegmentsSerializer(serializers.Serializer):
    """Serializer for creating customer segments"""
    n_clusters = serializers.IntegerField(default=4, min_value=2, max_value=10)
    features = serializers.ListField(child=serializers.CharField(), default=['price', 'quantity', 'total_amount'])


class DetectAnomaliesSerializer(serializers.Serializer):
    """Serializer for detecting anomalies"""
    column = serializers.CharField(default='total_amount')
    method = serializers.ChoiceField(choices=['iqr', 'zscore'], default='iqr')
    threshold = serializers.FloatField(default=1.5)
