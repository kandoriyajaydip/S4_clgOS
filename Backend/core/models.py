from django.db import models
from django.contrib.auth.models import User

class MasterStudent(models.Model):
    user = models.OneToOneField(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='student_profile')
    enrollment_number = models.CharField(max_length=50, unique=True, db_index=True)
    student_name = models.CharField(max_length=255)
    branch = models.CharField(max_length=100, blank=True, null=True)
    sy = models.CharField(max_length=10, blank=True, null=True, db_index=True)
    division = models.CharField(max_length=20, blank=True, null=True)
    roll_number = models.CharField(max_length=50, blank=True, null=True)
    profile_picture = models.ImageField(upload_to='profile_pictures/', blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.enrollment_number} - {self.student_name}"

class ImportHistory(models.Model):
    filename = models.CharField(max_length=255)
    total_found = models.IntegerField(default=0)
    inserted = models.IntegerField(default=0)
    skipped = models.IntegerField(default=0)
    failed = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Import {self.filename} at {self.created_at}"
class Notification(models.Model):
    NOTIFICATION_TYPES = (
        ('alert', 'Alert'),      # Specifically for errors/warnings e.g < 75% Attendance
        ('event', 'Event'),      # Specifically for system changes e.g Proxy classes
        ('info', 'Information')  # Standard general notifications
    )
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notifications', null=True, blank=True)
    title = models.CharField(max_length=255)
    message = models.TextField()
    notification_type = models.CharField(max_length=20, choices=NOTIFICATION_TYPES, default='info')
    
    audience_type = models.CharField(max_length=20, default='all')
    target_sy = models.CharField(max_length=10, blank=True, null=True)
    target_division = models.CharField(max_length=20, blank=True, null=True)
    
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"{self.notification_type.upper()}: {self.title}"

class AnonymousComplaint(models.Model):
    # Application-Level Anonymity: Hidden trace mapping allowing reverse-notifications organically
    author = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True, related_name="grievances")
    topic = models.CharField(max_length=255)
    description = models.TextField()
    is_resolved = models.BooleanField(default=False)
    timestamp = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Anonymous Complaint: {self.topic[:30]}"
