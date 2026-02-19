"""
Analytics URLs
"""
from django.urls import path
from . import views

urlpatterns = [
    # KPIs
    path('datasets/<uuid:dataset_id>/kpis/', views.get_kpis, name='get_kpis'),
    
    # Charts
    path('datasets/<uuid:dataset_id>/revenue-trend/', views.get_revenue_trend, name='get_revenue_trend'),
    path('datasets/<uuid:dataset_id>/sales-by-category/', views.get_sales_by_category, name='get_sales_by_category'),
    path('datasets/<uuid:dataset_id>/sales-by-region/', views.get_sales_by_region, name='get_sales_by_region'),
    path('datasets/<uuid:dataset_id>/sales-funnel/', views.get_sales_funnel, name='get_sales_funnel'),
    path('datasets/<uuid:dataset_id>/top-products/', views.get_top_products, name='get_top_products'),
    path('datasets/<uuid:dataset_id>/customer-segments/', views.get_customer_segments, name='get_customer_segments'),
    path('datasets/<uuid:dataset_id>/daily-sales/', views.get_daily_sales, name='get_daily_sales'),
    
    # Dashboard Widgets
    path('widgets/', views.DashboardWidgetListCreateView.as_view(), name='widget_list_create'),
    path('widgets/<uuid:id>/', views.DashboardWidgetDetailView.as_view(), name='widget_detail'),
    
    # Saved Views
    path('saved-views/', views.SavedViewListCreateView.as_view(), name='saved_view_list_create'),
    path('saved-views/<uuid:id>/', views.SavedViewDetailView.as_view(), name='saved_view_detail'),
]
