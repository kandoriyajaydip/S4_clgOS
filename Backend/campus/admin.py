from django.contrib import admin
from .models import (
    InstitutionProfile, CampusLocation, Department, FacultyProfile, CampusFacility,
    Club, ClubPosition, ClubAnnouncement, ClubEvent, ClubDocument,
    ClubMeeting, ClubAchievement, ClubJoinRequest, JoinVote
)

@admin.register(InstitutionProfile)
class InstitutionProfileAdmin(admin.ModelAdmin):
    list_display = ('name', 'short_name', 'contact_email', 'contact_phone')
    fieldsets = (
        ('General Information', {
            'fields': ('name', 'short_name', 'tagline', 'website_url')
        }),
        ('Location & Direct Maps Navigation', {
            'fields': ('address', 'google_maps_url', 'interactive_map_embed', 'campus_map_image')
        }),
        ('Contact Coordinates', {
            'fields': ('contact_email', 'contact_phone')
        }),
        ('Vision, Mission & Philosophy', {
            'fields': ('vision', 'mission', 'history', 'academic_philosophy')
        }),
        ('Institutional Policies & Code of Conduct', {
            'fields': (
                'rules_and_regulations', 'campus_code_of_conduct', 'attendance_policies',
                'examination_guidelines', 'disciplinary_procedures', 'general_expectations'
            )
        }),
        ('Organisational Structure', {
            'fields': ('organisational_structure',)
        }),
    )


@admin.register(CampusLocation)
class CampusLocationAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'building', 'floor', 'map_marker_icon')
    list_filter = ('category', 'building')
    search_fields = ('name', 'building', 'description')


class FacultyInline(admin.TabularInline):
    model = FacultyProfile
    extra = 0
    fields = ('name', 'designation', 'email', 'teaching_subjects')


@admin.register(Department)
class DepartmentAdmin(admin.ModelAdmin):
    list_display = ('name', 'code', 'hod_name', 'contact_email', 'contact_phone')
    search_fields = ('name', 'code', 'hod_name')
    inlines = [FacultyInline]


@admin.register(FacultyProfile)
class FacultyProfileAdmin(admin.ModelAdmin):
    list_display = ('name', 'designation', 'department', 'email', 'years_of_experience', 'office_location')
    list_filter = ('department', 'designation')
    search_fields = ('name', 'email', 'teaching_subjects', 'research_interests')


@admin.register(CampusFacility)
class CampusFacilityAdmin(admin.ModelAdmin):
    list_display = ('name', 'facility_type', 'location_building', 'operating_hours')
    list_filter = ('facility_type',)
    search_fields = ('name', 'description', 'available_services')


class ClubPositionInline(admin.TabularInline):
    model = ClubPosition
    extra = 1
    autocomplete_fields = ['student']


class ClubAnnouncementInline(admin.StackedInline):
    model = ClubAnnouncement
    extra = 0


class ClubEventInline(admin.TabularInline):
    model = ClubEvent
    extra = 0


class ClubDocumentInline(admin.TabularInline):
    model = ClubDocument
    extra = 0


@admin.register(Club)
class ClubAdmin(admin.ModelAdmin):
    list_display = ('name', 'category', 'faculty_mentor', 'created_at')
    list_filter = ('category',)
    search_fields = ('name', 'description')
    inlines = [ClubPositionInline, ClubAnnouncementInline, ClubEventInline, ClubDocumentInline]


@admin.register(ClubPosition)
class ClubPositionAdmin(admin.ModelAdmin):
    list_display = ('student', 'club', 'role', 'is_authorised_leader', 'date_joined')
    list_filter = ('club', 'role', 'is_authorised_leader')
    search_fields = ('student__username', 'student__first_name', 'student__last_name', 'club__name')


@admin.register(ClubAnnouncement)
class ClubAnnouncementAdmin(admin.ModelAdmin):
    list_display = ('title', 'club', 'is_pinned', 'posted_by', 'created_at')
    list_filter = ('club', 'is_pinned')
    search_fields = ('title', 'content')


@admin.register(ClubEvent)
class ClubEventAdmin(admin.ModelAdmin):
    list_display = ('title', 'club', 'start_date', 'venue')
    list_filter = ('club', 'start_date')
    search_fields = ('title', 'venue')


@admin.register(ClubDocument)
class ClubDocumentAdmin(admin.ModelAdmin):
    list_display = ('title', 'club', 'category', 'uploaded_by', 'uploaded_at')
    list_filter = ('club', 'category')
    search_fields = ('title',)


@admin.register(ClubMeeting)
class ClubMeetingAdmin(admin.ModelAdmin):
    list_display = ('topic', 'club', 'meeting_time', 'venue_or_link')
    list_filter = ('club', 'meeting_time')
    search_fields = ('topic', 'venue_or_link')


@admin.register(ClubAchievement)
class ClubAchievementAdmin(admin.ModelAdmin):
    list_display = ('title', 'club', 'date')
    list_filter = ('club',)
    search_fields = ('title', 'description')


class JoinVoteInline(admin.TabularInline):
    model = JoinVote
    extra = 0
    readonly_fields = ('leader', 'vote', 'remarks', 'voted_on')
    can_delete = False


@admin.register(ClubJoinRequest)
class ClubJoinRequestAdmin(admin.ModelAdmin):
    list_display = ('student', 'club', 'status', 'applied_on', 'resolved_on')
    list_filter = ('status', 'club')
    search_fields = ('student__username', 'club__name', 'message')
    inlines = [JoinVoteInline]


@admin.register(JoinVote)
class JoinVoteAdmin(admin.ModelAdmin):
    list_display = ('leader', 'request', 'vote', 'voted_on')
    list_filter = ('vote',)
