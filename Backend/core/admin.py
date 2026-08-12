from django.contrib import admin
from .models import MasterStudent, ImportHistory

@admin.register(MasterStudent)
class MasterStudentAdmin(admin.ModelAdmin):
    change_list_template = "admin/core/masterstudent/change_list.html"
    list_display = ('enrollment_number', 'student_name', 'branch', 'sy', 'division', 'roll_number', 'created_at')
    search_fields = ('enrollment_number', 'student_name', 'branch', 'sy', 'division', 'roll_number')
    list_filter = ('sy', 'branch', 'division')
    list_per_page = 50
    ordering = ('-created_at',)

@admin.register(ImportHistory)
class ImportHistoryAdmin(admin.ModelAdmin):
    list_display = ('filename', 'total_found', 'inserted', 'skipped', 'failed', 'created_at')
    list_per_page = 50
    ordering = ('-created_at',)
