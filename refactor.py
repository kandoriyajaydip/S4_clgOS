import re
with open(r'f:\Clg OS_P1\templates\academics\attendance_admin.html', 'r+', encoding='utf-8') as f:
    text = f.read()
    text = text.replace('{%block content%}', '{%block content%}\n<!-- Secure CSRF Token for External API bindings -->\n<meta name="csrf-token" content="{{csrf_token}}">')
    text = re.sub(r'<!-- Retaining Javascript deeply inside valid block content seamlessly bridging inheritance -->\s*<script>[\s\S]*?</script>', '<!-- Retaining Javascript deeply inside valid block content seamlessly bridging inheritance -->\n<script src="{% static \'js/attendance_manager.js\' %}"></script>', text)
    f.seek(0)
    f.write(text)
    f.truncate()
print("Refactoring completed natively.")
