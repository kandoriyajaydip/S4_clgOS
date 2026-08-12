from django.db import models
from django.contrib.auth.models import User

class AcademicCalendar(models.Model):
    semester = models.CharField(max_length=50, blank=True, null=True, help_text="e.g., Odd Semester, Even Semester, Semester 5")
    academic_year = models.CharField(max_length=50, help_text="e.g., 2026-2027")
    calendar_pdf = models.FileField(upload_to='calendars/')
    uploaded_at = models.DateTimeField(auto_now_add=True)
    uploaded_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    status = models.CharField(max_length=50, default='Active')

    def save(self, *args, **kwargs):
        # Singleton logic: Only ONE Academic Calendar can exist at a time.
        # If this is a new object, delete all existing calendars.
        if not self.pk:
            AcademicCalendar.objects.all().delete()
        super().save(*args, **kwargs)

    def __str__(self):
        if self.semester:
            return f"Academic Calendar - {self.academic_year} ({self.semester})"
        return f"Academic Calendar - {self.academic_year}"

class AcademicEvent(models.Model):
    calendar = models.ForeignKey(AcademicCalendar, related_name='events', on_delete=models.CASCADE)
    date = models.DateField()
    name = models.CharField(max_length=255)
    category = models.CharField(max_length=50) # Exam, Holiday, Regular Teaching, Reading Holiday, etc

    class Meta:
        ordering = ['date']

    def __str__(self):
        return f"{self.date}: {self.name}"

class Timetable(models.Model):
    DIVISION_CHOICES = [
        ('SY-1', 'SY-1 (Division A)'),
        ('SY-2', 'SY-2 (Division B)'),
        ('SY-3', 'SY-3 (Division C)'),
        ('SY-4', 'SY-4 (Division D)'),
    ]
    division = models.CharField(max_length=10, choices=DIVISION_CHOICES, unique=True)
    source_pdf = models.FileField(upload_to='timetables/')
    preview_image = models.ImageField(upload_to='timetables/previews/', blank=True, null=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)
    uploaded_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)

    def __str__(self):
        return f"Timetable - {self.get_division_display()}"


class TimetableOverlay(models.Model):
    timetable = models.ForeignKey(Timetable, related_name='overlays', on_delete=models.CASCADE)
    x_percent = models.FloatField()
    y_percent = models.FloatField()
    width_percent = models.FloatField()
    height_percent = models.FloatField()
    
    # Active Fields (What the student sees in the overlay box)
    new_subject = models.CharField(max_length=100)
    new_faculty = models.CharField(max_length=100, blank=True, null=True)
    new_room = models.CharField(max_length=50, blank=True, null=True)
    
    # Strict Temporal Mapping (Replaces arbitrary new_time strings)
    DAY_CHOICES = [
        (0, 'Monday'), (1, 'Tuesday'), (2, 'Wednesday'),
        (3, 'Thursday'), (4, 'Friday'), (5, 'Saturday'), (6, 'Sunday'),
    ]
    day_of_week = models.IntegerField(choices=DAY_CHOICES, default=0)
    proxy_date = models.DateField(null=True, blank=True, help_text="Limits the schedule override exclusively to this specific date.")
    start_time = models.TimeField(null=True, blank=True)
    end_time = models.TimeField(null=True, blank=True)
    
    # Change Tracking (For "Today's changes" visual differentials)
    original_subject = models.CharField(max_length=100, blank=True, null=True)
    original_faculty = models.CharField(max_length=100, blank=True, null=True)
    original_room = models.CharField(max_length=50, blank=True, null=True)
    original_day_of_week = models.IntegerField(choices=DAY_CHOICES, null=True, blank=True)
    original_start_time = models.TimeField(null=True, blank=True)
    original_end_time = models.TimeField(null=True, blank=True)
    
    # Audit log
    created_at = models.DateTimeField(auto_now_add=True)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)

    def __str__(self):
        return f"Overlay: {self.new_subject} on {self.timetable.division}"

class AttendanceRecord(models.Model):
    date = models.DateField()
    sy = models.CharField(max_length=10, db_index=True)
    division = models.CharField(max_length=10, db_index=True)
    lecture_number = models.IntegerField(null=True, blank=True)
    subject = models.CharField(max_length=100)
    faculty = models.CharField(max_length=100)
    student = models.ForeignKey('core.MasterStudent', on_delete=models.CASCADE, related_name='attendances')
    status = models.BooleanField(default=False)
    marked_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    timestamp = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('date', 'lecture_number', 'student')
        ordering = ['-date', '-timestamp']

    def __str__(self):
        return f"{self.student.enrollment_number} - {self.subject} ({self.date})"

class AttendanceSnapshot(models.Model):
    student = models.ForeignKey('core.MasterStudent', on_delete=models.CASCADE, related_name='attendance_snapshots')
    academic_year = models.CharField(max_length=50, help_text="e.g., 2026-2027")
    semester = models.CharField(max_length=50, help_text="e.g., Semester 5")
    week_number = models.IntegerField()
    
    overall_attended = models.IntegerField()
    overall_lectures = models.IntegerField()
    overall_percentage = models.FloatField()
    mentor = models.CharField(max_length=100, blank=True, null=True)
    
    uploaded_pdf = models.CharField(max_length=255, blank=True, null=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('student', 'academic_year', 'semester', 'week_number')
        ordering = ['-academic_year', '-semester', '-week_number']

    def __str__(self):
        return f"{self.student.enrollment_number} - W{self.week_number} ({self.semester})"

from django.db.models.signals import post_save
from django.dispatch import receiver
from core.models import Notification

@receiver(post_save, sender=AttendanceSnapshot)
def check_threshold_alert(sender, instance, created, **kwargs):
    if instance.student and instance.student.user:
        if instance.overall_percentage < 75.0:
            # Prevent duplicate spam by checking if an active warning already exists
            existing_alert = Notification.objects.filter(
                user=instance.student.user, 
                title='Action Required: Low Attendance Alert',
                is_read=False
            ).exists()
            
            if not existing_alert:
                Notification.objects.create(
                    user=instance.student.user,
                    title='Action Required: Low Attendance Alert',
                    message=f'Your overall academic attendance has dropped to {instance.overall_percentage}% (below the 75% mandatory threshold).',
                    notification_type='alert'
                )

class SubjectAttendance(models.Model):
    attendance_snapshot = models.ForeignKey(AttendanceSnapshot, on_delete=models.CASCADE, related_name='subjects')
    subject_name = models.CharField(max_length=100)
    attended = models.IntegerField()
    total_lectures = models.IntegerField()
    percentage = models.FloatField()

    class Meta:
        unique_together = ('attendance_snapshot', 'subject_name')

    def __str__(self):
        return f"{self.subject_name} for {self.attendance_snapshot.student.enrollment_number}"

class InternalMarkImport(models.Model):
    TEST_CHOICES = [
        ('T1', 'T1'),
        ('T2', 'T2'),
        ('T3', 'T3'),
        ('T4', 'T4'),
    ]
    test_type = models.CharField(max_length=10, choices=TEST_CHOICES)
    subject = models.CharField(max_length=100)
    uploaded_pdf = models.FileField(upload_to='internal_marks/')
    uploaded_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"{self.test_type} - {self.subject} ({self.uploaded_at.strftime('%Y-%m-%d')})"

class StudentInternalMark(models.Model):
    TEST_CHOICES = InternalMarkImport.TEST_CHOICES
    
    student = models.ForeignKey('core.MasterStudent', on_delete=models.CASCADE, related_name='internal_marks')
    test_type = models.CharField(max_length=10, choices=TEST_CHOICES)
    subject = models.CharField(max_length=100)
    
    marks_obtained = models.FloatField(null=True, blank=True)
    maximum_marks = models.FloatField(null=True, blank=True)
    percentage = models.FloatField(null=True, blank=True)
    
    status = models.CharField(max_length=50, default='Present')
    
    import_reference = models.ForeignKey(InternalMarkImport, on_delete=models.SET_NULL, null=True, blank=True, related_name='student_marks')
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ('student', 'test_type', 'subject')
        ordering = ['student', 'test_type', 'subject']
        
    def __str__(self):
        return f"{self.student.enrollment_number} - {self.subject} ({self.test_type})"
