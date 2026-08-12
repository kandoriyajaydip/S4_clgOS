import random
from django.shortcuts import render, redirect
from django.contrib.auth.models import User, Group
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.core.mail import send_mail
from django.conf import settings
from core.models import MasterStudent

def generate_otp():
    return str(random.randint(100000, 999999))

def send_otp_email(recipient_email, otp):
    if not settings.EMAIL_HOST_PASSWORD:
        print(f"DEBUG ONLY (SMTP off): OTP is {otp}")
        return
    try:
        send_mail(
            subject='Your ClgOS Verification Code',
            message=f'Your verification OTP is: {otp}\nThis code will expire shortly.',
            from_email=settings.EMAIL_HOST_USER,
            recipient_list=[recipient_email],
            fail_silently=False,
        )
    except Exception as e:
        print(f"Failed to send email: {str(e)}")

def get_user_role(user):
    """Cleanly determines a user's role architecture for boundary validation."""
    if user.is_staff or user.is_superuser:
        return 'admin'
    elif MasterStudent.objects.filter(enrollment_number=user.username).exists():
        return 'student'
    return 'visitor'

def signup_view(request):
    if request.user.is_authenticated:
        return redirect('home')

    if request.method == 'POST':
        role = request.POST.get('role')
        password = request.POST.get('password')
        confirm_password = request.POST.get('confirm_password')

        if password != confirm_password:
            messages.error(request, "Passwords do not match.")
            return redirect('signup')
            
        if len(password) < 6:
            messages.error(request, "Password must be at least 6 characters.")
            return redirect('signup')

        if role == 'visitor':
            username = request.POST.get('username')
            email = request.POST.get('email')
            
            if User.objects.filter(username=username).exists():
                messages.error(request, "Username already exists.")
                return redirect('signup')
            if User.objects.filter(email=email).exists():
                messages.error(request, "Email already registered.")
                return redirect('signup')
                
            otp = generate_otp()
            request.session['auth_flow'] = {
                'type': 'signup_visitor',
                'username': username,
                'email': email,
                'password': password,
                'otp': otp
            }
            send_otp_email(email, otp)
            messages.success(request, f"OTP sent to {email}.")
            return redirect('verify_otp')
            
        elif role == 'student':
            enrollment = request.POST.get('enrollment_number')
            college_email = request.POST.get('college_email')
            
            student = MasterStudent.objects.filter(enrollment_number=enrollment).first()
            if not student:
                messages.error(request, "Enrollment Number not found. Please contact administration.")
                return redirect('signup')
                
            if User.objects.filter(username=enrollment).exists():
                messages.error(request, "Student account already registered.")
                return redirect('signup')
                
            if User.objects.filter(email=college_email).exists():
                messages.error(request, "Email already in use.")
                return redirect('signup')
                
            otp = generate_otp()
            request.session['auth_flow'] = {
                'type': 'signup_student',
                'username': enrollment,
                'email': college_email,
                'password': password,
                'student_name': student.student_name,
                'otp': otp
            }
            send_otp_email(college_email, otp)
            messages.success(request, f"OTP sent to college email for: {student.student_name}")
            return redirect('verify_otp')

    return render(request, 'accounts/signup.html')

def verify_otp_view(request):
    auth_flow = request.session.get('auth_flow')
    if not auth_flow:
        messages.error(request, "Session expired or invalid. Please start again.")
        return redirect('signup')

    if request.method == 'POST':
        user_otp = request.POST.get('otp')
        if user_otp != auth_flow.get('otp'):
            messages.error(request, "Invalid OTP.")
            return redirect('verify_otp')
            
        flow_type = auth_flow.get('type')
        if flow_type in ['signup_visitor', 'signup_student']:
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
                
                # Bind MasterStudent Profile
                student = MasterStudent.objects.filter(enrollment_number=auth_flow['username']).first()
                if student:
                    student.user = user
                    student.save()
            elif flow_type == 'signup_visitor':
                visitor_group, _ = Group.objects.get_or_create(name='Visitor')
                user.groups.add(visitor_group)
            
            del request.session['auth_flow']
            login(request, user)
            request.session['show_welcome'] = True
            messages.success(request, "Account created successfully! Welcome to ClgOS.")
            return redirect('home')

        elif flow_type == 'forgot_password':
            auth_flow['verified'] = True
            request.session.modified = True
            messages.success(request, "Identity verified. Please set a new password.")
            return redirect('reset_password')

    return render(request, 'accounts/verify_otp.html')

def login_view(request):
    if request.user.is_authenticated:
        return redirect('home')

    if request.method == 'POST':
        role = request.POST.get('role')
        identifier = request.POST.get('identifier')
        password = request.POST.get('password')

        user = authenticate(request, username=identifier, password=password)
        
        if user is None:
            try:
                user_obj = User.objects.get(email=identifier)
                user = authenticate(request, username=user_obj.username, password=password)
            except User.DoesNotExist:
                user = None

        if user is not None:
            # Map frontend selectors securely to Database Groups
            role_map = {
                'student': 'Student',
                'visitor': 'Visitor',
                'admin': 'Admin'
            }
            target_group = role_map.get(role)
            
            # Superusers implicitly get Admin access even if not in the abstract 'Admin' Group
            is_valid = False
            if target_group == 'Admin' and (user.is_superuser or user.is_staff):
                is_valid = True
            elif user.groups.filter(name=target_group).exists():
                is_valid = True

            if not is_valid:
                messages.error(request, f"Invalid {role.capitalize()} credentials.")
                return redirect('login')
                
            login(request, user)
            request.session['show_welcome'] = True
            request.session.modified = True
            messages.success(request, "Logged in successfully.")
            return redirect('home')
        else:
            messages.error(request, f"Invalid credentials for the selected role.")
            return redirect('login')

    return render(request, 'accounts/login.html')

def logout_view(request):
    logout(request)
    messages.info(request, "You have been logged out.")
    return redirect('login')

def forgot_password_view(request):
    if request.method == 'POST':
        email = request.POST.get('email')
        try:
            user = User.objects.get(email=email)
            otp = generate_otp()
            request.session['auth_flow'] = {
                'type': 'forgot_password',
                'username': user.username,
                'email': user.email,
                'otp': otp,
                'verified': False
            }
            send_otp_email(user.email, otp)
            messages.success(request, f"Password reset OTP sent to {user.email}.")
            return redirect('verify_otp')
        except User.DoesNotExist:
            messages.error(request, "No account matches that email address.")
            return redirect('forgot_password')

    return render(request, 'accounts/forgot_password.html')

def reset_password_view(request):
    auth_flow = request.session.get('auth_flow')
    if not auth_flow or auth_flow.get('type') != 'forgot_password' or not auth_flow.get('verified'):
        messages.error(request, "Invalid reset session. Please request a new OTP.")
        return redirect('forgot_password')

    if request.method == 'POST':
        password = request.POST.get('password')
        confirm_password = request.POST.get('confirm_password')

        if password != confirm_password:
            messages.error(request, "Passwords do not match.")
            return redirect('reset_password')
            
        if len(password) < 6:
            messages.error(request, "Password must be at least 6 characters.")
            return redirect('reset_password')

        user = User.objects.get(username=auth_flow['username'])
        user.set_password(password)
        user.save()
        
        del request.session['auth_flow']
        user = authenticate(request, username=user.username, password=password)
        if user:
            login(request, user)
        request.session['show_welcome'] = True
        
        messages.success(request, "Password set successfully. Your vault is secured.")
        return redirect('home')

    return render(request, 'accounts/reset_password.html')

@login_required(login_url='login')
def change_password_request(request):
    if request.user.is_staff or request.user.is_superuser:
        messages.error(request, "Administrators cannot change passwords via the student OTP portal.")
        return redirect('my_profile')
        
    user = request.user
    if not user.email:
        messages.error(request, "No email address bound to this account. Contact administration.")
        return redirect('my_profile')
        
    otp = generate_otp()
    request.session['auth_flow'] = {
        'type': 'forgot_password', # Reuse secure reset_password flow seamlessly!
        'username': user.username,
        'email': user.email,
        'otp': otp,
        'verified': False
    }
    send_otp_email(user.email, otp)
    messages.success(request, f"Security OTP dispatched to {user.email}.")
    return redirect('verify_otp')
