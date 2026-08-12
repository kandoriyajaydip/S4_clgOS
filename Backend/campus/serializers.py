from rest_framework import serializers
from django.contrib.auth.models import User
from .models import (
    InstitutionProfile, CampusLocation, Department, FacultyProfile,
    CampusFacility, Club, ClubPosition, ClubAnnouncement, ClubEvent,
    ClubDocument, ClubMeeting, ClubAchievement, ClubJoinRequest, JoinVote,
    GovernanceNode, RolePrivilege, GovernanceWorkflow
)

class InstitutionProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = InstitutionProfile
        fields = '__all__'


class CampusLocationSerializer(serializers.ModelSerializer):
    category_display = serializers.CharField(source='get_category_display', read_only=True)

    class Meta:
        model = CampusLocation
        fields = '__all__'


class FacultyProfileSerializer(serializers.ModelSerializer):
    department_name = serializers.CharField(source='department.name', read_only=True)
    department_code = serializers.CharField(source='department.code', read_only=True)

    class Meta:
        model = FacultyProfile
        fields = '__all__'


class DepartmentSerializer(serializers.ModelSerializer):
    faculty = FacultyProfileSerializer(many=True, read_only=True)
    faculty_count = serializers.IntegerField(source='faculty.count', read_only=True)

    class Meta:
        model = Department
        fields = '__all__'


class CampusFacilitySerializer(serializers.ModelSerializer):
    facility_type_display = serializers.CharField(source='get_facility_type_display', read_only=True)

    class Meta:
        model = CampusFacility
        fields = '__all__'


class ClubPositionSerializer(serializers.ModelSerializer):
    student_name = serializers.SerializerMethodField()
    student_username = serializers.CharField(source='student.username', read_only=True)
    role_display = serializers.CharField(source='get_role_display', read_only=True)
    rank = serializers.IntegerField(source='get_rank', read_only=True)

    class Meta:
        model = ClubPosition
        fields = ['id', 'club', 'student', 'student_name', 'student_username', 'role', 'role_display', 'is_authorised_leader', 'rank', 'date_joined']

    def get_student_name(self, obj):
        return obj.student.get_full_name() or obj.student.username


class ClubAnnouncementSerializer(serializers.ModelSerializer):
    posted_by_name = serializers.SerializerMethodField()

    class Meta:
        model = ClubAnnouncement
        fields = '__all__'

    def get_posted_by_name(self, obj):
        if obj.posted_by:
            return obj.posted_by.get_full_name() or obj.posted_by.username
        return "Club Leader"


class ClubEventSerializer(serializers.ModelSerializer):
    class Meta:
        model = ClubEvent
        fields = '__all__'


class ClubDocumentSerializer(serializers.ModelSerializer):
    category_display = serializers.CharField(source='get_category_display', read_only=True)
    uploaded_by_name = serializers.SerializerMethodField()

    class Meta:
        model = ClubDocument
        fields = '__all__'

    def get_uploaded_by_name(self, obj):
        if obj.uploaded_by:
            return obj.uploaded_by.get_full_name() or obj.uploaded_by.username
        return "Club Executive"


class ClubMeetingSerializer(serializers.ModelSerializer):
    class Meta:
        model = ClubMeeting
        fields = '__all__'


class ClubAchievementSerializer(serializers.ModelSerializer):
    class Meta:
        model = ClubAchievement
        fields = '__all__'


class JoinVoteSerializer(serializers.ModelSerializer):
    leader_name = serializers.SerializerMethodField()
    leader_role = serializers.CharField(source='leader.get_role_display', read_only=True)

    class Meta:
        model = JoinVote
        fields = ['id', 'request', 'leader', 'leader_name', 'leader_role', 'vote', 'remarks', 'voted_on']

    def get_leader_name(self, obj):
        return obj.leader.student.get_full_name() or obj.leader.student.username


class ClubJoinRequestSerializer(serializers.ModelSerializer):
    student_name = serializers.SerializerMethodField()
    student_email = serializers.CharField(source='student.email', read_only=True)
    club_name = serializers.CharField(source='club.name', read_only=True)
    votes = JoinVoteSerializer(many=True, read_only=True)
    vote_summary = serializers.SerializerMethodField()

    class Meta:
        model = ClubJoinRequest
        fields = ['id', 'student', 'student_name', 'student_email', 'club', 'club_name', 'status', 'message', 'applied_on', 'resolved_on', 'votes', 'vote_summary']
        read_only_fields = ['student', 'status', 'applied_on', 'resolved_on']

    def get_student_name(self, obj):
        return obj.student.get_full_name() or obj.student.username

    def get_vote_summary(self, obj):
        total_authorized_leaders = ClubPosition.objects.filter(club=obj.club, is_authorised_leader=True).count()
        accept_votes = obj.votes.filter(vote=True).count()
        reject_votes = obj.votes.filter(vote=False).count()
        return {
            'total_authorized_leaders': total_authorized_leaders,
            'votes_cast': obj.votes.count(),
            'accept_votes': accept_votes,
            'reject_votes': reject_votes
        }


class ClubListSerializer(serializers.ModelSerializer):
    category_display = serializers.CharField(source='get_category_display', read_only=True)
    mentor_name = serializers.CharField(source='faculty_mentor.name', read_only=True)
    members_count = serializers.IntegerField(source='memberships.count', read_only=True)
    leaders = serializers.SerializerMethodField()

    class Meta:
        model = Club
        fields = ['id', 'name', 'category', 'category_display', 'description', 'objectives', 'logo', 'faculty_mentor', 'mentor_name', 'members_count', 'leaders', 'created_at']

    def get_leaders(self, obj):
        leaders = obj.memberships.filter(is_authorised_leader=True).order_by('role')
        return ClubPositionSerializer(leaders, many=True).data


class ClubDetailSerializer(serializers.ModelSerializer):
    category_display = serializers.CharField(source='get_category_display', read_only=True)
    mentor = FacultyProfileSerializer(source='faculty_mentor', read_only=True)
    members = ClubPositionSerializer(source='memberships', many=True, read_only=True)
    announcements = ClubAnnouncementSerializer(many=True, read_only=True)
    events = ClubEventSerializer(many=True, read_only=True)
    documents = ClubDocumentSerializer(many=True, read_only=True)
    meetings = ClubMeetingSerializer(many=True, read_only=True)
    achievements = ClubAchievementSerializer(many=True, read_only=True)
    user_membership = serializers.SerializerMethodField()

    class Meta:
        model = Club
        fields = '__all__'

    def get_user_membership(self, obj):
        request = self.context.get('request')
        if request and request.user.is_authenticated:
            membership = ClubPosition.objects.filter(club=obj, student=request.user).first()
            if membership:
                return {
                    'is_member': True,
                    'role': membership.role,
                    'role_display': membership.get_role_display(),
                    'is_authorised_leader': membership.is_authorised_leader
                }
            # Check pending request
            pending = ClubJoinRequest.objects.filter(club=obj, student=request.user, status='PENDING').exists()
            return {
                'is_member': False,
                'has_pending_request': pending
            }
        return {'is_member': False, 'has_pending_request': False}


class GovernanceNodeSerializer(serializers.ModelSerializer):
    class Meta:
        model = GovernanceNode
        fields = '__all__'


class RolePrivilegeSerializer(serializers.ModelSerializer):
    class Meta:
        model = RolePrivilege
        fields = '__all__'


class GovernanceWorkflowSerializer(serializers.ModelSerializer):
    class Meta:
        model = GovernanceWorkflow
        fields = '__all__'

