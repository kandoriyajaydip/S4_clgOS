import os, django, urllib.parse
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'clgos.settings')
django.setup()
from studyhub.models import ResourceRecommendation

recs = ResourceRecommendation.objects.all()
count = 0
for r in recs:
    # Any record hitting amazon search
    if 'amazon.com' in r.url or 'B07VP5X2B1' in r.url:
        m = r.material
        subj = m.subject if m.subject else 'Engineering'
        title = m.title if m.title else 'Literature'
        r.url = f'https://play.google.com/store/search?q=' + urllib.parse.quote_plus(f'{title} textbook {subj}') + '&c=books'
        r.save()
        count += 1
print('Wiped and fixed', count, 'Amazon URLs securely to Google Play Books!')
