from django.urls import path
from . import api_views

urlpatterns = [
    path('config/', api_views.api_project_config, name='api_project_config'),
    path('my-groups/', api_views.api_my_groups, name='api_my_groups'),
    path('division-projects/', api_views.api_division_projects, name='api_division_projects'),
    path('submit/', api_views.api_submit_group, name='api_submit_group'),
    path('drafts/', api_views.api_list_drafts, name='api_list_drafts'),
    path('join-request/', api_views.api_join_request, name='api_join_request'),
    path('handle-request/', api_views.api_handle_request, name='api_handle_request'),
    path('admin-dashboard/', api_views.api_admin_dashboard, name='api_admin_dashboard'),
    path('admin-update-config/', api_views.api_admin_update_config, name='api_admin_update_config'),
    path('admin-create-config/', api_views.api_admin_create_project_config, name='api_admin_create_project_config'),
    path('validate-enrollment/', api_views.api_validate_enrollment, name='api_validate_enrollment'),
]
