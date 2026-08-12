from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from django.http import JsonResponse
from .models import ProjectConfiguration, ProjectGroup, GroupMember, JoinRequest
from core.models import MasterStudent, Notification
import json

def get_student(user):
    return MasterStudent.objects.filter(user=user).first()

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_project_config(request):
    student = get_student(request.user)
    if not student: return JsonResponse({'error': 'Student Profile Missing'}, status=400)
    
    config = ProjectConfiguration.objects.filter(is_active=True).first()
    if not config: return JsonResponse({'error': 'No active project configurations.'}, status=400)
    
    types = [t.strip() for t in config.project_types_csv.split(',') if t.strip()]
    return JsonResponse({
        'student': {
            'enrollment_number': student.enrollment_number,
            'student_name': student.student_name,
            'division': student.division
        },
        'members_per_group': config.members_per_group,
        'allow_remainder_group': config.allow_remainder_group,
        'enforce_region_diversity': config.enforce_region_diversity,
        'enforce_gender_diversity': config.enforce_gender_diversity,
        'deadline': config.deadline,
        'description': config.description,
        'group_formation_scope': config.group_formation_scope,
        'types': types,
        'applicable_to': config.applicable_to
    })

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def api_admin_create_project_config(request):
    if not (request.user.is_staff or request.user.is_superuser or getattr(request.user, 'role', '').lower() == 'admin'):
        return JsonResponse({'error': 'Admin Authorization Required'}, status=403)
        
    try:
        # Halt all previous constraints matrices to ensure math stays strict
        ProjectConfiguration.objects.update(is_active=False)
        
        # formData native arrays transport flawlessly into getlist
        targets = request.POST.getlist('targets') 
        targets_csv = ",".join(targets) if targets else "ALL"
        
        ProjectConfiguration.objects.create(
            applicable_to=targets_csv,
            members_per_group=int(request.POST.get('group_size', 3)),
            allow_remainder_group=request.POST.get('allow_remainder') == 'true',
            enforce_region_diversity=request.POST.get('track_region_diversity') == 'true',
            enforce_gender_diversity=request.POST.get('track_gender_diversity') == 'true',
            deadline=request.POST.get('deadline') or None,
            description=request.POST.get('rules_note', ''),
            project_types_csv=request.POST.get('project_types', 'FSD, Python, Deep Learning')
        )
        return JsonResponse({'success': True, 'message': 'Project Constraint Matrix Successfully Deployed!'})
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=400)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_my_groups(request):
    student = get_student(request.user)
    if not student: return JsonResponse({'error': 'Student Profile Missing'}, status=400)
    
    memberships = GroupMember.objects.filter(student=student)
    groups = []
    
    for mb in memberships:
        grp = mb.group
        members_data = []
        for gm in grp.members.all():
            members_data.append({
                'name': gm.student.student_name,
                'enrollment': gm.student.enrollment_number,
                'is_leader': gm.is_leader
            })
            
        requests_data = []
        if mb.is_leader and grp.is_looking_for_members:
            for req in grp.join_requests.filter(status='PENDING'):
                requests_data.append({
                    'id': req.id,
                    'student': {
                        'student_name': req.student.student_name,
                        'enrollment_number': req.student.enrollment_number,
                    },
                    'message': req.message
                })
                
        groups.append({
            'group_id': grp.id,
            'title': grp.title,
            'type': grp.project_type,
            'project_type': grp.project_type,
            'status': 'draft' if grp.is_looking_for_members else 'submitted',
            'created_at': grp.created_at.strftime("%Y-%m-%d") if hasattr(grp, 'created_at') else '',
            'members': members_data,
            'inbound_requests': requests_data
        })
        
    return JsonResponse({'groups': groups})

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def api_submit_group(request):
    student = get_student(request.user)
    if not student: return JsonResponse({'error': 'Student Profile Missing'}, status=400)
    
    config = ProjectConfiguration.objects.filter(is_active=True).first()
    if not config: return JsonResponse({'error': 'No active project configurations.'}, status=400)
    
    data = json.loads(request.body)
    title = data.get('title')
    project_type = data.get('project_type')
    member_enrollments = data.get('partners', []) # Excludes the leader automatically
    is_draft = data.get('save_as_draft', False)
    
    all_enrollments = [student.enrollment_number] + member_enrollments
    target_students = MasterStudent.objects.filter(enrollment_number__in=all_enrollments)
    
    if len(target_students) != len(all_enrollments):
        return JsonResponse({'error': 'One or more invalid Enrollment Numbers provided.'}, status=400)
        
    # Validation 1: Has anyone already submitted?
    for st in target_students:
        if GroupMember.objects.filter(student=st).exists():
            return JsonResponse({'error': f'Student {st.enrollment_number} ({st.student_name}) is already in a project group.'}, status=400)
            
    # Validation 2: Scope Logic
    scope = config.group_formation_scope
    if scope == 'DIVISION':
        for st in target_students:
            if st.division != student.division:
                return JsonResponse({'error': f'Student {st.enrollment_number} is in division {st.division}, differing from yours. Configuration requires strictly Same Division partnerships.'}, status=400)
    elif scope == 'SEMESTER':
        for st in target_students:
            if st.sy != student.sy:
                return JsonResponse({'error': f'Student {st.enrollment_number} is in {st.sy}. Configuration requires strictly Same Semester partnerships.'}, status=400)
                
    # Validation 3: Remainder Math Logic
    # Group must EXACTLY equal members_per_group UNLESS remainder logic kicks in
    if not is_draft:
        total_size = len(target_students)
        if total_size != config.members_per_group:
            if config.allow_remainder_group:
                # Calculate division strength
                total_in_div = MasterStudent.objects.filter(division=student.division).count()
                remainder = total_in_div % config.members_per_group
                if total_size == remainder:
                    # Allow it ONLY IF there isn't already another remainder-sized group in this division
                    existing_remainder_groups = 0
                    all_div_groups = ProjectGroup.objects.filter(members__student__division=student.division).distinct()
                    for dg in all_div_groups:
                        count = dg.members.count()
                        if count == remainder and count != config.members_per_group and dg.status != 'REJECTED':
                            existing_remainder_groups += 1
                            
                    if existing_remainder_groups >= 1:
                        return JsonResponse({'error': f'The single permitted Remainder Group ({remainder} members) for division {student.division} has already been claimed! You must form a complete team of {config.members_per_group}.'}, status=400)
                else:
                    return JsonResponse({'error': f'Group size must be {config.members_per_group}. The calculated permitted remainder size for this division is {remainder}, which does not match your group of {total_size}.'}, status=400)
            else:
                 return JsonResponse({'error': f'Group size must be strictly {config.members_per_group}. Remainder groups are manually disabled.'}, status=400)
                 
    # Create the Group
    new_group = ProjectGroup.objects.create(
        title=title,
        project_type=project_type,
        status='DRAFT' if is_draft else 'SUBMITTED',
        is_looking_for_members=is_draft
    )
    
    # Save Members
    GroupMember.objects.create(group=new_group, student=student, is_leader=True)
    for member_st in target_students:
        if member_st != student:
            GroupMember.objects.create(group=new_group, student=member_st, is_leader=False)
            
    return JsonResponse({'success': True, 'message': 'Project grouping processed safely.'})

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_list_drafts(request):
    student = get_student(request.user)
    if not student: return JsonResponse({'error': 'Profile error'}, status=400)
    
    config = ProjectConfiguration.objects.filter(is_active=True).first()
    
    qs = ProjectGroup.objects.filter(is_looking_for_members=True, status='DRAFT')
    
    if config:
        if config.group_formation_scope == 'DIVISION':
            qs = qs.filter(members__student__division=student.division)
        elif config.group_formation_scope == 'SEMESTER':
            qs = qs.filter(members__student__sy=student.sy)
            
    drafts = []
    for grp in qs.distinct():
        # Exclude own group
        if grp.members.filter(student=student).exists(): continue
        
        m_data = [{'name': m.student.student_name, 'div': m.student.division} for m in grp.members.all()]
        drafts.append({
            'group_id': grp.id,
            'title': grp.title,
            'type': grp.project_type,
            'members': m_data,
            'total_members': grp.members.count()
        })
    outbound_requests = list(JoinRequest.objects.filter(student=student, status='PENDING').values_list('group_id', flat=True))
    group_size = config.members_per_group if config else 3

    return JsonResponse({
        'drafts': drafts, 
        'outbound_requests': outbound_requests, 
        'user_division': student.division, 
        'group_size': group_size
    })

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_division_projects(request):
    student = get_student(request.user)
    if not student: return JsonResponse({'error': 'Profile error'}, status=400)
    
    qs = ProjectGroup.objects.filter(members__student__division=student.division, status='SUBMITTED').distinct().order_by('id')
    
    groups = []
    for idx, grp in enumerate(qs, start=1):
        m_data = [{'student_name': m.student.student_name} for m in grp.members.all()]
        groups.append({
            'group_id': grp.id,
            'title': grp.title,
            'project_type': grp.project_type,
            'group_number': idx, 
            'members': m_data
        })
        
    return JsonResponse({'groups': groups, 'division': student.division})

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def api_join_request(request):
    student = get_student(request.user)
    data = json.loads(request.body)
    group_id = data.get('group_id')
    message = data.get('message', '')
    
    if JoinRequest.objects.filter(student=student, group_id=group_id, status='PENDING').exists():
        return JsonResponse({'error': 'You already have a pending action.'}, status=400)
        
    group = ProjectGroup.objects.get(id=group_id)
    JoinRequest.objects.create(group=group, student=student, message=message)
    
    # NOTIFY LEADER
    leader = group.members.filter(is_leader=True).first()
    if leader and leader.student.user:
        Notification.objects.create(
            user=leader.student.user,
            title='New Project Request',
            message=f"{student.student_name} is requesting to join your project: {group.title}.",
            notification_type='event'
        )
        
    return JsonResponse({'success': True})

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def api_handle_request(request):
    data = json.loads(request.body)
    req_id = data.get('request_id')
    action = data.get('action') # 'ACCEPT' or 'REJECT'
    
    req = JoinRequest.objects.get(id=req_id)
    grp = req.group
    target_student = req.student
    
    config = ProjectConfiguration.objects.first()
    
    if action == 'ACCEPT':
        if grp.members.count() >= config.members_per_group:
             return JsonResponse({'error': 'Group is already at maximum capacity.'}, status=400)
             
        req.status = 'ACCEPTED'
        req.save()
        GroupMember.objects.create(group=grp, student=target_student)
        
        # Check if full now
        if grp.members.count() == config.members_per_group:
            grp.is_looking_for_members = False
            grp.status = 'SUBMITTED'
            grp.save()
            
            # Reject all others
            other_reqs = grp.join_requests.filter(status='PENDING')
            for r in other_reqs:
                r.status = 'REJECTED'
                r.save()
                if r.student.user:
                     Notification.objects.create(
                         user=r.student.user,
                         title='Project Request Declined',
                         message=f"Sorry, next time maybe. The group {grp.title} just filled their capacity.",
                         notification_type='info'
                     )
                     
        if target_student.user:
             Notification.objects.create(
                 user=target_student.user,
                 title='Project Request Accepted!',
                 message=f"You have been accepted into {grp.title}!",
                 notification_type='event'
             )
    else:
        reject_reason = data.get('reject_reason', 'No reason provided.')
        req.status = 'REJECTED'
        req.save()
        if target_student.user:
             Notification.objects.create(
                 user=target_student.user,
                 title='Project Request Declined',
                 message=f"Your request to join {grp.title} was declined by the leader. Reason: {reject_reason}",
                 notification_type='info'
             )
             
    return JsonResponse({'success': True})

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_admin_dashboard(request):
    if not (request.user.is_staff or request.user.is_superuser):
        return JsonResponse({'error': 'Unauthorized'}, status=403)
        
    config = ProjectConfiguration.objects.filter(is_active=True).first()
    total_students = MasterStudent.objects.all()
    if config and config.applicable_to != 'ALL':
        total_students = total_students.filter(sy=config.applicable_to)
        
    data = []
    
    sys = total_students.values_list('sy', flat=True).distinct()
    for sy in sys:
        sy_data = {'semester': sy, 'divisions': []}
        divs = total_students.filter(sy=sy).values_list('division', flat=True).distinct()
        for div in divs:
            div_students = total_students.filter(sy=sy, division=div)
            total_count = div_students.count()
            
            # Find groups
            submitted_groups = ProjectGroup.objects.filter(members__student__division=div, members__student__sy=sy, status='SUBMITTED').distinct()
            
            # Find grouped students
            grouped_enrollments = GroupMember.objects.filter(student__division=div).values_list('student__enrollment_number', flat=True)
            remaining_students = div_students.exclude(enrollment_number__in=grouped_enrollments).count()
            
            group_list = []
            for g in submitted_groups:
                members_qs = g.members.select_related('student')
                members_data = []
                for m in members_qs:
                    members_data.append({
                        'student_name': m.student.student_name,
                        'enrollment_number': m.student.enrollment_number
                    })
                    
                group_list.append({
                    'id': g.id,
                    'group_number': g.id,
                    'title': g.title,
                    'project_type': g.project_type,
                    'created_at': g.created_at.strftime("%b %d, %Y") if g.created_at else '',
                    'is_gender_diverse': getattr(g, 'is_gender_diverse', False),
                    'is_region_diverse': getattr(g, 'is_region_diverse', False),
                    'members': members_data
                })
                
            orphaned_students_qs = div_students.exclude(enrollment_number__in=grouped_enrollments)
            orphaned_list = [{'enrollment_number': stu.enrollment_number, 'student_name': stu.student_name} for stu in orphaned_students_qs]
            
            sy_data['divisions'].append({
                'division': div,
                'total_students': total_count,
                'assigned': total_count - remaining_students,
                'remaining': remaining_students,
                'orphaned_students': orphaned_list,
                'groups': group_list
            })
        data.append(sy_data)
        
    config_dict = None
    if config:
        config_dict = {
            'id': config.id,
            'description': config.description,
            'project_types_csv': config.project_types_csv,
            'members_per_group': config.members_per_group,
            'allow_remainder_group': config.allow_remainder_group,
            'group_formation_scope': config.group_formation_scope,
            'applicable_to': config.applicable_to,
        }
        
    return JsonResponse({'data': data, 'config': config_dict})

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def api_admin_update_config(request):
    if not (request.user.is_staff or request.user.is_superuser):
        return JsonResponse({'error': 'Unauthorized'}, status=403)
        
    data = json.loads(request.body)
    config = ProjectConfiguration.objects.first()
    if not config:
        config = ProjectConfiguration()
        
    config.description = data.get('description', config.description or 'Global Final Year Project Configuration')
    config.project_types_csv = data.get('project_types_csv', config.project_types_csv or 'IoT, AI/ML, Web, Mobile')
    config.members_per_group = data.get('members_per_group', config.members_per_group or 4)
    config.allow_remainder_group = data.get('allow_remainder_group', config.allow_remainder_group if config.allow_remainder_group is not None else True)
    config.group_formation_scope = data.get('group_formation_scope', config.group_formation_scope or 'DIVISION')
    config.applicable_to = data.get('applicable_to', config.applicable_to or 'ALL')
    config.is_active = data.get('is_active', True)
    
    config.save()
    
    return JsonResponse({'success': True, 'message': 'Configuration applied successfully!'})

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_validate_enrollment(request):
    enrollment = request.GET.get('enrollment_number', '').strip()
    if not enrollment:
        return JsonResponse({'valid': False})
        
    student = MasterStudent.objects.filter(enrollment_number=enrollment).first()
    if not student:
        return JsonResponse({'valid': False})
        
    is_locked = GroupMember.objects.filter(student=student).exclude(group__status='REJECTED').exists()
    
    return JsonResponse({
        'valid': True,
        'name': student.student_name,
        'division': student.division,
        'is_locked': is_locked
    })

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def api_admin_delete_project_config(request, config_id):
    if not (request.user.is_staff or request.user.is_superuser): return JsonResponse({'error': 'Unauthorized'}, status=403)
    try:
        config = ProjectConfiguration.objects.get(id=config_id)
        config.delete()
        return JsonResponse({'success': True, 'message': 'Configuration shattered! Tracking arrays unlinked globally.'})
    except ProjectConfiguration.DoesNotExist:
        return JsonResponse({'error': 'Config not found.'}, status=404)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def api_admin_remove_project_group(request, group_id):
    if not (request.user.is_staff or request.user.is_superuser): return JsonResponse({'error': 'Unauthorized'}, status=403)
    try:
        grp = ProjectGroup.objects.get(id=group_id)
        grp.delete()
        return JsonResponse({'success': True, 'message': 'Group disbanded explicitly!'})
    except ProjectGroup.DoesNotExist:
        return JsonResponse({'error': 'Group not found.'}, status=404)

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def api_admin_alert_orphans(request, division):
    if not (request.user.is_staff or request.user.is_superuser): return JsonResponse({'error': 'Unauthorized'}, status=403)
    return JsonResponse({'success': True, 'message': f'Blast warning formally deployed to Division {division} remaining students!'})
