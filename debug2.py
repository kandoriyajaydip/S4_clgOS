import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'clgos.settings')
django.setup()

from django.test import Client
from django.contrib.auth import get_user_model
User = get_user_model()
user = User.objects.filter(is_superuser=True).first()
if not user:
    user = User.objects.first()

c = Client()
c.force_login(user)
response = c.get('/studyhub/student/books/')
html = response.content.decode('utf-8')

print("=== RENDERED HTML SNIPPETS ===")
lines = html.split('\n')
for i, line in enumerate(lines):
    if 'Propositional Logic' in line or 'rec.description' in line:
        print(f"Line {i}:", line.strip())

print("\n=== DUPLICATE COUNT ===")
print("Propositional Logic videos found:", html.count('The Ultimate Guide to Propositional Logic | Full Course'))

print("\n=== DATABASE STATE ===")
from studyhub.models import ResourceRecommendation
for r in ResourceRecommendation.objects.all():
    print(r.id, r.title, r.url)
    print("Description length:", len(r.description), "Repr:", repr(r.description))

