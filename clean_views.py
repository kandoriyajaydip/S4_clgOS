import os

path = 'f:/Clg OS_P1/academics/views.py'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

# Replace Imports
text = text.replace("from .models import Timetable, Lecture", "from .models import Timetable, TimetableOverlay")

start_token = "@login_required\ndef timetable_view(request, division=None):"
if start_token in text:
    before = text.split(start_token)[0]
    
    new_views_tail = """@login_required
def timetable_view(request, division=None):
    from core.models import MasterStudent
    
    # 1. Determine target division
    target_div = division
    
    if not target_div:
        if request.user.groups.filter(name='Student').exists():
            student = MasterStudent.objects.filter(enrollment_number=request.user.username).first()
            if student and student.division:
                div_char = student.division.strip().upper()
                target_div = {'A':'SY-1', 'B':'SY-2', 'C':'SY-3', 'D':'SY-4'}.get(div_char, 'SY-1')
            else:
                target_div = 'SY-1'
        else:
            target_div = 'SY-1'
            
    # 2. Fetch the timetable
    active_timetable = Timetable.objects.filter(division=target_div).first()
    
    if not active_timetable:
        return render(request, 'academics/timetable_empty.html', {
            'target_div': target_div, 
            'all_divisions': ['SY-1', 'SY-2', 'SY-3', 'SY-4']
        })
        
    overlays = active_timetable.overlays.all()
    
    is_timetable_admin = False
    if request.user.is_superuser or request.user.is_staff or request.user.groups.filter(name__in=['Admin', 'Faculty']).exists():
        is_timetable_admin = True
        
    import datetime
    from django.utils import timezone
    todays_changes = overlays.filter(created_at__date=timezone.now().date())
    
    context = {
        'page_title': 'Timetable System',
        'active_timetable': active_timetable,
        'overlays': overlays,
        'todays_changes': todays_changes,
        'all_divisions': ['SY-1', 'SY-2', 'SY-3', 'SY-4'],
        'target_div': target_div,
        'is_timetable_admin': is_timetable_admin,
    }
    return render(request, 'academics/timetable.html', context)


@login_required
@group_required('Admin')
def timetable_management_view(request):
    divisions = ['SY-1', 'SY-2', 'SY-3', 'SY-4']
    timetables = {d: Timetable.objects.filter(division=d).first() for d in divisions}
    
    context = {
        'page_title': 'Timetable Management',
        'timetables': timetables,
        'divisions': divisions
    }
    return render(request, 'academics/timetable_management.html', context)


@login_required
@group_required('Admin')
def timetable_upload_api(request):
    from django.core.files.base import ContentFile
    if request.method == 'POST':
        division = request.POST.get('division')
        pdf_file = request.FILES.get('pdf_file')
        
        if division and pdf_file:
            # Drop old record
            Timetable.objects.filter(division=division).delete()
            
            tt = Timetable(
                division=division,
                source_pdf=pdf_file,
                uploaded_by=request.user
            )
            tt.save()
            
            # Convert PDF Page 1 to High Resolution PNG using PyMuPDF
            rendered = False
            try:
                import fitz
                doc = fitz.open(tt.source_pdf.path)
                if len(doc) > 0:
                    page = doc.load_page(0)
                    pix = page.get_pixmap(dpi=300)
                    image_bytes = pix.tobytes("png")
                    tt.preview_image.save(f"{division}_preview.png", ContentFile(image_bytes), save=True)
                    rendered = True
                doc.close()
            except Exception as e:
                pass
                
            if not rendered:
                tt.delete()
                from django.contrib import messages
                messages.error(request, 'Failed to extract and generate timetable preview image. Ensure a valid PDF was uploaded.')
            else:
                from django.contrib import messages
                messages.success(request, f'Timetable for {division} successfully imported and preview generated.')
                
    return redirect('timetable_management')


@login_required
@group_required('Admin')
def timetable_delete_api(request, table_id):
    if request.method == 'POST':
        tt = Timetable.objects.filter(id=table_id).first()
        if tt:
            tt.delete()
            from django.contrib import messages
            messages.success(request, "Timetable completely purged.")
    return redirect('timetable_management')


@login_required
@group_required('Admin')
def overlay_edit_api(request):
    import json
    if request.method == 'POST':
        data = json.loads(request.body)
        tt_id = data.get('timetable_id')
        x_pct = data.get('x_percent')
        y_pct = data.get('y_percent')
        w_pct = data.get('width_percent', 10.0)
        h_pct = data.get('height_percent', 5.0)
        
        subject = data.get('new_subject')
        faculty = data.get('new_faculty', '-')
        room = data.get('new_room', '-')
        time_text = data.get('new_time', '-')
        orig_text = data.get('original_text', '')
        
        tt = Timetable.objects.filter(id=tt_id).first()
        if tt and subject:
            TimetableOverlay.objects.create(
                timetable=tt,
                x_percent=x_pct,
                y_percent=y_pct,
                width_percent=w_pct,
                height_percent=h_pct,
                new_subject=subject,
                new_faculty=faculty,
                new_room=room,
                new_time=time_text,
                original_text=orig_text,
                created_by=request.user
            )
            return JsonResponse({'status': 'success', 'message': 'Overlay firmly recorded.'})
            
    return JsonResponse({'status': 'error', 'message': 'Invalid overlay payload.'}, status=400)
"""
    
    with open(path, 'w', encoding='utf-8') as f:
        f.write(before + new_views_tail)
    print("Rewritten Views Tail Successfully")
else:
    print("Could not find start token.")
