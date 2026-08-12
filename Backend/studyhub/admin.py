from django.contrib import admin
from .models import (
    StudyMaterial, MaterialInteraction, MaterialBookmark,
    DocumentIndex, DocumentChunk, DocumentEmbedding,
    AIChatConversation, AIChatHistory, AIPromptContext
)

@admin.register(StudyMaterial)
class StudyMaterialAdmin(admin.ModelAdmin):
    list_display = ('title', 'resource_type', 'subject', 'faculty', 'uploaded_at', 'downloads', 'views', 'is_active')
    list_filter = ('resource_type', 'is_active', 'sy', 'semester', 'branch')
    search_fields = ('title', 'subject', 'faculty', 'description')
    ordering = ('-uploaded_at',)

@admin.register(MaterialInteraction)
class MaterialInteractionAdmin(admin.ModelAdmin):
    list_display = ('user', 'material', 'last_opened_page', 'reading_progress', 'last_accessed', 'total_views', 'has_downloaded')
    list_filter = ('has_downloaded',)
    search_fields = ('user__username', 'material__title')

@admin.register(MaterialBookmark)
class MaterialBookmarkAdmin(admin.ModelAdmin):
    list_display = ('user', 'material', 'created_at')
    search_fields = ('user__username', 'material__title')

admin.site.register(DocumentIndex)
admin.site.register(DocumentChunk)
admin.site.register(DocumentEmbedding)
admin.site.register(AIChatConversation)
admin.site.register(AIChatHistory)
admin.site.register(AIPromptContext)
