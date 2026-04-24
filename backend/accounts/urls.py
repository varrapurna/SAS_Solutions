"""
Accounts URLs
"""
from django.urls import path
from . import views

urlpatterns = [
    # Authentication
    path('login/', views.login, name='login'),
    path('logout/', views.logout, name='logout'),
    path('refresh/', views.refresh_token, name='refresh_token'),
    path('me/', views.me, name='me'),
    path('profile/', views.profile_update, name='profile_update'),
    path('change-password/', views.change_password, name='change_password'),
    
    # User Management (Admin only)
    path('users/', views.UserListCreateView.as_view(), name='user_list_create'),
    path('users/<uuid:id>/', views.UserDetailView.as_view(), name='user_detail'),
    
    # User Activities
    path('activities/', views.UserActivityListView.as_view(), name='user_activities'),
    
    # Notifications
    path('notifications/', views.NotificationListView.as_view(), name='notifications'),
    path('notifications/<uuid:notification_id>/read/', views.mark_notification_read, name='mark_notification_read'),
    path('notifications/create/', views.create_notification, name='create_notification'),
]
