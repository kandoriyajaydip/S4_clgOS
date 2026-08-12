from django.urls import path
from .api_views import (
    api_dashboard_stats,
    api_dashboard_notifications,
    api_dashboard_events,
    api_dashboard_schedule,
    api_global_notices,
    api_admin_create_notice,
    api_submit_complaint,
    api_get_complaints,
    api_get_my_complaints,
    api_resolve_complaint
)

urlpatterns = [
    path('stats/', api_dashboard_stats, name='api_dashboard_stats'),
    path('notifications/', api_dashboard_notifications, name='api_dashboard_notifications'),
    path('events/', api_dashboard_events, name='api_dashboard_events'),
    path('schedule/', api_dashboard_schedule, name='api_dashboard_schedule'),
    path('notices/', api_global_notices, name='api_global_notices'),
    path('admin-create-notice/', api_admin_create_notice, name='api_admin_create_notice'),
    path('complaints/submit/', api_submit_complaint, name='api_submit_complaint'),
    path('complaints/all/', api_get_complaints, name='api_get_complaints'),
    path('complaints/me/', api_get_my_complaints, name='api_get_my_complaints'),
    path('complaints/<int:complaint_id>/resolve/', api_resolve_complaint, name='api_resolve_complaint'),
]
