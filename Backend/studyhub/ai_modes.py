import os
from google import genai
from dotenv import load_dotenv

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
load_dotenv(os.path.join(BASE_DIR, '.env'))
GLOBAL_GEMINI_KEY = os.getenv('GOOGLE_API_KEY')

def query_ai_assistant(student, user_query):
    if not GLOBAL_GEMINI_KEY:
        return "Internal Error: System lacks GOOGLE_API_KEY."
    
    # Compile Student Context
    attendance_context = "No recent attendance snapshots found."
    marks_context = "No internal marks found."
    
    if student:
        from academics.models import AttendanceSnapshot, StudentInternalMark
        recent_snapshot = AttendanceSnapshot.objects.filter(student=student).order_by('-created_at').first()
        if recent_snapshot:
            attendance_context = f"Student {student.student_name} has {recent_snapshot.overall_percentage}% overall attendance in Semester {recent_snapshot.semester}."
        
        marks = StudentInternalMark.objects.filter(student=student).order_by('-created_at')[:5]
        if marks.exists():
            mark_strings = [f"{m.subject} ({m.test_type}): {m.marks_obtained}/{m.maximum_marks}" for m in marks if m.marks_obtained]
            if mark_strings:
                marks_context = f"Recent student marks: " + " | ".join(mark_strings)

    sys_prompt = f"""You are the official ClgOS AI Campus Assistant. 
You guide students about campus systems, attendance logic, OS navigation, and analytics. 
IMPORTANT: The student you are currently talking to is '{student.student_name if student else 'Unknown User'}'.
Database Context: 
- {attendance_context}
- {marks_context}

If the user asks about their marks or attendance, use the exact data provided above. Be extremely concise, polite, and technical. Never hallucinate marks.
"""
    try:
        client = genai.Client(api_key=GLOBAL_GEMINI_KEY, http_options={'api_version': 'v1beta'})
        response = client.models.generate_content(
            model="gemini-flash-latest",
            contents=[sys_prompt, "\n\Student: " + user_query]
        )
        return response.text
    except Exception as e:
        return f"AI Generation Failed: {str(e)}"

def query_ai_study(user_query):
    if not GLOBAL_GEMINI_KEY: return "Error."
    
    sys_prompt = """You are the ClgOS AI Study Helper. 
You act as an extremely accurate web-connected tutor. Answer the student's technical and academic questions with high precision.
Give code examples, math step-by-step logic, or concise definitions. Format strictly in Markdown.
"""
    try:
        client = genai.Client(api_key=GLOBAL_GEMINI_KEY, http_options={'api_version': 'v1beta'})
        response = client.models.generate_content(
            model="gemini-flash-latest",
            contents=[sys_prompt, "\n\Query: " + user_query]
        )
        return response.text
    except Exception as e:
        return f"AI Failed: {str(e)}"

def query_ai_summarizer(material, user_query):
    # Relies on the `rag.py` logic but overrides the prompt explicitly for summarizing.
    from .rag import generate_ai_response, GLOBAL_GEMINI_KEY, get_file_cache, ingest_pdf_to_vectorstore
    if not GLOBAL_GEMINI_KEY: return "Error."
    client = genai.Client(api_key=GLOBAL_GEMINI_KEY, http_options={'api_version': 'v1beta'})
    
    sys_prompt = f"""You are the ClgOS PDF Summarizer. 
Provide a robust, well-formatted, extremely precise SUMMARY of the entire document: "{material.title}".
Format using Markdown headers, bullet points, and highlight key formulas or metrics.
"""
    try:
        f_name = get_file_cache().get(str(material.id))
        if not f_name:
            if ingest_pdf_to_vectorstore(material):
                f_name = get_file_cache().get(str(material.id))
            if not f_name:
                raise ValueError("Document not yet mapped to Cloud Matrix.")
        f = client.files.get(name=f_name)
        response = client.models.generate_content(
            model="gemini-flash-latest",
            contents=[f, sys_prompt, "\n\nQuery: " + user_query]
        )
        return response.text
    except Exception as e:
        return f"Summarization Failed: {str(e)}"

def query_ai_questions(material, user_query):
    from .rag import generate_ai_response, GLOBAL_GEMINI_KEY, get_file_cache, ingest_pdf_to_vectorstore
    if not GLOBAL_GEMINI_KEY: return "Error."
    client = genai.Client(api_key=GLOBAL_GEMINI_KEY, http_options={'api_version': 'v1beta'})
    
    sys_prompt = f"""You are the ClgOS Exam Question Generator. 
Using exactly the content located natively in the document: "{material.title}", generate a list of highly probable university-level exam questions.
Include MCQs, Short Answers, and Long Answers if the context allows. Provide the correct answers securely formatted at the bottom.
"""
    try:
        f_name = get_file_cache().get(str(material.id))
        if not f_name:
            if ingest_pdf_to_vectorstore(material):
                f_name = get_file_cache().get(str(material.id))
            if not f_name:
                raise ValueError("Document not yet mapped to Cloud Matrix.")
        f = client.files.get(name=f_name)
        response = client.models.generate_content(
            model="gemini-flash-latest",
            contents=[f, sys_prompt, "\n\nQuery: " + user_query]
        )
        return response.text
    except Exception as e:
        return f"Question Generation Failed: {str(e)}"
