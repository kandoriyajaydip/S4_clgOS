from django.urls import path
from .api_auth_views import api_login, api_logout, api_profile, api_register, api_forgot_password, api_verify_otp, api_reset_password, api_update_profile_picture

urlpatterns = [
    path('login/', api_login, name='api_login_native'),
    path('logout/', api_logout, name='api_logout_native'),
    path('profile/', api_profile, name='api_profile_native'),
    path('profile/upload-picture/', api_update_profile_picture, name='api_upload_profile_picture'),
    path('register/', api_register, name='api_register'),
    path('forgot-password/', api_forgot_password, name='api_forgot_password'),
    path('verify-otp/', api_verify_otp, name='api_verify_otp'),
    path('reset-password/', api_reset_password, name='api_reset_password'),
]
