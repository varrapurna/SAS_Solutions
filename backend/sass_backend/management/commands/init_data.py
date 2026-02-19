#!/usr/bin/env python
"""
Management command to initialize default data
"""
from django.core.management.base import BaseCommand
from accounts.models import User
from ml_models.models import MLModel
from reports.models import ReportTemplate


class Command(BaseCommand):
    help = 'Initialize default data for SAS platform'
    
    def handle(self, *args, **kwargs):
        self.stdout.write('Initializing default data...')
        
        # Create default admin user if not exists
        if not User.objects.filter(email='admin@sass.io').exists():
            User.objects.create_superuser(
                username='admin',
                email='admin@sass.io',
                password='password',
                role='admin',
                first_name='Admin',
                last_name='User'
            )
            self.stdout.write(self.style.SUCCESS('Created admin user: admin@sass.io'))
        
        # Create default user if not exists
        if not User.objects.filter(email='user@sass.io').exists():
            User.objects.create_user(
                username='user',
                email='user@sass.io',
                password='password',
                role='user',
                first_name='Regular',
                last_name='User'
            )
            self.stdout.write(self.style.SUCCESS('Created user: user@sass.io'))
        
        # Create default ML models
        ml_models = [
            {
                'name': 'Random Forest Classifier',
                'model_type': 'random_forest',
                'description': 'Ensemble learning method for classification tasks',
                'features': ['price', 'quantity', 'total_amount'],
                'target_column': 'customer_segment',
                'hyperparameters': {'n_estimators': 100, 'max_depth': None},
            },
            {
                'name': 'K-Means Clustering',
                'model_type': 'kmeans',
                'description': 'Unsupervised learning for customer segmentation',
                'features': ['price', 'quantity', 'total_amount'],
                'hyperparameters': {'n_clusters': 4},
            },
            {
                'name': 'Decision Tree Classifier',
                'model_type': 'decision_tree',
                'description': 'Tree-based model for interpretable predictions',
                'features': ['price', 'quantity', 'total_amount'],
                'target_column': 'customer_segment',
                'hyperparameters': {'max_depth': 10},
            },
            {
                'name': 'Logistic Regression',
                'model_type': 'logistic_regression',
                'description': 'Binary classification for purchase prediction',
                'features': ['price', 'quantity'],
                'target_column': 'customer_segment',
                'hyperparameters': {'max_iter': 1000},
            },
            {
                'name': 'XGBoost Classifier',
                'model_type': 'xgboost',
                'description': 'Gradient boosting for advanced predictions',
                'features': ['price', 'quantity', 'total_amount'],
                'target_column': 'customer_segment',
                'hyperparameters': {'n_estimators': 100, 'max_depth': 3, 'learning_rate': 0.1},
            },
        ]
        
        for model_data in ml_models:
            MLModel.objects.get_or_create(
                name=model_data['name'],
                defaults=model_data
            )
        
        self.stdout.write(self.style.SUCCESS('Created ML models'))
        
        # Create default report templates
        report_templates = [
            {
                'name': 'Sales Summary',
                'description': 'Comprehensive sales performance report',
                'report_type': 'sales_summary',
                'config': {
                    'sections': ['kpis', 'revenue_trend', 'top_products', 'regional_performance'],
                    'include_charts': True,
                },
                'is_default': True,
            },
            {
                'name': 'Forecast Report',
                'description': 'Revenue forecasting and predictions',
                'report_type': 'forecast',
                'config': {
                    'sections': ['forecast_summary', 'confidence_intervals', 'trend_analysis'],
                    'include_charts': True,
                },
            },
            {
                'name': 'Customer Segmentation',
                'description': 'Customer segment analysis',
                'report_type': 'segmentation',
                'config': {
                    'sections': ['segment_summary', 'segment_details', 'recommendations'],
                    'include_charts': True,
                },
            },
        ]
        
        for template_data in report_templates:
            ReportTemplate.objects.get_or_create(
                name=template_data['name'],
                defaults=template_data
            )
        
        self.stdout.write(self.style.SUCCESS('Created report templates'))
        
        self.stdout.write(self.style.SUCCESS('Default data initialized successfully!'))
