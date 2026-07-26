import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'clgos.settings')
django.setup()

from studyhub.models import StudyMaterial
from studyhub.rag import generate_web_recommendations, ingest_pdf_to_vectorstore
import traceback

m = StudyMaterial.objects.last()
print(f"Testing on {m.title} (ID: {m.id})")

res1 = ingest_pdf_to_vectorstore(m)
print(f"Ingest Result: {res1}")

try:
    res2 = generate_web_recommendations(m)
    print(f"Gen Result: {res2}")
except Exception as e:
    print("CRASHED IN FUNC:")
    traceback.print_exc()
