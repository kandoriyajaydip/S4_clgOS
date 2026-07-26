import os, django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'clgos.settings')
django.setup()
from studyhub.models import ResourceRecommendation

# Wipe all book records entirely as requested by user
books = ResourceRecommendation.objects.filter(resource_type='book')
count = books.count()
books.delete()
print('Wiped', count, 'book cards permanently from database!')

# Ensure template description default pipe has NO spaces
path = r'f:\Clg OS_P1\templates\studyhub\student_hub.html'
with open(path, 'r', encoding='utf-8') as f:
    content = f.read()
    
# Just replace any potential broken syntax with exact correct syntax natively
content = content.replace('rec.description |default', 'rec.description|default')
content = content.replace('rec.description | default', 'rec.description|default')
content = content.replace('rec.description| default', 'rec.description|default')

with open(path, 'w', encoding='utf-8') as f:
    f.write(content)
print("DOM Description Template Successfully Forced!")
