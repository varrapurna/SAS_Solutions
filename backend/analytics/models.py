"""
Analytics models - Dashboard widgets and saved views
"""
from django.db import models
import uuid
from accounts.models import User
from datasets.models import Dataset


class DashboardWidget(models.Model):
    """Custom dashboard widgets"""
    
    WIDGET_TYPES = [
        ('line_chart', 'Line Chart'),
        ('bar_chart', 'Bar Chart'),
        ('pie_chart', 'Pie Chart'),
        ('area_chart', 'Area Chart'),
        ('scatter_plot', 'Scatter Plot'),
        ('kpi_card', 'KPI Card'),
        ('table', 'Data Table'),
        ('heatmap', 'Heatmap'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='dashboard_widgets')
    name = models.CharField(max_length=100)
    widget_type = models.CharField(max_length=20, choices=WIDGET_TYPES)
    dataset = models.ForeignKey(Dataset, on_delete=models.CASCADE, related_name='widgets')
    
    # Widget configuration
    config = models.JSONField(default=dict, help_text="Widget configuration (axes, filters, etc.)")
    
    # Layout
    position_x = models.PositiveIntegerField(default=0)
    position_y = models.PositiveIntegerField(default=0)
    width = models.PositiveIntegerField(default=6)
    height = models.PositiveIntegerField(default=4)
    
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'dashboard_widgets'
        ordering = ['position_y', 'position_x']
    
    def __str__(self):
        return f"{self.name} ({self.widget_type})"


class SavedView(models.Model):
    """Saved filter views"""
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='saved_views')
    name = models.CharField(max_length=100)
    dataset = models.ForeignKey(Dataset, on_delete=models.CASCADE, related_name='saved_views')
    
    # Filter configuration
    filters = models.JSONField(default=dict, help_text="Saved filter configuration")
    
    is_default = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        db_table = 'saved_views'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.name} - {self.user.username}"


class KPIThreshold(models.Model):
    """KPI threshold configuration for alerts"""
    
    COMPARISON_CHOICES = [
        ('gt', 'Greater Than'),
        ('lt', 'Less Than'),
        ('eq', 'Equals'),
        ('gte', 'Greater Than or Equal'),
        ('lte', 'Less Than or Equal'),
    ]
    
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='kpi_thresholds')
    name = models.CharField(max_length=100)
    dataset = models.ForeignKey(Dataset, on_delete=models.CASCADE, related_name='kpi_thresholds')
    
    # Metric configuration
    metric_field = models.CharField(max_length=50, help_text="Field to monitor")
    aggregation = models.CharField(max_length=20, default='sum', help_text="sum, avg, count, etc.")
    
    # Threshold
    comparison = models.CharField(max_length=10, choices=COMPARISON_CHOICES)
    threshold_value = models.DecimalField(max_digits=15, decimal_places=2)
    
    # Alert configuration
    alert_enabled = models.BooleanField(default=True)
    alert_email = models.EmailField(blank=True, null=True)
    
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        db_table = 'kpi_thresholds'
        ordering = ['-created_at']
    
    def __str__(self):
        return f"{self.name} - {self.metric_field} {self.comparison} {self.threshold_value}"
