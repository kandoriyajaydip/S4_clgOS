from django.urls import path
from . import views

urlpatterns = [
    path('calendar/', views.academic_calendar_view, name='academic_calendar'),
    path('management/', views.calendar_management_view, name='calendar_management'),
    path('management/delete/', views.calendar_delete_view, name='calendar_delete'),

    # Timetable Module Routes
    path('timetable/', views.timetable_view, name='timetable_view'),
    path('timetable/division/<str:division>/', views.timetable_view, name='timetable_view_division'),
    path('timetable/management/', views.timetable_management_view, name='timetable_management'),
    path('timetable/management/upload/', views.timetable_upload_api, name='timetable_upload'),
    path('timetable/management/delete/<int:table_id>/', views.timetable_delete_api, name='timetable_delete'),
    path('timetable/overlay/edit/', views.overlay_edit_api, name='overlay_edit'),
    
    # Attendance Module Routes
    path('attendance/manage/', views.attendance_admin_view, name='attendance_admin'),
    path('attendance/import/', views.import_attendance_view, name='import_attendance'),
    path('attendance/student/', views.attendance_student_view, name='attendance_student'),
    path('internal-marks/', views.internal_marks_router, name='internal_marks_router'),
]

