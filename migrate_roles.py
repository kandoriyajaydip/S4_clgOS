import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'clgos.settings')
django.setup()

from django.contrib.auth.models import User, Group
from core.models import MasterStudent

def migrate_roles():
    print("Beginning Roles Migration...")
    groups = ['Student', 'Visitor', 'Admin', 'Faculty']
    for g in groups:
        Group.objects.get_or_create(name=g)
        print(f"Group ensured: {g}")

    admin_group = Group.objects.get(name='Admin')
    student_group = Group.objects.get(name='Student')
    visitor_group = Group.objects.get(name='Visitor')

    users = User.objects.all()
    count = 0
    for u in users:
        # Clear existing groups
        u.groups.clear()
        
        if u.is_staff or u.is_superuser:
            u.groups.add(admin_group)
        elif MasterStudent.objects.filter(enrollment_number=u.username).exists():
            u.groups.add(student_group)
        else:
            u.groups.add(visitor_group)
        count += 1
        
    print(f"Successfully clustered {count} users into authentic Django Groups.")

if __name__ == '__main__':
    migrate_roles()
