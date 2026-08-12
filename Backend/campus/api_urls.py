from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .api_views import (
    InstitutionProfileViewSet, CampusLocationViewSet, DepartmentViewSet, 
    FacultyProfileViewSet, CampusFacilityViewSet, ClubViewSet, 
    ClubAnnouncementViewSet, ClubEventViewSet, ClubDocumentViewSet, 
    ClubMeetingViewSet, ClubAchievementViewSet, ClubJoinRequestViewSet,
    GovernanceNodeViewSet, RolePrivilegeViewSet, GovernanceWorkflowViewSet
)

router = DefaultRouter()
router.register(r'institution', InstitutionProfileViewSet)
router.register(r'locations', CampusLocationViewSet)
router.register(r'departments', DepartmentViewSet)
router.register(r'faculty', FacultyProfileViewSet)
router.register(r'facilities', CampusFacilityViewSet)
router.register(r'clubs', ClubViewSet)
router.register(r'club-announcements', ClubAnnouncementViewSet)
router.register(r'club-events', ClubEventViewSet)
router.register(r'club-documents', ClubDocumentViewSet)
router.register(r'club-meetings', ClubMeetingViewSet)
router.register(r'club-achievements', ClubAchievementViewSet)
router.register(r'club-requests', ClubJoinRequestViewSet)
router.register(r'governance/nodes', GovernanceNodeViewSet, basename='governance-nodes')
router.register(r'governance/privileges', RolePrivilegeViewSet, basename='governance-privileges')
router.register(r'governance/roles', RolePrivilegeViewSet, basename='governance-roles')
router.register(r'governance/workflows', GovernanceWorkflowViewSet, basename='governance-workflows')

urlpatterns = [
    path('', include(router.urls)),
]
