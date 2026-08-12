from django.db import models
from django.contrib.auth.models import User
from core.models import MasterStudent

class StudyMaterial(models.Model):
    RESOURCE_TYPES = (
        ('notes', 'Notes'),
        ('question_bank', 'Question Bank'),
        ('books', 'Books & Resources'),
        ('syllabus', 'Syllabus')
    )

    # Academic Targeting
    sy = models.CharField(max_length=20, blank=True, null=True, db_index=True)
    semester = models.CharField(max_length=20, blank=True, null=True, db_index=True)
    branch = models.CharField(max_length=50, blank=True, null=True, db_index=True)
    
    # Core Data
    subject = models.CharField(max_length=150, db_index=True)
    faculty = models.CharField(max_length=150, blank=True, null=True)
    resource_type = models.CharField(max_length=50, choices=RESOURCE_TYPES, db_index=True)
    
    # Metadata
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)
    chapter = models.CharField(max_length=150, blank=True, null=True)
    unit = models.CharField(max_length=50, blank=True, null=True)
    test = models.CharField(max_length=50, blank=True, null=True)
    tags = models.CharField(max_length=255, blank=True, null=True, help_text="Comma separated tags for global searching")
    
    # Files
    file = models.FileField(upload_to='studyhub/files/')
    thumbnail = models.ImageField(upload_to='studyhub/thumbnails/', blank=True, null=True)
    
    # Analytics & State
    uploaded_by = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, related_name='uploaded_materials')
    uploaded_at = models.DateTimeField(auto_now_add=True)
    last_updated = models.DateTimeField(auto_now=True)
    
    downloads = models.PositiveIntegerField(default=0)
    views = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ['-uploaded_at']

    def __str__(self):
        return f"{self.title} ({self.subject})"


class MaterialInteraction(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='material_interactions')
    material = models.ForeignKey(StudyMaterial, on_delete=models.CASCADE, related_name='interactions')
    last_opened_page = models.PositiveIntegerField(default=1)
    reading_progress = models.FloatField(default=0.0) # percentage 0 to 100
    last_accessed = models.DateTimeField(auto_now=True)
    total_views = models.PositiveIntegerField(default=1)
    has_downloaded = models.BooleanField(default=False)

    class Meta:
        unique_together = ('user', 'material')

    def __str__(self):
        return f"{self.user.username} -> {self.material.title}"


class MaterialBookmark(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='study_bookmarks')
    material = models.ForeignKey(StudyMaterial, on_delete=models.CASCADE, related_name='bookmarks')
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = ('user', 'material')
        ordering = ['-created_at']


# =========================================================================
# AI READY ARCHITECTURE (RAG & NLP stubs)
# =========================================================================

class DocumentIndex(models.Model):
    material = models.OneToOneField(StudyMaterial, on_delete=models.CASCADE, related_name='ai_index')
    is_indexed = models.BooleanField(default=False)
    indexed_at = models.DateTimeField(null=True, blank=True)
    total_chunks = models.PositiveIntegerField(default=0)
    metadata_json = models.TextField(blank=True, null=True) # stores automated structured metadata

    def __str__(self):
        return f"Index for {self.material.title}"

class DocumentChunk(models.Model):
    document_index = models.ForeignKey(DocumentIndex, on_delete=models.CASCADE, related_name='chunks')
    page_number = models.PositiveIntegerField(default=1)
    chunk_index = models.PositiveIntegerField()
    content_text = models.TextField()
    token_count = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ['chunk_index']

class DocumentEmbedding(models.Model):
    chunk = models.OneToOneField(DocumentChunk, on_delete=models.CASCADE, related_name='embedding')
    # Later to be migrated to pgvector or stored as json array
    embedding_vector_json = models.TextField(help_text="Serialized float array representing vector")
    model_version = models.CharField(max_length=100, default='text-embedding-ada-002')


class AIChatConversation(models.Model):
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='ai_conversations')
    title = models.CharField(max_length=255, default='New Conversation')
    started_at = models.DateTimeField(auto_now_add=True)
    last_active = models.DateTimeField(auto_now=True)
    
    # Optional context pinning to a specific material or chapter
    context_material = models.ForeignKey(StudyMaterial, on_delete=models.SET_NULL, null=True, blank=True)
    
    def __str__(self):
        return self.title

class AIChatHistory(models.Model):
    ROLES = (('user', 'User'), ('ai', 'AI'), ('system', 'System'))
    conversation = models.ForeignKey(AIChatConversation, on_delete=models.CASCADE, related_name='messages')
    role = models.CharField(max_length=10, choices=ROLES)
    content = models.TextField()
    timestamp = models.DateTimeField(auto_now_add=True)
    # Storing which chunks were uniquely cited by RAG engine
    cited_chunks = models.ManyToManyField(DocumentChunk, blank=True)

    class Meta:
        ordering = ['timestamp']

class AIPromptContext(models.Model):
    key = models.CharField(max_length=100, unique=True)
    system_prompt_template = models.TextField()
    description = models.CharField(max_length=255, blank=True, null=True)
    def __str__(self):
        return self.key

class ResourceRecommendation(models.Model):
    """
    Autonomously AI-generated external web resources mapped dynamically utilizing 
    advanced GenAI scraping against uploaded PDFs natively bridging web endpoints.
    """
    TYPE_CHOICES = [
        ('video', 'YouTube Video'),
        ('book', 'External Book / Article')
    ]
    material = models.ForeignKey(StudyMaterial, on_delete=models.CASCADE, related_name='recommendations')
    title = models.CharField(max_length=500)
    url = models.URLField(max_length=1500)
    resource_type = models.CharField(max_length=50, choices=TYPE_CHOICES, default='video')
    description = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    
    def __str__(self):
        return f"({self.resource_type.upper()}) {self.title}"
