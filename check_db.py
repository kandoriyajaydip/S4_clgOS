import os, django, urllib.parse
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'clgos.settings')
django.setup()
from studyhub.models import ResourceRecommendation

recs = ResourceRecommendation.objects.all()
count = 0
for r in recs:
    if 'amazon.com/dp/B07VP5X2B1' in r.url or 'dQw4w9WgXcQ' in r.url:
        m = r.material
        subj = m.subject if m.subject else 'Engineering'
        title = m.title if m.title else 'Literature'
        if r.resource_type == 'video':
            r.url = f'https://www.youtube.com/results?search_query=' + urllib.parse.quote_plus(f'{title} {subj} full tutorial')
        else:
            r.url = f'https://www.amazon.com/s?k=' + urllib.parse.quote_plus(f'{title} textbook {subj}')
        r.save()
        count += 1
print('Fixed', count, 'URLs!')
