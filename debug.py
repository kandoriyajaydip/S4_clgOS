import django
import os
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'clgos.settings')
django.setup()

from core.models import MasterStudent

print("--- Start ---")
for ms in MasterStudent.objects.filter(user__isnull=False):
    print(f"MasterId: {ms.id}, Enrollment: {ms.enrollment_number}, TiedUser: {ms.user.username}")
print("--- End ---")
