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
    if True:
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
    
    from django.http import JsonResponse
    
    def serialize_material(mat):
        return {
            'id': mat.id,
            'title': mat.title,
            'description': mat.description,
            'subject': mat.subject,
            'unit': mat.unit,
            'resource_type': mat.resource_type,
            'url': mat.file.url if mat.file else None,
            'uploaded_by': mat.uploaded_by.first_name if mat.uploaded_by else 'Admin',
            'uploaded_at': mat.uploaded_at.strftime("%Y-%m-%d") if mat.uploaded_at else '',
            'views': mat.views,
            'semester': mat.semester,
            'chapter': mat.chapter,
        }

    def serialize_recommendation(rec):
        return {
            'title': rec.title,
            'description': rec.description,
            'url': rec.url,
            'resource_type': rec.resource_type
        }
    
    serialized_newest = [serialize_material(m) for m in newest]
    
    serialized_grouped = {}
    if grouped_books:
        for subj_key, units_dict in grouped_books.items():
            serialized_grouped[subj_key] = {}
            for unit_val, data_val in units_dict.items():
                serialized_grouped[subj_key][unit_val] = {
                    'materials': [serialize_material(m) for m in data_val['materials']],
                    'recommendations': [serialize_recommendation(r) for r in data_val['recommendations']]
                }
                
    return JsonResponse({
        'status': 'success',
        'page_title': title,
        'resource_type': resource_type,
        'newest_materials': serialized_newest,
        'grouped_data': serialized_grouped
    })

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

from django.http import FileResponse, Http404
from django.views.decorators.csrf import csrf_exempt
import os

@csrf_exempt
def download_material(request, material_id):
    material = StudyMaterial.objects.filter(pk=material_id).first()
    if not material or not material.file:
        raise Http404("Document payload is currently unavailable.")
        
    filename = f"{material.title}.pdf"
    
    # Conditionally process view metrics if JWT authentication headers are somehow present natively
    if request.user.is_authenticated:
        interaction, _ = MaterialInteraction.objects.get_or_create(user=request.user, material=material)
        interaction.total_views += 1
        interaction.save(update_fields=['total_views'])
        
    # Increment global metrics intelligently regardless of authentication context
    material.views += 1
    material.save(update_fields=['views'])
    
    # Deploy FileResponse with inline disposition natively
    response = FileResponse(material.file.open('rb'), content_type='application/pdf')
    
    # Check if the frontend specifically requested an inline view (e.g. within an iframe) array sequence
    is_inline = request.GET.get('inline', 'false').lower() == 'true'
    disposition_type = "inline" if is_inline else "attachment"
    
    # Use dynamic substitution to allow iframe rendering natively, while preserving filename logic for toolbar download buttons!
    response['Content-Disposition'] = f'{disposition_type}; filename="{filename}"'
    return response
    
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

# ==========================================
# ADVANCED MULTI-MODAL AI HUB APIS
# ==========================================
from .ai_modes import query_ai_assistant, query_ai_study, query_ai_summarizer, query_ai_questions

@csrf_exempt
@login_required
def api_ai_assistant(request):
    if request.method == 'POST':
        import json
        try:
            data = json.loads(request.body)
            query = data.get('query', '')
            student = MasterStudent.objects.filter(user=request.user).first()
            response_text = query_ai_assistant(student, query)
            return JsonResponse({"response": response_text, "status": "SUCCESS"})
        except Exception as e:
            return JsonResponse({"error": str(e)}, status=500)
    return JsonResponse({"error": "Invalid Method"}, status=405)

@csrf_exempt
@login_required
def api_ai_study(request):
    if request.method == 'POST':
        import json
        try:
            data = json.loads(request.body)
            query = data.get('query', '')
            response_text = query_ai_study(query)
            return JsonResponse({"response": response_text, "status": "SUCCESS"})
        except Exception as e:
            return JsonResponse({"error": str(e)}, status=500)
    return JsonResponse({"error": "Invalid Method"}, status=405)

@csrf_exempt
@login_required
def api_ai_summarizer(request):
    if request.method == 'POST':
        import json
        try:
            data = json.loads(request.body)
            query = data.get('query', '')
            material_id = data.get('material_id')
            material = StudyMaterial.objects.filter(pk=material_id).first()
            if not material:
                return JsonResponse({"error": "Active Material Sync Link Not Found"}, status=404)
            response_text = query_ai_summarizer(material, query)
            return JsonResponse({"response": response_text, "status": "SUCCESS"})
        except Exception as e:
            return JsonResponse({"error": str(e)}, status=500)
    return JsonResponse({"error": "Invalid Method"}, status=405)

@csrf_exempt
@login_required
def api_ai_questions(request):
    if request.method == 'POST':
        import json
        try:
            data = json.loads(request.body)
            query = data.get('query', '')
            material_id = data.get('material_id')
            material = StudyMaterial.objects.filter(pk=material_id).first()
            if not material:
                return JsonResponse({"error": "Active Material Sync Link Not Found"}, status=404)
            response_text = query_ai_questions(material, query)
            return JsonResponse({"response": response_text, "status": "SUCCESS"})
        except Exception as e:
            return JsonResponse({"error": str(e)}, status=500)
    return JsonResponse({"error": "Invalid Method"}, status=405)

@login_required
def api_fetch_material(request):
    subject = request.GET.get('subject', '').strip()
    unit = request.GET.get('unit', '').strip()
    if not subject or not unit:
        return JsonResponse({"status": "ERROR", "error": "Subject and Unit Number parameters strictly required."})
        
    from django.db.models import Q
    
    # Base filter by subject
    base_qs = StudyMaterial.objects.filter(subject__icontains=subject, is_active=True)
    if not base_qs.exists():
        return JsonResponse({"status": "ERROR", "error": f"No PDFs are currently securely tracked for subject: {subject}."})
        
    # Heuristic depth scan
    exact = base_qs.filter(
        Q(unit__icontains=unit) | 
        Q(chapter__icontains=unit) | 
        Q(title__icontains=unit) | 
        Q(description__icontains=unit)
    )
    
    material = exact.first() if exact.exists() else base_qs.first()
    
    if material:
        return JsonResponse({"status": "SUCCESS", "material_id": material.id, "title": material.title})
        
    return JsonResponse({"status": "ERROR", "error": f"Failed to map algorithmic context for {subject}."})
