from django.urls import path
from . import views

urlpatterns = [
    path('calendar/', views.api_academic_calendar, name='api_academic_calendar'),
    path('management/upload/', views.api_calendar_upload, name='api_calendar_upload'),
    path('management/delete/', views.api_calendar_delete, name='api_calendar_delete'),
    
    # Timetable API
    path('timetable/', views.api_timetable_view, name='api_timetable'),
    path('timetable/division/<str:division>/', views.api_timetable_view, name='api_timetable_division'),
    
    # Attendance API
    path('attendance/student/', views.api_attendance_student_view, name='api_attendance_student'),
    path('attendance/divisions/<str:sy>/', views.api_get_divisions, name='api_attendance_divisions'),
    path('attendance/students/<str:sy>/<str:division>/', views.api_get_students, name='api_attendance_students'),
    path('attendance/save/', views.api_save_attendance, name='api_attendance_save'),
    
    # Internal Marks API
    path('internal-marks/student/', views.api_internal_marks_student_view, name='api_internal_marks_student'),
]
