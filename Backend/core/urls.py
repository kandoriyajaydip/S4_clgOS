from django.urls import path
from . import views

urlpatterns = [
    path('import-students/', views.import_students, name='import_students'),
    path('clear-database/', views.clear_database, name='clear_database'),
    path('os/my_profile/', views.my_profile, name='my_profile'),
    path('os/notifications/read/', views.mark_notifications_read, name='mark_notifications_read'),
    path('os/<str:module_key>/', views.os_placeholder, name='os_placeholder'),
]
