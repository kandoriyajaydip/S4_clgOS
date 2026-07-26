from core.models import Notification

def notifications_processor(request):
    if not request.user.is_authenticated:
        return {}
    
    # Pre-fetch recent notifications globally for the notification drawer.
    # We slice to top 15 to keep memory footprint light per-request.
    notifications = Notification.objects.filter(user=request.user).order_by('-created_at')[:15]
    
    # Check for unread alerts to dynamically bind the red dot bell icon.
    unread_count = Notification.objects.filter(user=request.user, is_read=False).count()
    
    return {
        'recent_notifications': notifications,
        'unread_notifications_count': unread_count,
        'has_unread_notifications': unread_count > 0
    }
