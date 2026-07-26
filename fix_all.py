import os
import re

# 1. Fix admin_dashboard.html
with open('f:/Clg OS_P1/templates/dashboard/admin_dashboard.html', 'r', encoding='utf-8') as f:
    text = f.read()

text = re.sub(r'<h3[^>]*>.*?</h3>', '''<h3 class="fw-bold text-dark mb-1">
    {{ greeting }},
    {% if request.user.first_name %}
        {{ request.user.first_name }}
    {% else %}
        Administrator
    {% endif %}
</h3>''', text, flags=re.DOTALL, count=1)
with open('f:/Clg OS_P1/templates/dashboard/admin_dashboard.html', 'w', encoding='utf-8') as f:
    f.write(text)

# 2. Fix student_dashboard.html
with open('f:/Clg OS_P1/templates/dashboard/student_dashboard.html', 'r', encoding='utf-8') as f:
    text = f.read()

text = re.sub(r'<h2[^>]*>.*?</h2>', '''<h2 class="fw-bold">
    {{ greeting }},
    {% if student %}
        {{ student.student_name }}
    {% else %}
        Student
    {% endif %}
</h2>''', text, flags=re.DOTALL, count=1)
with open('f:/Clg OS_P1/templates/dashboard/student_dashboard.html', 'w', encoding='utf-8') as f:
    f.write(text)

# 3. Fix navbar.html
with open('f:/Clg OS_P1/templates/navbar.html', 'r', encoding='utf-8') as f:
    text = f.read()

nav_pattern = re.compile(r'<ul class="dropdown-menu dropdown-menu-end border-0 shadow mt-2 p-2".*?</ul>', re.DOTALL)
replacement = '''<ul class="dropdown-menu dropdown-menu-end border-0 shadow mt-2 p-2"
    aria-labelledby="profileDropdown"
    style="width: 300px; border-radius: 12px; background: rgba(255, 255, 255, 0.98); backdrop-filter: blur(10px);">
    <li class="px-3 py-2 border-bottom mb-2">
        <div class="d-flex align-items-center mb-2">
            <div class="bg-primary text-white rounded-circle d-flex align-items-center justify-content-center me-3 shadow-sm text-uppercase flex-shrink-0"
                style="width: 48px; height: 48px; font-size: 1.25rem; font-weight: 600;">
                {% if request.user.first_name %}
                    {{ request.user.first_name|slice:":1"|upper }}
                {% else %}
                    {{ request.user.username|slice:":1"|upper }}
                {% endif %}
            </div>
            <div style="line-height: 1.3;" class="overflow-hidden">
                <h6 class="mb-1 fw-bold text-truncate" style="color: var(--dark-bg);">
                    {% if request.user.first_name %}
                        {{ request.user.first_name|title }} {{ request.user.last_name|title }}
                    {% else %}
                        {{ request.user.username }}
                    {% endif %}
                </h6>
                {% if request.user.is_staff or request.user.is_superuser %}
                    <small class="text-muted d-block text-truncate" style="font-size: 0.8rem;">
                        Administrator
                    </small>
                {% else %}
                    {% for group in request.user.groups.all %}
                        {% if group.name == 'Student' %}
                            <small class="text-muted d-block text-truncate" style="font-size: 0.8rem;">
                                {{ request.user.username }}
                            </small>
                            <small class="text-primary d-block fw-medium" style="font-size: 0.75rem;">
                                Student
                            </small>
                        {% elif group.name == 'Visitor' %}
                            <small class="text-primary d-block fw-medium" style="font-size: 0.75rem;">
                                Visitor
                            </small>
                        {% endif %}
                    {% empty %}
                        <small class="text-muted d-block text-truncate" style="font-size: 0.8rem;">
                            {{ request.user.username }}
                        </small>
                        <small class="text-primary d-block fw-medium" style="font-size: 0.75rem;">
                            Student
                        </small>
                    {% endfor %}
                {% endif %}
            </div>
        </div>
    </li>
    <li>
        <a class="dropdown-item rounded-3 py-2 text-muted fw-medium transition-colors" href="{% url 'os_placeholder' 'my_profile' %}">
            <i class="bi bi-person me-2"></i> My Profile
        </a>
    </li>
    <li>
        <a class="dropdown-item rounded-3 py-2 text-muted fw-medium transition-colors" href="{% url 'os_placeholder' 'account_settings' %}">
            <i class="bi bi-gear me-2"></i> Settings
        </a>
    </li>
    <li>
        <hr class="dropdown-divider my-2">
    </li>
    <li>
        <a class="dropdown-item rounded-3 py-2 fw-medium transition-colors text-danger hover-bg-danger" href="{% url 'logout' %}">
            <i class="bi bi-box-arrow-right me-2"></i> Logout
        </a>
    </li>
</ul>'''

text = nav_pattern.sub(replacement, text)
with open('f:/Clg OS_P1/templates/navbar.html', 'w', encoding='utf-8') as f:
    f.write(text)

print("Formatting bypass completed on Dashboard and Navbar DOM elements.")
