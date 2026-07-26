from django.core.exceptions import PermissionDenied
from functools import wraps

def group_required(*group_names):
    """Requires user membership in at least one of the groups passed conditionally."""
    def decorator(view_func):
        @wraps(view_func)
        def _wrapped_view(request, *args, **kwargs):
            if request.user.is_authenticated and (request.user.is_staff or request.user.is_superuser or request.user.groups.filter(name__in=group_names).exists()):
                return view_func(request, *args, **kwargs)
            raise PermissionDenied
        return _wrapped_view
    return decorator
