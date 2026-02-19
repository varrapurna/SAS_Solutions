"""
Celery configuration for sass_backend project.
"""
import os
from celery import Celery

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'sass_backend.settings')

app = Celery('sass_backend')
app.config_from_object('django.conf:settings', namespace='CELERY')
app.autodiscover_tasks()
