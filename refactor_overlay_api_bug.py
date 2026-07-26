import os

path = 'f:/Clg OS_P1/academics/views.py'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

start_token = "@login_required\n@group_required('Admin')\ndef overlay_edit_api(request):"
if start_token in text:
    before = text.split(start_token)[0]
    
    new_api = """@login_required
@group_required('Admin')
def overlay_edit_api(request):
    import json
    if request.method == 'POST':
        data = json.loads(request.body)
        
        action = data.get('action', 'create') # create, edit, delete
        overlay_id = data.get('overlay_id')
        tt_id = data.get('timetable_id')
        
        # Deletion Workflow
        if action == 'delete' and overlay_id:
            ov = TimetableOverlay.objects.filter(id=overlay_id).first()
            if ov:
                ov.delete()
                return JsonResponse({'status': 'success', 'message': 'Overlay deleted safely, original timetable restored.'})
            return JsonResponse({'status': 'error', 'message': 'Overlay not found.'})
            
        x_pct = data.get('x_percent')
        y_pct = data.get('y_percent')
        w_pct = data.get('width_percent', 15.0)
        h_pct = data.get('height_percent', 7.0)
        
        subject = data.get('new_subject')
        faculty = data.get('new_faculty', '-')
        room = data.get('new_room', '-')
        
        # Original Data mapping
        o_sub = data.get('original_subject', '')
        o_fac = data.get('original_faculty', '')
        o_room = data.get('original_room', '')
        o_day = data.get('original_day_of_week')
        o_start_str = data.get('original_start_time')
        o_end_str = data.get('original_end_time')
        
        day_of_week = data.get('day_of_week')
        start_time_str = data.get('start_time')
        end_time_str = data.get('end_time')
        force_save = data.get('force_save', False)
        
        import datetime
        try:
            start_time = datetime.datetime.strptime(start_time_str, '%H:%M').time() if start_time_str else None
            end_time = datetime.datetime.strptime(end_time_str, '%H:%M').time() if end_time_str else None
            day_of_week = int(day_of_week)
            
            o_start = datetime.datetime.strptime(o_start_str, '%H:%M').time() if o_start_str else None
            o_end = datetime.datetime.strptime(o_end_str, '%H:%M').time() if o_end_str else None
            o_day = int(o_day) if o_day else None
        except Exception:
            return JsonResponse({'status': 'error', 'message': 'Invalid timing or day geometry constraints.'}, status=400)
            
        # Conflict Detection Layer
        if not force_save and start_time and end_time:
            qs = TimetableOverlay.objects.filter(day_of_week=day_of_week)
            if action == 'edit' and overlay_id:
                qs = qs.exclude(id=overlay_id)
                
            conflicts = qs.filter(
                start_time__lt=end_time,
                end_time__gt=start_time
            )
            
            if faculty and faculty != '-':
                fac_conflict = conflicts.filter(new_faculty__iexact=faculty).exists()
                if fac_conflict:
                    return JsonResponse({
                        'status': 'warning', 
                        'conflict_type': 'faculty',
                        'message': f'Faculty member {faculty} is already booked across this exact time slot on this day.'
                    })
                    
            if room and room != '-':
                room_conflict = conflicts.filter(new_room__iexact=room).exists()
                if room_conflict:
                    return JsonResponse({
                        'status': 'warning', 
                        'conflict_type': 'room',
                        'message': f'Classroom {room} is already booked across this exact time slot on this day.'
                    })

        tt = Timetable.objects.filter(id=tt_id).first()
        if tt and subject:
            if action == 'create':
                TimetableOverlay.objects.create(
                    timetable=tt, x_percent=x_pct, y_percent=y_pct,
                    width_percent=w_pct, height_percent=h_pct,
                    new_subject=subject, new_faculty=faculty, new_room=room,
                    day_of_week=day_of_week, start_time=start_time, end_time=end_time,
                    original_subject=o_sub, original_faculty=o_fac, original_room=o_room,
                    original_day_of_week=o_day, original_start_time=o_start, original_end_time=o_end,
                    created_by=request.user
                )
                return JsonResponse({'status': 'success', 'message': 'Overlay firmly recorded.'})
            
            elif action == 'edit' and overlay_id:
                ov = TimetableOverlay.objects.filter(id=overlay_id).first()
                if ov:
                    ov.new_subject = subject
                    ov.new_faculty = faculty
                    ov.new_room = room
                    ov.day_of_week = day_of_week
                    ov.start_time = start_time
                    ov.end_time = end_time
                    
                    ov.original_subject = o_sub
                    ov.original_faculty = o_fac
                    ov.original_room = o_room
                    ov.original_day_of_week = o_day
                    ov.original_start_time = o_start
                    ov.original_end_time = o_end
                    
                    ov.created_by = request.user
                    ov.save()
                    return JsonResponse({'status': 'success', 'message': 'Overlay updated.'})
                    
    return JsonResponse({'status': 'error', 'message': 'Invalid overlay payload or unrecognised POST logic.'}, status=400)
"""
    
    with open(path, 'w', encoding='utf-8') as f:
        f.write(before + new_api)
    print("Rewritten bug fix API loop.")
else:
    print("Could not find start token.")
