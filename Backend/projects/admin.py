from django.contrib import admin
from .models import ProjectConfiguration, ProjectGroup, GroupMember, JoinRequest

@admin.register(ProjectConfiguration)
class ProjectConfigurationAdmin(admin.ModelAdmin):
    list_display = ('applicable_to', 'members_per_group', 'group_formation_scope', 'is_active', 'deadline')
    list_filter = ('applicable_to', 'is_active')

@admin.register(ProjectGroup)
class ProjectGroupAdmin(admin.ModelAdmin):
    list_display = ('title', 'project_type', 'status', 'is_looking_for_members')
    list_filter = ('status', 'project_type')
    search_fields = ('title',)

@admin.register(GroupMember)
class GroupMemberAdmin(admin.ModelAdmin):
    list_display = ('group', 'student', 'is_leader')
    search_fields = ('student__enrollment_number', 'group__title')

@admin.register(JoinRequest)
class JoinRequestAdmin(admin.ModelAdmin):
    list_display = ('group', 'student', 'status', 'created_at')
    list_filter = ('status',)
