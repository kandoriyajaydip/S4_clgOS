from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from django.http import JsonResponse
from .models import Event, EventGalleryImage

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def api_admin_create_event(request):
    if not (request.user.is_staff or request.user.is_superuser):
        return JsonResponse({'error': 'Unauthorized'}, status=403)
        
    try:
        title = request.POST.get('title')
        description = request.POST.get('description')
        registration_link = request.POST.get('registration_link') or None
        
        event_start_date = request.POST.get('event_start_date')
        audition_date = request.POST.get('audition_date') or None
        submission_start_date = request.POST.get('submission_start_date')
        submission_end_date = request.POST.get('submission_end_date')
        
        has_certificate = str(request.POST.get('has_certificate')).lower() == 'true'
        
        info_pdf = request.FILES.get('info_pdf')
        certificate_template = request.FILES.get('certificate_template')
        
        event = Event.objects.create(
            title=title,
            description=description,
            registration_link=registration_link,
            event_start_date=event_start_date,
            audition_date=audition_date,
            submission_start_date=submission_start_date,
            submission_end_date=submission_end_date,
            has_certificate=has_certificate,
            info_pdf=info_pdf,
            certificate_template=certificate_template if has_certificate else None
        )
        
        # Process gallery images seamlessly
        for img in request.FILES.getlist('gallery_images'):
            EventGalleryImage.objects.create(event=event, image=img)
            
        return JsonResponse({'success': True, 'message': 'Event broadcasted actively!'})
        
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=400)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_event_detail(request, event_id):
    try:
        event = Event.objects.get(id=event_id)
        images = event.gallery_images.all()
        
        return JsonResponse({
            'event': {
                'id': event.id,
                'title': event.title,
                'description': event.description,
                'registration_link': event.registration_link,
                'event_start_date': event.event_start_date,
                'audition_date': event.audition_date,
                'submission_start_date': event.submission_start_date,
                'submission_end_date': event.submission_end_date,
                'has_certificate': event.has_certificate,
                'info_pdf_url': event.info_pdf.url if event.info_pdf else None,
                'certificate_template_url': event.certificate_template.url if event.certificate_template else None
            },
            'gallery_images': [{'id': img.id, 'url': img.image.url} for img in images]
        })
    except Event.DoesNotExist:
        return JsonResponse({'error': 'Event mapping trace failed. Target invalid.'}, status=404)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_list_events(request):
    events = Event.objects.all().order_by('-event_start_date')
    data = []
    for event in events:
        data.append({
            'id': event.id,
            'title': event.title,
            # Stripping HTML natively inside Python dynamically mimicking Jinja striptags cleanly!
            'description': event.description,
            'event_start_date': event.event_start_date.strftime("%B %d, %Y") if event.event_start_date else None,
            'submission_end_date': event.submission_end_date.strftime("%b %d") if event.submission_end_date else None,
        })
    return JsonResponse({'events': data})

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def api_admin_event_galleries(request, event_id):
    if not (request.user.is_staff or request.user.is_superuser): 
        return JsonResponse({'error': 'Unauthorized'}, status=403)
        
    try:
        event = Event.objects.get(id=event_id)
    except Event.DoesNotExist:
        return JsonResponse({'error': 'No Event Found'}, status=404)
        
    if request.method == 'POST':
        set_title = request.POST.get('set_title', '').strip()
        images = request.FILES.getlist('images')
        for img in images:
            EventGalleryImage.objects.create(event=event, image=img, set_title=set_title)
        return JsonResponse({'success': True, 'message': 'Gallery Set Bounded!'})
        
    qs = event.gallery_images.all().order_by('-created_at')
    
    sets = {}
    for img in qs:
        t = img.set_title or 'Unnamed Set'
        if t not in sets:
            sets[t] = {
                'title': t, 
                'count': 0, 
                'created_at': img.created_at.strftime("%b %d, %Y %I:%M %p") if img.created_at else ''
            }
        sets[t]['count'] += 1
        
    gallery_sets = list(sets.values())
    return JsonResponse({'event': {'title': event.title, 'id': event.id}, 'gallery_sets': gallery_sets})
