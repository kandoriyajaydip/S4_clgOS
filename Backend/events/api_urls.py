from django.urls import path
from . import api_views

urlpatterns = [
    path('create/', api_views.api_admin_create_event, name='api_admin_create_event'),
    path('list/', api_views.api_list_events, name='api_list_events'),
    path('details/<int:event_id>/', api_views.api_event_detail, name='api_event_detail'),
    path('admin-galleries/<int:event_id>/', api_views.api_admin_event_galleries, name='api_admin_event_galleries'),
]
