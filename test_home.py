import os, django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'clgos.settings')
django.setup()
from django.template.loader import render_to_string
from django.test import RequestFactory, Client
from django.contrib.auth.models import User

# Use the full client to mimic EXACTLY what the user sees
c = Client(SERVER_NAME='127.0.0.1')
u = User.objects.order_by('-id').first()
c.force_login(u)

response = c.get('/dashboard/')
if response.status_code == 200:
    print("SUCCESS HTTP 200, length:", len(response.content))
else:
    print(f"ERROR HTTP {response.status_code}")
    # Extract just the traceback or relevant message
    import re
    match = re.search(r'Exception Value:(.*?)</pre>', response.content.decode('utf-8', errors='ignore'), re.DOTALL)
    if match:
         print("NATIVE ERROR:", match.group(1).strip())
    else:
         body = response.content.decode('utf-8', errors='ignore')
         # strip away html
         body = re.sub(r'<[^>]*>', ' ', body)
         print(body[:2000])
