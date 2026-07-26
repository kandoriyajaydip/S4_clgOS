import os, django, urllib.parse, urllib.request, re
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'clgos.settings')
django.setup()
from studyhub.models import ResourceRecommendation

recs = ResourceRecommendation.objects.all()
count = 0
for r in recs:
    m = r.material
    subj = m.subject if m.subject else 'Engineering'
    title = m.title if m.title else 'Basic Concepts'
    premium_tags = "MIT course OR Stanford lecture OR Neso Academy OR Gate Smashers"
    yt_query = urllib.parse.quote_plus(f"{title} {subj} {premium_tags}")
    req = urllib.request.Request(f"https://www.youtube.com/results?search_query={yt_query}", headers={'User-Agent': 'Mozilla/5.0'})
    try:
        html = urllib.request.urlopen(req).read().decode('utf-8')
        video_ids = re.findall(r'"videoId":"([a-zA-Z0-9_-]{11})"', html)
        if video_ids:
            r.url = f"https://www.youtube.com/watch?v={video_ids[0]}"
            r.save()
            count += 1
            print("Upgraded Quality mapping natively:", r.url)
    except Exception as e:
        pass
print('Successfully overrode', count, 'videos with Ivy-League/Academic weightings!')
