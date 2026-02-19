"""
Reports models - PDF report generation and management
"""
from django.db import models
import uuid
from accounts.models import User
from datasets.models import Dataset


class Report(models.Model):
    """Generated reports"""
    
    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('generating', 'Generating'),
        ('ready', 'Ready'),
        ('error', 'Error'),
    ]
    
    REPORT_TYPES = [
        ('sales_summary', 'Sales Summary'),
        ('forecast', 'Forecast Report'),
        ('segmentation', 'Customer Segmentation'),
        ('anomaly', 'Anomaly Report'),
        ('custom', 'Custom Report'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=255)
    report_type = models.CharField(max_length=20, choices=REPORT_TYPES)
    
    # Associated data
    dataset = models.ForeignKey(Dataset, on_delete=models.CASCADE, related_name='reports')
    created_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='reports')
    
    # Report configuration
    filters = models.JSONField(default=dict, help_text="Filters applied to the report")
    config = models.JSONField(default=dict, help_text="Report configuration")
    
    # Report file
    file = models.FileField(upload_to='reports/%Y/%m/', blank=True, null=True)
    file_size = models.PositiveBigIntegerField(default=0)
    
    # Status
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='pending')
    error_message = models.TextField(blank=True, null=True)
    
    # Metadata
    generated_at = models.DateTimeField(blank=True, null=True)
    download_count = models.PositiveIntegerField(default=0)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'reports'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.name} ({self.report_type})"
    
    @property
    def file_size_formatted(self):
        """Return human-readable file size"""
        size = self.file_size
        for unit in ['B', 'KB', 'MB', 'GB']:
            if size < 1024:
                return f"{size:.1f} {unit}"
            size /= 1024
        return f"{size:.1f} TB"


class ReportTemplate(models.Model):
    """Report templates"""
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=100)
    description = models.TextField(blank=True, null=True)
    report_type = models.CharField(max_length=20, choices=Report.REPORT_TYPES)
    
    # Template configuration
    config = models.JSONField(default=dict, help_text="Default template configuration")
    
    # Template file (optional)
    template_file = models.FileField(upload_to='report_templates/', blank=True, null=True)
    
    is_active = models.BooleanField(default=True)
    is_default = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'report_templates'
        ordering = ['name']
    
    def __str__(self):
        return self.name


class ScheduledReport(models.Model):
    """Scheduled recurring reports"""
    
    FREQUENCY_CHOICES = [
        ('daily', 'Daily'),
        ('weekly', 'Weekly'),
        ('monthly', 'Monthly'),
        ('quarterly', 'Quarterly'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=100)
    report_template = models.ForeignKey(ReportTemplate, on_delete=models.CASCADE, related_name='scheduled_reports')
    dataset = models.ForeignKey(Dataset, on_delete=models.CASCADE, related_name='scheduled_reports')
    created_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='scheduled_reports')
    
    # Schedule configuration
    frequency = models.CharField(max_length=10, choices=FREQUENCY_CHOICES)
    day_of_week = models.PositiveSmallIntegerField(blank=True, null=True, help_text="0=Monday, 6=Sunday")
    day_of_month = models.PositiveSmallIntegerField(blank=True, null=True)
    time = models.TimeField(default='09:00')
    
    # Recipients
    email_recipients = models.JSONField(default=list, help_text="List of email addresses")
    
    is_active = models.BooleanField(default=True)
    last_run_at = models.DateTimeField(blank=True, null=True)
    next_run_at = models.DateTimeField(blank=True, null=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'scheduled_reports'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.name} ({self.frequency})"
