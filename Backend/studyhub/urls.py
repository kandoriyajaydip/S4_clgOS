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
    path('api/download/<int:material_id>/', views.download_material, name='studyhub_download_material'),
    path('admin-delete/<int:material_id>/', views.studyhub_admin_delete, name='studyhub_admin_delete'),
    
    # Advanced AI Hub Multi-Mode APIs
    path('api/ai_assistant/', views.api_ai_assistant, name='api_ai_assistant'),
    path('api/ai_study/', views.api_ai_study, name='api_ai_study'),
    path('api/ai_summarizer/', views.api_ai_summarizer, name='api_ai_summarizer'),
    path('api/ai_questions/', views.api_ai_questions, name='api_ai_questions'),
    path('api/fetch_material/', views.api_fetch_material, name='api_fetch_material'),
]
