"""
Datasets models - CSV data management
"""
from django.db import models
import uuid
from accounts.models import User


class Dataset(models.Model):
    """Dataset model for uploaded CSV files"""
    
    STATUS_CHOICES = [
        ('uploading', 'Uploading'),
        ('processing', 'Processing'),
        ('ready', 'Ready'),
        ('error', 'Error'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    filename = models.CharField(max_length=255)
    file = models.FileField(upload_to='datasets/%Y/%m/')
    uploaded_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='datasets')
    row_count = models.PositiveIntegerField(default=0)
    column_count = models.PositiveIntegerField(default=0)
    columns = models.JSONField(default=list, help_text="List of column names")
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='uploading')
    error_message = models.TextField(blank=True, null=True)
    file_size = models.PositiveBigIntegerField(default=0, help_text="File size in bytes")
    description = models.TextField(blank=True, null=True)
    tags = models.JSONField(default=list, blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    processed_at = models.DateTimeField(blank=True, null=True)
    
    class Meta:
        db_table = 'datasets'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.filename} ({self.row_count} rows)"
    
    @property
    def file_size_formatted(self):
        """Return human-readable file size"""
        size = self.file_size
        for unit in ['B', 'KB', 'MB', 'GB']:
            if size < 1024:
                return f"{size:.1f} {unit}"
            size /= 1024
        return f"{size:.1f} TB"


class SalesData(models.Model):
    """Sales data model - individual records from CSV"""
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    dataset = models.ForeignKey(Dataset, on_delete=models.CASCADE, related_name='sales_records')
    order_id = models.CharField(max_length=100)
    date = models.DateField()
    product = models.CharField(max_length=255)
    category = models.CharField(max_length=100)
    price = models.DecimalField(max_digits=12, decimal_places=2)
    quantity = models.PositiveIntegerField()
    total_amount = models.DecimalField(max_digits=12, decimal_places=2)
    region = models.CharField(max_length=100)
    city = models.CharField(max_length=100)
    country = models.CharField(max_length=100)
    payment_method = models.CharField(max_length=50, blank=True, null=True)
    shipping_method = models.CharField(max_length=50, blank=True, null=True)
    customer_segment = models.CharField(max_length=50, blank=True, null=True)
    customer_id = models.CharField(max_length=100, blank=True, null=True)
    discount = models.DecimalField(max_digits=5, decimal_places=2, default=0)
    tax = models.DecimalField(max_digits=10, decimal_places=2, default=0)
    
    # Additional fields for ML
    features = models.JSONField(default=dict, blank=True, help_text="Extracted features for ML")
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'sales_data'
        ordering = ['-date']
        indexes = [
            models.Index(fields=['dataset', 'date']),
            models.Index(fields=['category']),
            models.Index(fields=['region']),
            models.Index(fields=['customer_segment']),
        ]
    
    def __str__(self):
        return f"{self.order_id} - {self.product} (${self.total_amount})"
    
    def save(self, *args, **kwargs):
        # Auto-calculate total amount
        if not self.total_amount:
            self.total_amount = self.price * self.quantity * (1 - self.discount / 100) + self.tax
        super().save(*args, **kwargs)


class DataImportLog(models.Model):
    """Log for data import operations"""
    
    STATUS_CHOICES = [
        ('started', 'Started'),
        ('in_progress', 'In Progress'),
        ('completed', 'Completed'),
        ('failed', 'Failed'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    dataset = models.ForeignKey(Dataset, on_delete=models.CASCADE, related_name='import_logs')
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='started')
    rows_processed = models.PositiveIntegerField(default=0)
    rows_failed = models.PositiveIntegerField(default=0)
    error_details = models.JSONField(default=list, blank=True)
    started_at = models.DateTimeField(auto_now_add=True)
    completed_at = models.DateTimeField(blank=True, null=True)
    
    class Meta:
        db_table = 'data_import_logs'
        ordering = ['-started_at']
    
    def __str__(self):
        return f"Import {self.dataset.filename} - {self.status}"
