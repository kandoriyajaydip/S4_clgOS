import json
from django.core.exceptions import ImproperlyConfigured

# ==========================================
# RAG AI SERVICE STUBS (Phase 2 LLM Core)
# ==========================================
# WARNING: Do NOT simulate dummy responses here. 
# Architected specifically to fail cleanly until explicit REST APIs are deployed.

class DocumentRetriever:
    """Manages semantic vector chunk retrieval from pgvector/FAISS bindings."""
    
    @staticmethod
    def get_relevant_chunks(document_id, query_embedding, limit=5):
        raise ImproperlyConfigured("Vector search engine offline. Embeddings must be generated prior to retrieval.")
        
    @staticmethod
    def index_pdf_to_chunks(file_path):
        raise NotImplementedError("Chunking pipeline pending configuration.")


class PromptBuilder:
    """Safely builds LLM Context arrays merging user questions with retrieved grounding truths."""
    
    @staticmethod
    def build_rag_prompt(chunks, user_query):
        return "STUB_PROMPT_ENGINE_UNAVAILABLE"


class ConversationManager:
    """Interfaces with AIChatConversation schemas persisting temporal chat state."""
    
    @staticmethod
    def record_interaction(user, conversation_id, role, content, citations=None):
        pass # To be wired into Django ORM


class FutureAIService:
    """Primary facade executing RAG pipelines against deployed LLM."""
    
    @staticmethod
    def generate_response(prompt_context, query):
        raise ImproperlyConfigured("LLM network integration pending Phase 2 deployment. Cannot generate synthetic responses.")
