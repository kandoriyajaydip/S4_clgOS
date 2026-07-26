from django.urls import path
from . import views

urlpatterns = [
    path('', views.studyhub_router, name='studyhub_router'),
    path('admin-upload/', views.studyhub_admin_upload, name='studyhub_admin_upload'),
    path('student/notes/', views.studyhub_student_notes, name='studyhub_student_notes'),
    path('student/question-bank/', views.studyhub_student_qb, name='studyhub_student_qb'),
    path('student/syllabus/', views.studyhub_student_syllabus, name='studyhub_student_syllabus'),
    path('student/books/', views.studyhub_student_books, name='studyhub_student_books'),
    path('viewer/<int:pk>/', views.studyhub_pdf_viewer, name='studyhub_pdf_viewer'),
    path('student/ai-chat/<int:material_id>/', views.studyhub_ai_chat, name='studyhub_ai_chat'),
    path('admin-delete/<int:material_id>/', views.studyhub_admin_delete, name='studyhub_admin_delete'),
]
