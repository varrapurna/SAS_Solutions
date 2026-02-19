"""
ML Models URLs
"""
from django.urls import path
from . import views

urlpatterns = [
    # ML Model Management
    path('models/', views.MLModelListCreateView.as_view(), name='mlmodel_list_create'),
    path('models/<uuid:id>/', views.MLModelDetailView.as_view(), name='mlmodel_detail'),
    path('models/<uuid:model_id>/train/', views.train_model, name='train_model'),
    
    # Classification
    path('classify/<uuid:dataset_id>/', views.run_classification, name='run_classification'),
    
    # Classification Results
    path('results/', views.ClassificationResultListView.as_view(), name='classification_result_list'),
    path('results/<uuid:id>/', views.ClassificationResultDetailView.as_view(), name='classification_result_detail'),
    
    # Customer Segments
    path('segments/', views.CustomerSegmentListView.as_view(), name='customer_segment_list'),
    path('segments/<uuid:dataset_id>/create/', views.create_customer_segments, name='create_customer_segments'),
    
    # Anomaly Detection
    path('anomalies/', views.AnomalyDetectionListView.as_view(), name='anomaly_detection_list'),
    path('anomalies/<uuid:dataset_id>/detect/', views.detect_anomalies, name='detect_anomalies'),
    path('anomalies/<uuid:anomaly_id>/resolve/', views.resolve_anomaly, name='resolve_anomaly'),
]
