from rest_framework import permissions
from .models import ClubPosition

class IsAdminOrReadOnly(permissions.BasePermission):
    """
    Allows read-only access to regular authenticated users, 
    write permissions exclusively to Staff or Superusers.
    """
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return bool(request.user and (request.user.is_staff or request.user.is_superuser))


class IsClubLeaderOrReadOnly(permissions.BasePermission):
    """
    Custom permission to only allow designated leaders of a club 
    or administrators to create/modify club-specific content.
    """
    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return True
        return bool(request.user and request.user.is_authenticated)

    def has_object_permission(self, request, view, obj):
        if request.method in permissions.SAFE_METHODS:
            return True
            
        if request.user.is_staff or request.user.is_superuser:
            return True
            
        # Determine the target club instance from the object
        club = getattr(obj, 'club', None)
        if club is None and hasattr(obj, 'category'): # obj is Club itself
            club = obj
            
        if not club:
            return False
            
        return ClubPosition.objects.filter(
            club=club,
            student=request.user,
            is_authorised_leader=True
        ).exists()
