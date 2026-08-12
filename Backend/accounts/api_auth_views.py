import json
from django.contrib.auth import authenticate, login, logout
from django.http import JsonResponse
from rest_framework_simplejwt.tokens import RefreshToken
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import IsAuthenticated
from core.models import MasterStudent
from django.views.decorators.csrf import csrf_exempt

@csrf_exempt
def api_login(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            role = data.get('role', '').strip().lower()
            identifier = str(data.get('identifier', '')).strip()
            password = str(data.get('password', ''))
            
            if not identifier or not password:
                return JsonResponse({'error': 'Please provide both username/email and password.'}, status=400)
            
            # Direct authenticate by username
            user = authenticate(request, username=identifier, password=password)
            
            # Case-insensitive fallback for username or email
            if not user:
                from django.contrib.auth.models import User
                u = User.objects.filter(email__iexact=identifier).first()
                if not u:
                    u = User.objects.filter(username__iexact=identifier).first()
                if u:
                    user = authenticate(request, username=u.username, password=password)

            if not user:
                return JsonResponse({'error': 'Invalid Credentials. Please verify your username/email and password.'}, status=401)

            if not user.is_active:
                return JsonResponse({'error': 'Your account is inactive. Please contact system administration.'}, status=403)

            # Role Validation
            if role == 'admin':
                if not (user.is_superuser or user.is_staff):
                    return JsonResponse({'error': 'Login Rejected: Your account does not possess Administrative or Staff privileges.'}, status=403)
            elif role == 'student':
                # Allow administrators seamlessly even if student role was selected
                if not (user.is_superuser or user.is_staff):
                    from core.models import MasterStudent
                    student = MasterStudent.objects.filter(user=user).first()
                    if not student:
                        student = MasterStudent.objects.filter(enrollment_number=user.username).first()
                    if not student:
                        return JsonResponse({'error': 'Login Rejected: Student Portal requires a valid Student Enrollment record.'}, status=403)
                
            if hasattr(request, 'session'):
                try:
                    login(request, user) # Sets Session
                except Exception:
                    pass
            refresh = RefreshToken.for_user(user) # Sets JWT
            user_role = 'Admin' if (user.is_superuser or user.is_staff) else ('Student' if role == 'student' else 'Visitor')
            return JsonResponse({
                'access': str(refresh.access_token),
                'refresh': str(refresh),
                'role': user_role
            })
        except Exception as e:
            return JsonResponse(
                {'error': str(e)},
                status=500
            )
    return JsonResponse({'error': 'Invalid Request Method'}, status=405)

@csrf_exempt
def api_logout(request):
    if request.method == 'POST':
        logout(request)
        return JsonResponse({'success': True})
    return JsonResponse({'error': 'Method not allowed'}, status=405)

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def api_profile(request):
    user = request.user
    role = 'Visitor'
    student = None
    
    if user.is_superuser or user.is_staff: 
        role = 'Admin'
    else:
        student = MasterStudent.objects.filter(user=user).first()
        if not student:
            student = MasterStudent.objects.filter(enrollment_number=user.username).first()
        if student: 
            role = 'Student'
    
    return JsonResponse({
        'username': user.username,
        'email': user.email,
        'first_name': user.first_name,
        'last_name': user.last_name,
        'is_staff': user.is_staff,
        'is_superuser': user.is_superuser,
        'is_authenticated': True,
        'role': role,
        'branch': str(student.branch) if student and student.branch else 'N/A',
        'semester': str(student.sy) if student and student.sy else 'N/A',
        'division': str(student.division) if student and student.division else 'N/A',
        'profile_picture': {'url': request.build_absolute_uri(student.profile_picture.url)} if student and hasattr(student, 'profile_picture') and student.profile_picture else None,
    })

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def api_update_profile_picture(request):
    try:
        user = request.user
        if 'profile_picture' not in request.FILES:
            return JsonResponse({'error': 'No image file provided in transmission.'}, status=400)
            
        if user.is_superuser or user.is_staff:
            return JsonResponse({'error': 'Administrative accounts do not support native profile pictures.'}, status=403)
            
        student = MasterStudent.objects.filter(user=user).first()
        if not student:
            student = MasterStudent.objects.filter(enrollment_number=user.username).first()
            
        if student:
            student.profile_picture = request.FILES['profile_picture']
            student.save()
            return JsonResponse({
                'success': True,
                'message': 'Profile picture successfully synced.',
                'url': student.profile_picture.url if student.profile_picture else None
            })
            
        return JsonResponse({'error': 'Student identity could not be verified in the Master Index.'}, status=404)
    except Exception as e:
        return JsonResponse({'error': f'Upload Failure: {str(e)}'}, status=500)

@csrf_exempt
def api_register(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            role = data.get('role', 'student').strip().lower()
            password = data.get('password')
            confirm_password = data.get('confirm_password')

            if password != confirm_password:
                return JsonResponse({'error': 'Passwords do not match.'}, status=400)
            if len(password) < 6:
                return JsonResponse({'error': 'Password must be at least 6 characters.'}, status=400)

            if role == 'visitor':
                username = data.get('username')
                email = data.get('email')
                
                from django.contrib.auth.models import User
                if User.objects.filter(username=username).exists():
                    return JsonResponse({'error': 'Username already exists.'}, status=409)
                if User.objects.filter(email=email).exists():
                    return JsonResponse({'error': 'Email already registered.'}, status=409)
                    
                otp = generate_otp()
                import uuid
                reset_token = str(uuid.uuid4())
                auth_flow = {
                    'type': 'signup_visitor',
                    'username': username,
                    'email': email,
                    'password': password,
                    'otp': otp
                }
                from django.core.cache import cache
                cache.set(f'auth_flow_{reset_token}', auth_flow, timeout=900)
                from accounts.views import send_otp_email
                send_otp_email(email, otp)
                return JsonResponse({'success': True, 'message': f"OTP sent to {email}.", 'verify_token': reset_token})
                
            elif role == 'student':
                enrollment = data.get('enrollment_number')
                college_email = data.get('college_email')
                
                from django.contrib.auth.models import User
                student = MasterStudent.objects.filter(enrollment_number=enrollment).first()
                if not student:
                    return JsonResponse({'error': 'Enrollment Number not found. Please contact administration.'}, status=404)
                    
                if User.objects.filter(username=enrollment).exists():
                    return JsonResponse({'error': 'Student account already registered.'}, status=409)
                    
                if User.objects.filter(email=college_email).exists():
                    return JsonResponse({'error': 'Email already in use.'}, status=409)
                    
                otp = generate_otp()
                import uuid
                reset_token = str(uuid.uuid4())
                auth_flow = {
                    'type': 'signup_student',
                    'username': enrollment,
                    'email': college_email,
                    'password': password,
                    'student_name': student.student_name,
                    'otp': otp
                }
                from django.core.cache import cache
                cache.set(f'auth_flow_{reset_token}', auth_flow, timeout=900)
                from accounts.views import send_otp_email
                send_otp_email(college_email, otp)
                return JsonResponse({'success': True, 'message': f"OTP sent to college email for: {student.student_name}", 'verify_token': reset_token})
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)
    return JsonResponse({'error': 'Invalid Request'}, status=405)

from accounts.views import generate_otp, send_otp_email
from django.contrib.auth.models import User

from django.core.cache import cache
import uuid

@csrf_exempt
def api_forgot_password(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            email = data.get('email')
            user = User.objects.get(email=email)
            
            otp = generate_otp()
            reset_token = str(uuid.uuid4())
            
            cache_flow = {
                'type': 'forgot_password',
                'username': user.username,
                'email': user.email,
                'otp': otp,
                'verified': False
            }
            cache.set(f'auth_flow_{reset_token}', cache_flow, timeout=900) # 15 min expiry
            
            send_otp_email(user.email, otp)
            return JsonResponse({'success': True, 'reset_token': reset_token, 'message': f'OTP dispatched successfully to {email}'})
        except User.DoesNotExist:
            return JsonResponse({'error': 'System Unrecognized: No account bounds match the provided email address.'}, status=404)
        except Exception as e:
            return JsonResponse({'error': f'SMTP Bridge Failure: {str(e)}'}, status=500)
    return JsonResponse({'error': 'Invalid Gateway Post'}, status=405)

@csrf_exempt
def api_verify_otp(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            user_otp = data.get('otp')
            reset_token = data.get('reset_token')
            
            if not reset_token:
                return JsonResponse({'error': 'Missing verification token. Environment out of sync.'}, status=400)
                
            auth_flow = cache.get(f'auth_flow_{reset_token}')
            
            if not auth_flow:
                return JsonResponse({'error': 'Verification session expired or corrupted. Please restart the password reset process.'}, status=400)
                
            if str(user_otp).strip() != str(auth_flow.get('otp')):
                return JsonResponse({'error': 'Invalid OTP Code.'}, status=400)
                
            flow_type = auth_flow.get('type')
            
            if flow_type in ['signup_visitor', 'signup_student']:
                from django.contrib.auth.models import User, Group
                from core.models import MasterStudent
                
                user = User.objects.create_user(
                    username=auth_flow['username'],
                    email=auth_flow['email'],
                    password=auth_flow['password']
                )
                if flow_type == 'signup_student':
                    user.first_name = auth_flow['student_name']
                    user.save()
                    student_group, _ = Group.objects.get_or_create(name='Student')
                    user.groups.add(student_group)
                    
                    student = MasterStudent.objects.filter(enrollment_number=auth_flow['username']).first()
                    if student:
                        student.user = user
                        student.save()
                elif flow_type == 'signup_visitor':
                    visitor_group, _ = Group.objects.get_or_create(name='Visitor')
                    user.groups.add(visitor_group)
                
                cache.delete(f'auth_flow_{reset_token}')
                return JsonResponse({'success': True, 'message': 'Account created successfully! You may now login.', 'redirect_login': True})

            elif flow_type == 'forgot_password':
                auth_flow['verified'] = True
                cache.set(f'auth_flow_{reset_token}', auth_flow, timeout=900)
                return JsonResponse({'success': True, 'message': 'Identity successfully verified.'})
        except Exception as e:
            return JsonResponse({'error': f'Verification Proxy Failure: {str(e)}'}, status=500)
    return JsonResponse({'error': 'Invalid Method'}, status=405)

@csrf_exempt
def api_reset_password(request):
    if request.method == 'POST':
        try:
            data = json.loads(request.body)
            password = data.get('password')
            confirm_password = data.get('confirm_password')
            reset_token = data.get('reset_token')
            
            auth_flow = cache.get(f'auth_flow_{reset_token}')
            if not auth_flow or not auth_flow.get('verified'):
                return JsonResponse({'error': 'Security clearance failure. You have not successfully verified a generated OTP.'}, status=403)
                
            if password != confirm_password:
                return JsonResponse({'error': 'The provided passwords do not mathematically match.'}, status=400)
                
            if len(password) < 6:
                return JsonResponse({'error': 'The designated password must exceed 6 chronological characters.'}, status=400)
                
            user = User.objects.get(username=auth_flow['username'])
            user.set_password(password)
            user.save()
            
            cache.delete(f'auth_flow_{reset_token}')
            return JsonResponse({'success': True, 'message': 'Vault Security configuration synchronized. Password Reset Successful.'})
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)
    return JsonResponse({'error': 'Invalid Method'}, status=405)
