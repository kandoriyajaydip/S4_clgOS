from django.db import models
from core.models import MasterStudent

class ProjectConfiguration(models.Model):
    SCOPE_CHOICES = (
        ('DIVISION', 'Only in Division Inter-Groups allowed'),
        ('SEMESTER', 'Inter-Division across same SY allowed'),
        ('GLOBAL', 'Anyone with Anyone allowed')
    )
    
    applicable_to = models.CharField(max_length=255, default='ALL')
    members_per_group = models.IntegerField(default=3)
    allow_remainder_group = models.BooleanField(default=True, help_text="Allows exactly 1 group to have fewer members if total division strength leaves a remainder.")
    enforce_region_diversity = models.BooleanField(default=False)
    enforce_gender_diversity = models.BooleanField(default=False)
    deadline = models.DateTimeField(null=True, blank=True)
    description = models.TextField(blank=True, null=True)
    group_formation_scope = models.CharField(max_length=20, choices=SCOPE_CHOICES, default='DIVISION')
    
    # Store JSON array string of categories, e.g. "FSD, Python, Both"
    project_types_csv = models.TextField(default="FSD, Python, Deep Learning", help_text="Comma separated types")
    
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"Project Config ({self.applicable_to})"

class ProjectGroup(models.Model):
    STATUS_CHOICES = (
        ('DRAFT', 'Draft - Requires Members'),
        ('SUBMITTED', 'Submitted - Finalized'),
        ('REJECTED', 'Rejected by Admin')
    )
    title = models.CharField(max_length=255)
    project_type = models.CharField(max_length=100)
    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='DRAFT')
    
    is_looking_for_members = models.BooleanField(default=False, help_text="Raise Hand flag")
    diversity_achieved = models.BooleanField(default=False)
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return self.title

class GroupMember(models.Model):
    group = models.ForeignKey(ProjectGroup, on_delete=models.CASCADE, related_name='members')
    student = models.ForeignKey(MasterStudent, on_delete=models.CASCADE)
    is_leader = models.BooleanField(default=False)

    class Meta:
        unique_together = ('group', 'student')
        
    def __str__(self):
        return f"{self.student.enrollment_number} in {self.group.title}"

class JoinRequest(models.Model):
    group = models.ForeignKey(ProjectGroup, on_delete=models.CASCADE, related_name='join_requests')
    student = models.ForeignKey(MasterStudent, on_delete=models.CASCADE)
    message = models.TextField(blank=True, null=True)
    status = models.CharField(max_length=20, choices=[('PENDING','Pending'), ('ACCEPTED','Accepted'), ('REJECTED','Rejected')], default='PENDING')
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"Request by {self.student.enrollment_number} to {self.group.title}"
