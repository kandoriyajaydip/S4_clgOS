from django.db.models import Q
from django.utils import timezone
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response

from .models import (
    InstitutionProfile, CampusLocation, Department, FacultyProfile,
    CampusFacility, Club, ClubPosition, ClubAnnouncement, ClubEvent,
    ClubDocument, ClubMeeting, ClubAchievement, ClubJoinRequest, JoinVote,
    GovernanceNode, RolePrivilege, GovernanceWorkflow
)
from .serializers import (
    InstitutionProfileSerializer, CampusLocationSerializer, DepartmentSerializer,
    FacultyProfileSerializer, CampusFacilitySerializer, ClubListSerializer,
    ClubDetailSerializer, ClubPositionSerializer, ClubAnnouncementSerializer,
    ClubEventSerializer, ClubDocumentSerializer, ClubMeetingSerializer,
    ClubAchievementSerializer, ClubJoinRequestSerializer, JoinVoteSerializer,
    GovernanceNodeSerializer, RolePrivilegeSerializer, GovernanceWorkflowSerializer
)
from .permissions import IsAdminOrReadOnly, IsClubLeaderOrReadOnly


class InstitutionProfileViewSet(viewsets.ModelViewSet):
    queryset = InstitutionProfile.objects.all()
    serializer_class = InstitutionProfileSerializer
    permission_classes = [IsAdminOrReadOnly]

    def list(self, request, *args, **kwargs):
        profile = InstitutionProfile.objects.first()
        if not profile:
            # Generate default fallback profile if not populated yet
            profile = InstitutionProfile.objects.create(
                name="L.J. Institute of Engineering & Technology",
                short_name="LJIET",
                tagline="Empowering Minds, Innovating Future",
                address="Near Sarkhej Sanand Cross Road, S.G. Highway, Ahmedabad, Gujarat 382210",
                google_maps_url="https://maps.google.com/?q=LJ+Institute+of+Engineering+and+Technology+Ahmedabad",
                contact_email="info@ljiet.edu.in",
                contact_phone="+91 79 2685 0000",
                website_url="https://www.ljiet.edu.in",
                vision="To be an institution of repute in technical education and research.",
                mission="To impart quality education and promote innovation, research, and holistic development."
            )
        serializer = self.get_serializer(profile)
        return Response(serializer.data)

    @action(detail=False, methods=['post', 'put', 'patch'], permission_classes=[IsAdminOrReadOnly])
    def update_profile(self, request):
        profile = InstitutionProfile.objects.first()
        if not profile:
            serializer = self.get_serializer(data=request.data)
        else:
            serializer = self.get_serializer(profile, data=request.data, partial=True)
        
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data, status=status.HTTP_200_OK)


class CampusLocationViewSet(viewsets.ModelViewSet):
    queryset = CampusLocation.objects.all()
    serializer_class = CampusLocationSerializer
    permission_classes = [IsAdminOrReadOnly]
    filterset_fields = ['category', 'building']

    def get_queryset(self):
        queryset = super().get_queryset()
        category = self.request.query_params.get('category')
        search = self.request.query_params.get('search')
        if category:
            queryset = queryset.filter(category=category.upper())
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) |
                Q(building__icontains=search) |
                Q(description__icontains=search)
            )
        return queryset


class DepartmentViewSet(viewsets.ModelViewSet):
    queryset = Department.objects.all()
    serializer_class = DepartmentSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        queryset = super().get_queryset()
        search = self.request.query_params.get('search')
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) |
                Q(code__icontains=search) |
                Q(introduction__icontains=search)
            )
        return queryset


class FacultyProfileViewSet(viewsets.ModelViewSet):
    queryset = FacultyProfile.objects.all().select_related('department')
    serializer_class = FacultyProfileSerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        queryset = super().get_queryset()
        search = self.request.query_params.get('search')
        department = self.request.query_params.get('department')
        designation = self.request.query_params.get('designation')
        subject = self.request.query_params.get('subject')

        if department:
            queryset = queryset.filter(
                Q(department__name__icontains=department) |
                Q(department__code__iexact=department)
            )
        if designation:
            queryset = queryset.filter(designation__icontains=designation)
        if subject:
            queryset = queryset.filter(teaching_subjects__icontains=subject)
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) |
                Q(department__name__icontains=search) |
                Q(department__code__icontains=search) |
                Q(designation__icontains=search) |
                Q(teaching_subjects__icontains=search) |
                Q(research_interests__icontains=search)
            )
        return queryset


class CampusFacilityViewSet(viewsets.ModelViewSet):
    queryset = CampusFacility.objects.all()
    serializer_class = CampusFacilitySerializer
    permission_classes = [IsAdminOrReadOnly]

    def get_queryset(self):
        queryset = super().get_queryset()
        facility_type = self.request.query_params.get('type') or self.request.query_params.get('facility_type')
        search = self.request.query_params.get('search')
        if facility_type:
            queryset = queryset.filter(facility_type=facility_type.upper())
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) |
                Q(description__icontains=search) |
                Q(available_services__icontains=search)
            )
        return queryset


class ClubViewSet(viewsets.ModelViewSet):
    queryset = Club.objects.all().prefetch_related('memberships', 'announcements', 'events', 'documents', 'meetings', 'achievements')
    permission_classes = [IsClubLeaderOrReadOnly]

    def get_serializer_class(self):
        if self.action == 'retrieve':
            return ClubDetailSerializer
        return ClubListSerializer

    def get_queryset(self):
        queryset = super().get_queryset()
        category = self.request.query_params.get('category')
        search = self.request.query_params.get('search')
        if category:
            queryset = queryset.filter(category=category.upper())
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) |
                Q(description__icontains=search) |
                Q(objectives__icontains=search)
            )
        return queryset

    @action(detail=True, methods=['get'], permission_classes=[permissions.IsAuthenticated])
    def my_status(self, request, pk=None):
        club = self.get_object()
        membership = ClubPosition.objects.filter(club=club, student=request.user).first()
        pending = ClubJoinRequest.objects.filter(club=club, student=request.user, status='PENDING').first()
        
        return Response({
            'is_member': bool(membership),
            'role': membership.role if membership else None,
            'role_display': membership.get_role_display() if membership else None,
            'is_authorised_leader': membership.is_authorised_leader if membership else False,
            'pending_request': ClubJoinRequestSerializer(pending).data if pending else None
        })


class ClubAnnouncementViewSet(viewsets.ModelViewSet):
    queryset = ClubAnnouncement.objects.all()
    serializer_class = ClubAnnouncementSerializer
    permission_classes = [IsClubLeaderOrReadOnly]

    def perform_create(self, serializer):
        serializer.save(posted_by=self.request.user)

    def get_queryset(self):
        queryset = super().get_queryset()
        club_id = self.request.query_params.get('club')
        if club_id:
            queryset = queryset.filter(club_id=club_id)
        return queryset


class ClubEventViewSet(viewsets.ModelViewSet):
    queryset = ClubEvent.objects.all()
    serializer_class = ClubEventSerializer
    permission_classes = [IsClubLeaderOrReadOnly]

    def get_queryset(self):
        queryset = super().get_queryset()
        club_id = self.request.query_params.get('club')
        if club_id:
            queryset = queryset.filter(club_id=club_id)
        return queryset


class ClubDocumentViewSet(viewsets.ModelViewSet):
    queryset = ClubDocument.objects.all()
    serializer_class = ClubDocumentSerializer
    permission_classes = [IsClubLeaderOrReadOnly]

    def perform_create(self, serializer):
        serializer.save(uploaded_by=self.request.user)

    def get_queryset(self):
        queryset = super().get_queryset()
        club_id = self.request.query_params.get('club')
        if club_id:
            queryset = queryset.filter(club_id=club_id)
        return queryset


class ClubMeetingViewSet(viewsets.ModelViewSet):
    queryset = ClubMeeting.objects.all()
    serializer_class = ClubMeetingSerializer
    permission_classes = [IsClubLeaderOrReadOnly]

    def perform_create(self, serializer):
        serializer.save(created_by=self.request.user)

    def get_queryset(self):
        queryset = super().get_queryset()
        club_id = self.request.query_params.get('club')
        if club_id:
            queryset = queryset.filter(club_id=club_id)
        return queryset


class ClubAchievementViewSet(viewsets.ModelViewSet):
    queryset = ClubAchievement.objects.all()
    serializer_class = ClubAchievementSerializer
    permission_classes = [IsClubLeaderOrReadOnly]

    def get_queryset(self):
        queryset = super().get_queryset()
        club_id = self.request.query_params.get('club')
        if club_id:
            queryset = queryset.filter(club_id=club_id)
        return queryset


class ClubJoinRequestViewSet(viewsets.ModelViewSet):
    queryset = ClubJoinRequest.objects.all().select_related('student', 'club').prefetch_related('votes')
    serializer_class = ClubJoinRequestSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        user = self.request.user
        if user.is_staff or user.is_superuser:
            return self.queryset

        # If user is authorized leader in any club, show pending requests for their clubs
        leader_clubs = ClubPosition.objects.filter(student=user, is_authorised_leader=True).values_list('club_id', flat=True)
        return self.queryset.filter(Q(student=user) | Q(club_id__in=leader_clubs))

    def perform_create(self, serializer):
        club = serializer.validated_data.get('club')
        # Prevent duplicate requests
        if ClubPosition.objects.filter(club=club, student=self.request.user).exists():
            raise serializers.ValidationError("You are already an enrolled member of this club.")
        if ClubJoinRequest.objects.filter(club=club, student=self.request.user, status='PENDING').exists():
            raise serializers.ValidationError("You already have an active pending join request for this club.")
        serializer.save(student=self.request.user)

    @action(detail=True, methods=['post'], permission_classes=[permissions.IsAuthenticated])
    def cast_vote(self, request, pk=None):
        join_request = self.get_object()
        user = request.user

        if join_request.status != 'PENDING':
            return Response(
                {"error": f"Voting is closed. Request has already been {join_request.status.lower()}."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Check if user is an authorized leader of this club
        leader_position = ClubPosition.objects.filter(
            club=join_request.club,
            student=user,
            is_authorised_leader=True
        ).first()

        if not leader_position and not (user.is_staff or user.is_superuser):
            return Response(
                {"error": "Unauthorized: Only designated club leaders can vote on membership applications."},
                status=status.HTTP_403_FORBIDDEN
            )

        vote_val = request.data.get('vote')
        remarks = request.data.get('remarks', '')

        if vote_val is None:
            return Response(
                {"error": "Vote parameter ('vote': true/false) is required."},
                status=status.HTTP_400_BAD_REQUEST
            )

        # Record or update vote
        if leader_position:
            join_vote, created = JoinVote.objects.update_or_create(
                request=join_request,
                leader=leader_position,
                defaults={'vote': bool(vote_val), 'remarks': remarks}
            )

        # Evaluate Quorum & Resolution Logic
        authorized_leaders = ClubPosition.objects.filter(club=join_request.club, is_authorised_leader=True)
        total_leaders = authorized_leaders.count()
        if total_leaders == 0:
            total_leaders = 1 # Fallback for admin-only clubs

        votes = join_request.votes.all()
        accept_votes = votes.filter(vote=True).count()
        reject_votes = votes.filter(vote=False).count()

        resolved = False
        outcome = None

        # Absolute Majority threshold
        if accept_votes > (total_leaders / 2):
            join_request.status = 'APPROVED'
            resolved = True
            outcome = 'APPROVED'
            # Enroll user into club
            ClubPosition.objects.get_or_create(
                club=join_request.club,
                student=join_request.student,
                defaults={'role': 'MEMBER', 'is_authorised_leader': False}
            )
        elif reject_votes > (total_leaders / 2):
            join_request.status = 'REJECTED'
            resolved = True
            outcome = 'REJECTED'
        elif votes.count() >= total_leaders:
            # All leaders have voted - handle Tie-Breaker
            if accept_votes == reject_votes:
                # Find the highest ranking leader who voted
                highest_ranking_vote = votes.order_by('leader__role').first()
                if highest_ranking_vote and highest_ranking_vote.vote:
                    join_request.status = 'APPROVED'
                    ClubPosition.objects.get_or_create(
                        club=join_request.club,
                        student=join_request.student,
                        defaults={'role': 'MEMBER', 'is_authorised_leader': False}
                    )
                    outcome = 'APPROVED (Tie-Breaker Deciding Vote)'
                else:
                    join_request.status = 'REJECTED'
                    outcome = 'REJECTED (Tie-Breaker Deciding Vote)'
                resolved = True

        if resolved:
            join_request.resolved_on = timezone.now()
            join_request.save()

        return Response({
            "message": "Vote successfully recorded.",
            "status": join_request.status,
            "resolved": resolved,
            "outcome": outcome,
            "accept_votes": accept_votes,
            "reject_votes": reject_votes,
            "total_leaders": total_leaders
        }, status=status.HTTP_200_OK)


class GovernanceNodeViewSet(viewsets.ModelViewSet):
    """
    CRUD API for Organisational Structure & Governance Nodes.
    """
    queryset = GovernanceNode.objects.all()
    serializer_class = GovernanceNodeSerializer
    permission_classes = [IsAdminOrReadOnly]
    lookup_field = 'id'


class RolePrivilegeViewSet(viewsets.ModelViewSet):
    """
    CRUD API for Role Privileges & Permissions.
    """
    queryset = RolePrivilege.objects.all()
    serializer_class = RolePrivilegeSerializer
    permission_classes = [IsAdminOrReadOnly]


class GovernanceWorkflowViewSet(viewsets.ModelViewSet):
    """
    CRUD API for Statutory Governance Workflows.
    """
    queryset = GovernanceWorkflow.objects.all()
    serializer_class = GovernanceWorkflowSerializer
    permission_classes = [IsAdminOrReadOnly]

