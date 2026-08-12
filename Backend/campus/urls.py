from django.urls import path
from . import views

urlpatterns = [
    path('about/', views.about_college, name='about_college'),
    path('departments/', views.departments, name='departments'),
    path('faculty/', views.faculty_directory, name='faculty_directory'),
    path('facilities/', views.campus_facilities, name='campus_facilities'),
    
    path('clubs/', views.clubs_hub, name='clubs_hub'),
    path('clubs/<int:club_id>/', views.club_details, name='club_details'),
    path('clubs/vote/<int:request_id>/', views.cast_club_vote, name='cast_club_vote'),
]
