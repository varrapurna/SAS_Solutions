"""
Datasets URLs
"""
from django.urls import path
from . import views

urlpatterns = [
    # Dataset CRUD
    path('', views.DatasetListCreateView.as_view(), name='dataset_list_create'),
    path('<uuid:id>/', views.DatasetDetailView.as_view(), name='dataset_detail'),
    
    # Dataset operations
    path('<uuid:dataset_id>/preview/', views.dataset_preview, name='dataset_preview'),
    path('<uuid:dataset_id>/download/', views.dataset_download, name='dataset_download'),
    path('<uuid:dataset_id>/summary/', views.dataset_summary, name='dataset_summary'),
    path('<uuid:dataset_id>/filter/', views.filter_sales_data, name='filter_sales_data'),
    
    # Metadata
    path('<uuid:dataset_id>/categories/', views.get_categories, name='get_categories'),
    path('<uuid:dataset_id>/regions/', views.get_regions, name='get_regions'),
]
