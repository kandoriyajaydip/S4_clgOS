from django.shortcuts import render, redirect
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from .models import StudyMaterial, MaterialInteraction, MaterialBookmark
from core.models import MasterStudent

@login_required
def studyhub_router(request):
    if request.user.is_staff or request.user.is_superuser:
        return redirect('studyhub_admin_upload')
    return redirect('studyhub_student_notes')

@login_required
def studyhub_admin_upload(request):
    if not (request.user.is_staff or request.user.is_superuser):
        return redirect('root_dispatch')
        
    if request.method == 'POST':
        sy = request.POST.get('sy')
        semester = request.POST.get('semester')
        branch = request.POST.get('branch')
        subject = request.POST.get('subject')
        faculty = request.POST.get('faculty')
        resource_type = request.POST.get('resource_type')
        
        chapter = request.POST.get('chapter', '')
        unit = request.POST.get('unit', '')
        test = request.POST.get('test', '')
        title = request.POST.get('title', '')
        description = request.POST.get('description', '')
        file = request.FILES.get('file')
        
        # We require at minimum these keys safely
        if sy and semester and branch and subject and resource_type and title and file:
            material = StudyMaterial.objects.create(
                sy=sy, semester=semester, branch=branch, 
                subject=subject, faculty=faculty, resource_type=resource_type,
                title=title, description=description, chapter=chapter, 
                unit=unit, test=test, file=file, uploaded_by=request.user
            )
            
            # Synchronous Background Extraction logic
            from .rag import ingest_pdf_to_vectorstore, generate_web_recommendations
            chunks = ingest_pdf_to_vectorstore(material)
            
            # Fire Sync Web Curation natively to strictly preserve Django DB Connections
            generate_web_recommendations(material)
            
            if chunks > 0:
                messages.success(request, f"Successfully uploaded '{title}' and synced {chunks} vector chunks into the RAG Hub!")
            elif chunks == -1:
                messages.warning(request, f"Uploaded '{title}' securely, but skipped AI indexing (Waitinig on Google API Key generation in .env).")
            else:
                messages.warning(request, f"Uploaded '{title}', but the file appears flat/unparsable. OCR upgrade pending.")
            
            return redirect('studyhub_admin_upload')
        else:
            messages.error(request, "Please fill all required globally-indexed fields and attach a valid file payload.")
            
    recent_uploads = StudyMaterial.objects.all()[:15]
    return render(request, 'studyhub/admin_upload.html', {'recent_uploads': recent_uploads})

# ==========================================
# ADVANCED STUDENT HUB RENDERERS
# ==========================================

@login_required
def studyhub_student_notes(request):
    return render_student_hub(request, 'notes', 'Class Notes')

@login_required
def studyhub_student_qb(request):
    return render_student_hub(request, 'question_bank', 'Question Banks')

@login_required
def studyhub_student_books(request):
    return render_student_hub(request, 'books', 'Books & Resources')

@login_required
def studyhub_student_syllabus(request):
    return render_student_hub(request, 'syllabus', 'Academic Syllabus')

def render_student_hub(request, resource_type, title):
    if request.user.is_staff or request.user.is_superuser:
        base_qs = StudyMaterial.objects.filter(
            resource_type=resource_type,
            is_active=True
        )
    else:
        student = MasterStudent.objects.filter(user=request.user).first()
        if not student:
            messages.error(request, "Student enrollment binding requires configuration.")
            return redirect('root_dispatch')
            
        # Strictly bind material fetch to active academic scope globally ensuring data compartmentalization
        base_qs = StudyMaterial.objects.filter(
            sy=student.sy,
            branch=student.branch,
            resource_type=resource_type,
            is_active=True
        )
    
    # Global Search Interception
    query = request.GET.get('q', '')
    if query:
        from django.db.models import Q
        base_qs = base_qs.filter(
            Q(title__icontains=query) |
            Q(subject__icontains=query) |
            Q(faculty__icontains=query) |
            Q(chapter__icontains=query) |
            Q(tags__icontains=query)
        )
        
    base_qs = base_qs.order_by('-uploaded_at')
    
    newest = base_qs[:10]
    
    interactions = MaterialInteraction.objects.filter(user=request.user, material__resource_type=resource_type).order_by('-last_accessed')
    recently_viewed = [interaction.material for interaction in interactions[:10]]
    
    bookmarks = MaterialBookmark.objects.filter(user=request.user, material__resource_type=resource_type).order_by('-created_at')
    favorites = [bm.material for bm in bookmarks]
    
    grouped_books = None
    if resource_type == 'books':
        grouped_books = {}
        for mat in base_qs.order_by('subject', 'unit', '-uploaded_at'):
            subj = mat.subject if mat.subject else "Reference Directory"
            unit = mat.unit if mat.unit else "General Literature"
            if subj not in grouped_books: grouped_books[subj] = {}
            if unit not in grouped_books[subj]: grouped_books[subj][unit] = {'materials': [], 'recommendations': []}
            grouped_books[subj][unit]['materials'].append(mat)
            for rec in mat.recommendations.all():
                existing_titles = [r.title for r in grouped_books[subj][unit]['recommendations']]
                if rec.title not in existing_titles:
                    grouped_books[subj][unit]['recommendations'].append(rec)
        
        # Inject AI Recommendations universally triggered from OTHER resource modules
        if request.user.is_staff or request.user.is_superuser:
            other_mats = StudyMaterial.objects.exclude(resource_type='books').filter(is_active=True).prefetch_related('recommendations')
        else:
            student = MasterStudent.objects.filter(user=request.user).first()
            if student:
                other_mats = StudyMaterial.objects.exclude(resource_type='books').filter(sy=student.sy, branch=student.branch, is_active=True).prefetch_related('recommendations')
            else:
                other_mats = []
                
        for mat in other_mats:
            if mat.recommendations.exists():
                subj = mat.subject if mat.subject else "Reference Directory"
                unit = mat.unit if mat.unit else "General Literature"
                if subj not in grouped_books: grouped_books[subj] = {}
                if unit not in grouped_books[subj]: grouped_books[subj][unit] = {'materials': [], 'recommendations': []}
                for rec in mat.recommendations.all():
                    existing_titles = [r.title for r in grouped_books[subj][unit]['recommendations']]
                    if rec.title not in existing_titles:
                        grouped_books[subj][unit]['recommendations'].append(rec)
    
    context = {
        'page_title': title,
        'resource_type': resource_type,
        'newest_materials': newest,
        'recently_viewed': recently_viewed,
        'favorites': favorites,
        'grouped_books': grouped_books,
        # Recommendation Engine AI placeholder
        'recommended': base_qs.order_by('?')[:5] if base_qs.count() > 5 else base_qs 
    }
    
    return render(request, 'studyhub/student_hub.html', context)

# ==========================================
# ADVANCED PDF ENGINE ROUTER
# ==========================================

@login_required
def studyhub_pdf_viewer(request, pk):
    material = StudyMaterial.objects.filter(pk=pk).first()
    if not material:
        messages.error(request, "Resource strictly unavailable or offline.")
        return redirect('studyhub_router')
        
    # Process View Metrics
    interaction, created = MaterialInteraction.objects.get_or_create(
        user=request.user, material=material
    )
    interaction.total_views += 1
    interaction.save(update_fields=['total_views'])
    
    # Increment global metrics intelligently
    material.views += 1
    material.save(update_fields=['views'])
    
    # Drop custom HTML pdf-render architecture; defer exclusively to the Native Browser High-Fidelity Engine
    return redirect(material.file.url)
    
# ==========================================
# RAG CHATBOT UI ENDPOINT (PHASE 6)
# ==========================================

from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from .services import FutureAIService, DocumentRetriever, PromptBuilder, ConversationManager

@csrf_exempt
@login_required
def studyhub_ai_chat(request, material_id):
    material = StudyMaterial.objects.filter(pk=material_id).first()
    if not material:
        messages.error(request, "Target resource unavailable for contextual binding.")
        return redirect('studyhub_router')
        
    if request.method == 'POST':
        import json
        try:
            data = json.loads(request.body)
            query = data.get('query', '')
            
            # Fire explicit semantic RAG Query natively
            from .rag import generate_ai_response
            response_text = generate_ai_response(material, query)
            
            return JsonResponse({
                "response": response_text,
                "status": "SUCCESS"
            })
        except Exception as e:
            return JsonResponse({"error": str(e)}, status=500)
        
    return render(request, 'studyhub/ai_chat.html', {'material': material})

@login_required
def studyhub_admin_delete(request, material_id):
    if request.method == 'POST':
        try:
            import os
            material = StudyMaterial.objects.get(id=material_id)
            if material.file and os.path.isfile(material.file.path):
                os.remove(material.file.path)
            
            material.delete()
            messages.success(request, f"Securely and permanently erased '{material.title}' off the internal OS bindings.")
        except Exception as e:
            messages.error(request, f"Administrative deletion explicitly failed natively: {e}")
            
    return redirect('studyhub_admin_upload')
