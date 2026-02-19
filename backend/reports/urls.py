"""
Reports URLs
"""
from django.urls import path
from . import views

urlpatterns = [
    # Reports
    path('', views.ReportListCreateView.as_view(), name='report_list_create'),
    path('<uuid:id>/', views.ReportDetailView.as_view(), name='report_detail'),
    path('<uuid:report_id>/download/', views.download_report, name='download_report'),
    path('generate/<uuid:dataset_id>/', views.generate_report_now, name='generate_report_now'),
    
    # Templates
    path('templates/', views.ReportTemplateListView.as_view(), name='report_template_list'),
    path('templates/<uuid:id>/', views.ReportTemplateDetailView.as_view(), name='report_template_detail'),
    
    # Scheduled Reports
    path('scheduled/', views.ScheduledReportListCreateView.as_view(), name='scheduled_report_list_create'),
    path('scheduled/<uuid:id>/', views.ScheduledReportDetailView.as_view(), name='scheduled_report_detail'),
]
