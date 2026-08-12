from django.db import models
from django.contrib.auth.models import User

class InstitutionProfile(models.Model):
    name = models.CharField(max_length=255, default="L.J. Institute of Engineering & Technology")
    short_name = models.CharField(max_length=50, default="LJIET")
    tagline = models.CharField(max_length=255, blank=True, null=True, default="Empowering Minds, Innovating Future")
    
    # Campus Location & Map Direct Access
    address = models.TextField(default="Near Sarkhej Sanand Cross Road, S.G. Highway, Ahmedabad, Gujarat 382210")
    google_maps_url = models.URLField(
        default="https://maps.google.com/?q=LJ+Institute+of+Engineering+and+Technology+Ahmedabad",
        help_text="Clicking the campus address opens this direct navigation map URL."
    )
    contact_email = models.EmailField(default="info@ljiet.edu.in")
    contact_phone = models.CharField(max_length=50, default="+91 79 2685 0000")
    website_url = models.URLField(default="https://www.ljiet.edu.in")
    
    # Core Institutional Narrative
    vision = models.TextField(blank=True, null=True)
    mission = models.TextField(blank=True, null=True)
    history = models.TextField(blank=True, null=True)
    academic_philosophy = models.TextField(blank=True, null=True)
    
    # Policies & Governance
    rules_and_regulations = models.TextField(blank=True, null=True)
    campus_code_of_conduct = models.TextField(blank=True, null=True)
    attendance_policies = models.TextField(blank=True, null=True)
    examination_guidelines = models.TextField(blank=True, null=True)
    disciplinary_procedures = models.TextField(blank=True, null=True)
    general_expectations = models.TextField(blank=True, null=True)
    
    # Organisational Structure
    organisational_structure = models.TextField(
        blank=True, null=True,
        help_text="Institutional hierarchy from Principal and Administration to Department Heads."
    )
    
    # Interactive Map Embed & Media
    interactive_map_embed = models.TextField(
        blank=True, null=True, 
        help_text="Embed iframe snippet from Google Maps or interactive campus layout"
    )
    campus_map_image = models.ImageField(upload_to='campus/maps/', blank=True, null=True)
    
    def save(self, *args, **kwargs):
        # Singleton pattern ensures only 1 institutional profile exists
        if not self.pk and InstitutionProfile.objects.exists():
            return
        return super(InstitutionProfile, self).save(*args, **kwargs)

    def __str__(self):
        return self.name


class CampusLocation(models.Model):
    """
    Points of Interest (POIs) across the campus for interactive exploration and emergency navigation.
    """
    CATEGORY_CHOICES = (
        ('DEPT', 'Academic Department'),
        ('CLASSROOM', 'Classroom / Lecture Hall'),
        ('LAB', 'Laboratory'),
        ('LIBRARY', 'Library & Reading Room'),
        ('ADMIN', 'Administrative Office'),
        ('HOSTEL', 'Hostel / Residential'),
        ('CAFETERIA', 'Cafeteria / Canteen'),
        ('SPORTS', 'Sports Complex / Ground'),
        ('PARKING', 'Parking Area'),
        ('EMERGENCY_EXIT', 'Emergency Exit / Assembly Area'),
        ('AMENITY', 'General Amenity / ATM / Medical'),
    )
    name = models.CharField(max_length=255)
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES, default='DEPT')
    building = models.CharField(max_length=100, blank=True, null=True)
    floor = models.CharField(max_length=50, blank=True, null=True)
    description = models.TextField(blank=True, null=True)
    latitude = models.FloatField(blank=True, null=True)
    longitude = models.FloatField(blank=True, null=True)
    map_marker_icon = models.CharField(max_length=50, default="bi-geo-alt", help_text="Bootstrap icon class")
    
    class Meta:
        ordering = ['category', 'name']

    def __str__(self):
        return f"{self.name} ({self.get_category_display()} - {self.building or 'Campus'})"


class Department(models.Model):
    name = models.CharField(max_length=255, unique=True)
    code = models.CharField(max_length=50, blank=True, null=True, help_text="e.g. CE, CSE, IT, AIDS, EC")
    introduction = models.TextField(blank=True, null=True)
    objectives = models.TextField(blank=True, null=True)
    programs = models.TextField(blank=True, null=True, help_text="Undergraduate, Postgraduate, and Doctorate degrees")
    labs_info = models.TextField(blank=True, null=True)
    research_areas = models.TextField(blank=True, null=True)
    
    # Head of Department & Contacts
    hod_name = models.CharField(max_length=255, blank=True, null=True)
    hod_designation = models.CharField(max_length=100, default="Head of Department")
    hod_email = models.EmailField(blank=True, null=True)
    hod_message = models.TextField(blank=True, null=True)
    
    achievements = models.TextField(blank=True, null=True)
    contact_email = models.EmailField(blank=True, null=True)
    contact_phone = models.CharField(max_length=50, blank=True, null=True)
    office_location = models.CharField(max_length=255, blank=True, null=True)
    resources = models.FileField(upload_to='campus/departments/', blank=True, null=True)

    class Meta:
        ordering = ['name']

    def __str__(self):
        return f"{self.name} ({self.code})" if self.code else self.name


class FacultyProfile(models.Model):
    user = models.OneToOneField(User, on_delete=models.SET_NULL, null=True, blank=True, related_name='faculty_profile')
    name = models.CharField(max_length=255)
    designation = models.CharField(max_length=100) # e.g. Professor & HOD, Associate Professor, Assistant Professor
    department = models.ForeignKey(Department, on_delete=models.CASCADE, related_name='faculty')
    qualifications = models.TextField(blank=True, null=True) # e.g. Ph.D. in AI, M.Tech (CSE)
    teaching_subjects = models.TextField(blank=True, null=True, help_text="Subjects/courses taught by faculty")
    years_of_experience = models.PositiveIntegerField(default=0)
    research_interests = models.TextField(blank=True, null=True)
    office_location = models.CharField(max_length=255, blank=True, null=True)
    office_hours = models.CharField(max_length=255, blank=True, null=True)
    email = models.EmailField(blank=True, null=True)
    contact_phone = models.CharField(max_length=50, blank=True, null=True)
    profile_photo = models.ImageField(upload_to='campus/faculty/', blank=True, null=True)
    
    class Meta:
        ordering = ['name']

    def __str__(self):
        return f"{self.name} - {self.designation} ({self.department.code or self.department.name})"


class CampusFacility(models.Model):
    FACILITY_TYPES = (
        ('LIBRARY', 'Library & Information Resource Center'),
        ('COMPUTER_LAB', 'Advanced Computing & High-Performance Labs'),
        ('SPECIALISED_LAB', 'Specialised Research & Innovation Labs'),
        ('SPORTS', 'Sports Complex & Athletic Grounds'),
        ('HOSTEL', 'Student Hostels & Residential Amenities'),
        ('CAFETERIA', 'Cafeterias, Canteen & Food Courts'),
        ('TRANSPORT', 'Transportation & Fleet Services'),
        ('PARKING', 'Campus Parking Facilities'),
        ('MEDICAL', 'Medical Center & Health Support'),
        ('WIFI', 'Campus-Wide High-Speed Wi-Fi'),
        ('AUDITORIUM', 'Auditorium & Amphitheatre'),
        ('SEMINAR_HALL', 'Seminar & Conference Halls'),
        ('OTHER', 'Other Institutional Infrastructure'),
    )
    name = models.CharField(max_length=255)
    facility_type = models.CharField(max_length=50, choices=FACILITY_TYPES)
    description = models.TextField(blank=True, null=True)
    operating_hours = models.CharField(max_length=255, blank=True, null=True)
    usage_policies = models.TextField(blank=True, null=True)
    available_services = models.TextField(blank=True, null=True)
    contact_details = models.CharField(max_length=255, blank=True, null=True)
    location_building = models.CharField(max_length=255, blank=True, null=True)
    image = models.ImageField(upload_to='campus/facilities/', blank=True, null=True)
    
    class Meta:
        ordering = ['facility_type', 'name']

    def __str__(self):
        return f"{self.name} ({self.get_facility_type_display()})"


class Club(models.Model):
    CATEGORY_CHOICES = (
        ('TECHNICAL', 'Technical & Coding'),
        ('CULTURAL', 'Cultural & Arts'),
        ('SPORTS', 'Sports & Fitness'),
        ('SOCIAL', 'Social & Community Service'),
        ('LITERARY', 'Literary & Debating'),
        ('INNOVATION', 'Innovation & Entrepreneurship'),
    )
    name = models.CharField(max_length=255, unique=True)
    category = models.CharField(max_length=50, choices=CATEGORY_CHOICES, default='TECHNICAL')
    description = models.TextField(blank=True, null=True)
    objectives = models.TextField(blank=True, null=True)
    logo = models.ImageField(upload_to='campus/clubs/', blank=True, null=True)
    faculty_mentor = models.ForeignKey(FacultyProfile, on_delete=models.SET_NULL, null=True, blank=True, related_name='mentored_clubs')
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['name']

    def __str__(self):
        return self.name


class ClubPosition(models.Model):
    ROLE_CHOICES = (
        ('PRESIDENT', 'President'),
        ('VP', 'Vice President'),
        ('SECRETARY', 'Secretary'),
        ('TREASURER', 'Treasurer'),
        ('EVENT_COORD', 'Event Coordinator'),
        ('TECH_LEAD', 'Technical Lead'),
        ('MEDIA_HEAD', 'Media Head'),
        ('MEMBER', 'Member'),
    )
    ROLE_HIERARCHY_RANK = {
        'PRESIDENT': 1,
        'VP': 2,
        'SECRETARY': 3,
        'TREASURER': 4,
        'EVENT_COORD': 5,
        'TECH_LEAD': 6,
        'MEDIA_HEAD': 7,
        'MEMBER': 99,
    }
    
    club = models.ForeignKey(Club, on_delete=models.CASCADE, related_name='memberships')
    student = models.ForeignKey(User, on_delete=models.CASCADE, related_name='club_memberships')
    role = models.CharField(max_length=50, choices=ROLE_CHOICES, default='MEMBER')
    is_authorised_leader = models.BooleanField(
        default=False, 
        help_text="Designated position holders can publish notices, upload documents, manage events, and vote on membership."
    )
    date_joined = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ('club', 'student')
        ordering = ['club', 'role']
        
    def get_rank(self):
        return self.ROLE_HIERARCHY_RANK.get(self.role, 99)

    def __str__(self):
        return f"{self.student.get_full_name() or self.student.username} - {self.get_role_display()} at {self.club.name}"


class ClubAnnouncement(models.Model):
    club = models.ForeignKey(Club, on_delete=models.CASCADE, related_name='announcements')
    title = models.CharField(max_length=255)
    content = models.TextField()
    attachment = models.FileField(upload_to='campus/clubs/announcements/', blank=True, null=True)
    is_pinned = models.BooleanField(default=False)
    posted_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-is_pinned', '-created_at']

    def __str__(self):
        return f"[{self.club.name}] {self.title}"


class ClubEvent(models.Model):
    club = models.ForeignKey(Club, on_delete=models.CASCADE, related_name='events')
    title = models.CharField(max_length=255)
    description = models.TextField()
    start_date = models.DateTimeField()
    end_date = models.DateTimeField(blank=True, null=True)
    venue = models.CharField(max_length=255)
    registration_link = models.URLField(blank=True, null=True)
    banner = models.ImageField(upload_to='campus/clubs/events/', blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-start_date']

    def __str__(self):
        return f"[{self.club.name}] {self.title} ({self.start_date.strftime('%Y-%m-%d')})"


class ClubDocument(models.Model):
    DOCUMENT_CATEGORIES = (
        ('CONSTITUTION', 'Club Constitution & Bylaws'),
        ('MEETING_MINUTES', 'Meeting Minutes & Records'),
        ('RESOURCES', 'Guides & Study Resources'),
        ('BUDGET', 'Budget & Expense Reports'),
        ('ANNUAL_REPORT', 'Annual Activity Report'),
        ('OTHER', 'General Document'),
    )
    club = models.ForeignKey(Club, on_delete=models.CASCADE, related_name='documents')
    title = models.CharField(max_length=255)
    category = models.CharField(max_length=50, choices=DOCUMENT_CATEGORIES, default='RESOURCES')
    file = models.FileField(upload_to='campus/clubs/documents/')
    uploaded_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-uploaded_at']

    def __str__(self):
        return f"{self.title} ({self.get_category_display()}) - {self.club.name}"


class ClubMeeting(models.Model):
    club = models.ForeignKey(Club, on_delete=models.CASCADE, related_name='meetings')
    topic = models.CharField(max_length=255)
    agenda = models.TextField(blank=True, null=True)
    meeting_time = models.DateTimeField()
    venue_or_link = models.CharField(max_length=255)
    created_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ['-meeting_time']

    def __str__(self):
        return f"{self.topic} - {self.club.name} ({self.meeting_time.strftime('%Y-%m-%d %H:%M')})"


class ClubAchievement(models.Model):
    club = models.ForeignKey(Club, on_delete=models.CASCADE, related_name='achievements')
    title = models.CharField(max_length=255)
    description = models.TextField()
    date = models.DateField(blank=True, null=True)
    award_image = models.ImageField(upload_to='campus/clubs/achievements/', blank=True, null=True)

    class Meta:
        ordering = ['-date']

    def __str__(self):
        return f"{self.title} ({self.club.name})"


class ClubJoinRequest(models.Model):
    STATUS_CHOICES = (
        ('PENDING', 'Pending Review'),
        ('APPROVED', 'Approved'),
        ('REJECTED', 'Rejected'),
    )
    student = models.ForeignKey(User, on_delete=models.CASCADE, related_name='club_requests')
    club = models.ForeignKey(Club, on_delete=models.CASCADE, related_name='join_requests')
    status = models.CharField(max_length=50, choices=STATUS_CHOICES, default='PENDING')
    message = models.TextField(blank=True, null=True, help_text="Statement of Purpose / Why you want to join")
    applied_on = models.DateTimeField(auto_now_add=True)
    resolved_on = models.DateTimeField(null=True, blank=True)
    
    class Meta:
        unique_together = ('student', 'club')
        ordering = ['-applied_on']
        
    def __str__(self):
        return f"{self.student.username} -> {self.club.name} ({self.status})"


class JoinVote(models.Model):
    request = models.ForeignKey(ClubJoinRequest, on_delete=models.CASCADE, related_name='votes')
    leader = models.ForeignKey(ClubPosition, on_delete=models.CASCADE, related_name='cast_votes')
    vote = models.BooleanField(help_text="True for Accept, False for Reject")
    remarks = models.CharField(max_length=255, blank=True, null=True)
    voted_on = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        unique_together = ('request', 'leader')
        ordering = ['-voted_on']
        
    def __str__(self):
        vote_str = "ACCEPT" if self.vote else "REJECT"
        return f"{self.leader.student.username} ({self.leader.get_role_display()}) voted {vote_str} for {self.request.student.username}"


class GovernanceNode(models.Model):
    """
    Dynamic node representing an entity in the institutional governance tree.
    """
    node_id = models.CharField(max_length=100, unique=True, help_text="Unique slug/key, e.g. tier-1-trust")
    tier = models.PositiveIntegerField(default=1, help_text="1: Apex, 2: Directorate, 3: Depts, 4: Cells, 5: Student Body")
    tier_name = models.CharField(max_length=100, default="Apex Governance")
    tier_color = models.CharField(max_length=50, default="#4f46e5")
    title = models.CharField(max_length=255)
    leader = models.CharField(max_length=255, blank=True, null=True)
    division = models.CharField(max_length=100, blank=True, null=True)
    icon = models.CharField(max_length=50, default="bi-building")
    badge = models.CharField(max_length=100, blank=True, null=True)
    badge_color = models.CharField(max_length=50, default="bg-primary")
    location = models.CharField(max_length=255, blank=True, null=True)
    email = models.EmailField(blank=True, null=True)
    phone = models.CharField(max_length=50, blank=True, null=True)
    description = models.TextField(blank=True, null=True)
    privileges = models.TextField(blank=True, null=True)
    responsibilities = models.JSONField(default=list, blank=True, help_text="List of statutory responsibilities")
    children_ids = models.JSONField(default=list, blank=True, help_text="List of child node_ids")
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['tier', 'order', 'title']

    def __str__(self):
        return f"[Tier {self.tier}] {self.title}"


class RolePrivilege(models.Model):
    """
    Matrix definition of privileges assigned to each role across the platform.
    """
    role = models.CharField(max_length=100, unique=True)
    category = models.CharField(max_length=100)
    icon = models.CharField(max_length=50, default="bi-person-badge")
    color = models.CharField(max_length=50, default="#3b82f6")
    badge = models.CharField(max_length=100)
    badge_class = models.CharField(max_length=100, default="bg-primary text-white")
    target_users = models.CharField(max_length=255)
    can_add = models.JSONField(default=list, blank=True)
    can_change = models.JSONField(default=list, blank=True)
    can_remove = models.JSONField(default=list, blank=True)
    special_privilege = models.TextField(blank=True, null=True)
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['order', 'role']

    def __str__(self):
        return f"{self.role} ({self.category})"


class GovernanceWorkflow(models.Model):
    """
    Statutory procedural workflow step-by-step definition.
    """
    title = models.CharField(max_length=255)
    icon = models.CharField(max_length=50, default="bi-arrow-repeat")
    badge = models.CharField(max_length=100, default="Statutory Lifecycle")
    badge_color = models.CharField(max_length=50, default="bg-primary")
    description = models.TextField(blank=True, null=True)
    steps = models.JSONField(default=list, blank=True, help_text="List of step dicts: [{step, title, desc, role, color}]")
    order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['order', 'title']

    def __str__(self):
        return self.title

