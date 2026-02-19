"""
ML Models - Machine Learning Classification Results
"""
from django.db import models
import uuid
from accounts.models import User
from datasets.models import Dataset


class MLModel(models.Model):
    """ML Model configuration and metadata"""
    
    MODEL_TYPES = [
        ('random_forest', 'Random Forest Classifier'),
        ('kmeans', 'K-Means Clustering'),
        ('decision_tree', 'Decision Tree Classifier'),
        ('logistic_regression', 'Logistic Regression'),
        ('xgboost', 'XGBoost Classifier'),
    ]
    
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('ready', 'Ready'),
        ('training', 'Training'),
        ('error', 'Error'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=100)
    model_type = models.CharField(max_length=50, choices=MODEL_TYPES)
    model_source = models.CharField(max_length=20, choices=[('native', 'Native'), ('huggingface', 'Hugging Face')], default='native')
    hf_repo_id = models.CharField(max_length=255, blank=True, null=True, help_text="Hugging Face Model Repo ID")
    description = models.TextField(blank=True, null=True)
    
    # Model configuration
    hyperparameters = models.JSONField(default=dict, blank=True)
    features = models.JSONField(default=list, help_text="List of feature columns")
    target_column = models.CharField(max_length=100, blank=True, null=True)
    
    # Model file
    model_file = models.FileField(upload_to='ml_models/', blank=True, null=True)
    
    # Performance metrics
    accuracy = models.FloatField(default=0)
    precision = models.FloatField(default=0)
    recall = models.FloatField(default=0)
    f1_score = models.FloatField(default=0)
    
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='ready')
    error_message = models.TextField(blank=True, null=True)
    
    last_trained_at = models.DateTimeField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'ml_models'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.name} ({self.model_type})"


class ClassificationResult(models.Model):
    """Results from running ML classification"""
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    ml_model = models.ForeignKey(MLModel, on_delete=models.CASCADE, related_name='results')
    dataset = models.ForeignKey(Dataset, on_delete=models.CASCADE, related_name='classification_results')
    run_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='classification_results')
    
    # Performance metrics
    accuracy = models.FloatField()
    precision = models.FloatField()
    recall = models.FloatField()
    f1_score = models.FloatField()
    
    # Confusion matrix
    confusion_matrix = models.JSONField(default=list)
    
    # Feature importance
    feature_importance = models.JSONField(default=list)
    
    # Classification results (stored as JSON for flexibility)
    results = models.JSONField(default=list)
    
    # Metadata
    training_time = models.FloatField(help_text="Training time in seconds", default=0)
    samples_count = models.PositiveIntegerField(default=0)
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'classification_results'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.ml_model.name} on {self.dataset.filename} - {self.accuracy:.2%}"


class Prediction(models.Model):
    """Individual predictions from ML models"""
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    classification_result = models.ForeignKey(
        ClassificationResult, 
        on_delete=models.CASCADE, 
        related_name='predictions'
    )
    
    # Input features
    input_data = models.JSONField()
    
    # Prediction output
    predicted_class = models.CharField(max_length=100)
    confidence = models.FloatField()
    
    # Probabilities for each class (if applicable)
    class_probabilities = models.JSONField(default=dict, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'predictions'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.predicted_class} ({self.confidence:.2%})"


class CustomerSegment(models.Model):
    """Customer segments from clustering models"""
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True, null=True)
    
    # Segment criteria
    criteria = models.JSONField(default=dict, help_text="Criteria for segment membership")
    
    # Statistics
    customer_count = models.PositiveIntegerField(default=0)
    avg_order_value = models.DecimalField(max_digits=12, decimal_places=2, default=0)
    total_revenue = models.DecimalField(max_digits=15, decimal_places=2, default=0)
    
    # Associated dataset
    dataset = models.ForeignKey(Dataset, on_delete=models.CASCADE, related_name='customer_segments')
    
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'customer_segments'
        ordering = ['-total_revenue']
    
    def __str__(self):
        return f"{self.name} ({self.customer_count} customers)"


class AnomalyDetection(models.Model):
    """Anomaly detection results"""
    
    SEVERITY_CHOICES = [
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('high', 'High'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    dataset = models.ForeignKey(Dataset, on_delete=models.CASCADE, related_name='anomalies')
    
    anomaly_type = models.CharField(max_length=100)
    severity = models.CharField(max_length=10, choices=SEVERITY_CHOICES)
    description = models.TextField()
    
    # Related data
    related_records = models.JSONField(default=list, help_text="IDs of related records")
    
    # Detection metadata
    detected_value = models.FloatField()
    expected_value = models.FloatField()
    deviation_percentage = models.FloatField()
    
    is_resolved = models.BooleanField(default=False)
    resolved_at = models.DateTimeField(blank=True, null=True)
    resolved_by = models.ForeignKey(User, on_delete=models.SET_NULL, blank=True, null=True)
    
    detected_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'anomaly_detections'
        ordering = ['-detected_at']
    
    def __str__(self):
        return f"{self.anomaly_type} - {self.severity}"
