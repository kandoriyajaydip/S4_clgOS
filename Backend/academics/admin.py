from django.contrib import admin
from .models import AcademicCalendar, AttendanceRecord

@admin.register(AcademicCalendar)
class AcademicCalendarAdmin(admin.ModelAdmin):
    list_display = ('academic_year', 'semester', 'uploaded_at', 'status', 'uploaded_by')
    readonly_fields = ('uploaded_at', 'uploaded_by')
    
    def save_model(self, request, obj, form, change):
        if not obj.pk:
            obj.uploaded_by = request.user
        super().save_model(request, obj, form, change)

    def change_view(self, request, object_id, form_url='', extra_context=None):
        if extra_context is None:
            extra_context = {}
        extra_context['show_save_and_add_another'] = False
        return super().change_view(request, object_id, form_url, extra_context=extra_context)
        
    def add_view(self, request, form_url='', extra_context=None):
        if extra_context is None:
            extra_context = {}
        # If a calendar already exists, display a notice to the admin
        if AcademicCalendar.objects.exists():
            from django.contrib import messages
            messages.warning(request, "Replacing Existing Calendar: An Academic Calendar is already active. Uploading this will replace it globally.")
        
        extra_context['show_save_and_add_another'] = False
        return super().add_view(request, form_url, extra_context=extra_context)

@admin.register(AttendanceRecord)
class AttendanceRecordAdmin(admin.ModelAdmin):
    list_display = ('student', 'date', 'lecture_number', 'subject', 'status', 'sy', 'division')
    list_filter = ('date', 'sy', 'division', 'subject', 'status')
    search_fields = ('student__enrollment_number', 'student__student_name', 'subject')
    ordering = ('-date', '-timestamp')
