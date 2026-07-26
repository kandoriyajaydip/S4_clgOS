import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'clgos.settings')
django.setup()

from django.contrib.auth.models import User
from core.models import Notification

print("Purging existing notifications for clean environment...")
Notification.objects.all().delete()

print("Dispatching critical < 75% attendance alerts to all active students...")
for u in User.objects.exclude(username='Jaydip'):
    Notification.objects.create(
        user=u,
        title='Action Required: Low Attendance Alert',
        message='Your overall academic attendance has dropped critically below the mandatory 75% threshold. Please meet your mentor immediately.',
        notification_type='alert'
    )

print("Dispatching global broadcast event notifications...")
Notification.objects.create(
    user=None, # Global
    title='Academic Calendar Overhauled',
    message='The Odd Semester 2026 Academic Calendar has been uploaded. Check the portal for revised examination dates.',
    notification_type='event'
)

Notification.objects.create(
    user=None, # Global
    title='Proxy Lecture Allocated',
    message='A proxy lecture has been arranged for CE Div A4 this Wednesday at 10:30 AM.',
    notification_type='event'
)
print("Notifications successfully dispatched!")
