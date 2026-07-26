import re

path = 'f:/Clg OS_P1/templates/sidebar.html'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

# Fix Dashboard
text = re.sub(
    r'<a href="{% url \'home\' %}".*?class=".*?sidebar-link-item (.*?text-secondary.*?)".*?>',
    '<a href="{% url \'home\' %}" class="list-group-item list-group-item-action border-0 rounded my-1 sidebar-link-item text-secondary {% if request.resolver_match.url_name == \'home\' %}active text-white{% endif %}">',
    text,
    flags=re.DOTALL
)

# Find all collapse sections
sections = re.findall(r'<a href="#([^"]+)" data-bs-toggle="collapse"[^>]*>.*?</a>\s*<div class="collapse[^"]*" id="\1">.*?</div>', text, flags=re.DOTALL)

for menu_id in sections:
    block_pattern = r'(<a href="#' + menu_id + r'" data-bs-toggle="collapse"([^>]*)>.*?</a\s*>\s*<div class="collapse[^"]*" id="' + menu_id + r'">)(.*?)(</div>)'
    block_match = re.search(block_pattern, text, flags=re.DOTALL)
    if not block_match:
        continue
    
    a_tag_and_div_start = block_match.group(1)
    inner_links = block_match.group(3)
    div_end = block_match.group(4)
    
    keywords = []
    urls = re.findall(r'{%\s*url\s+\'([^\']+)\'(?:\s+\'([^\']+)\')?\s*%}', inner_links)
    for u in urls:
        if u[1]:
            keywords.append(u[1])
        else:
            keywords.append(u[0])
            
    if not keywords:
        continue
        
    condition = " or ".join([f"'{kw}' in request.path" for kw in keywords])
    if "calendar_management" in keywords:
        condition += " or 'timetable' in request.path or 'calendar' in request.path or 'attendance' in request.path or 'academics' in request.path"
    
    # Process Parent A Tag
    new_start = a_tag_and_div_start
    if "text-secondary" in new_start:
        new_start = new_start.replace("text-secondary", f"{{% if {condition} %}}active text-white{{% else %}}text-secondary{{% endif %}}")
    elif "active" not in new_start: 
        new_start = re.sub(r'class="([^"]*)"', rf'class="\1 {{% if {condition} %}}active text-white{{% endif %}}"', new_start, count=1)
        
    # Process parent div.collapse
    new_start = re.sub(r'<div class="collapse[^"]*"', f'<div class="collapse {{% if {condition} %}}show{{% endif %}}"', new_start)
    
    # Process inner links
    new_inner_links = inner_links
    for kw in set(keywords):
        # find the anchor containing this keyword
        # we will conditionally add `text-primary fw-bold` if this keyword is in request.path
        # and remove `text-secondary`
        def replacer(m):
            a_tag = m.group(0)
            if "text-secondary" in a_tag:
                return a_tag.replace("text-secondary", f"{{% if '{kw}' in request.path %}}text-primary fw-bold{{% else %}}text-secondary{{% endif %}}")
            return a_tag
            
        new_inner_links = re.sub(rf'<a[^>]*{kw}[^>]*class="[^"]*text-secondary[^"]*"[^>]*>', replacer, new_inner_links)
        
    text = text.replace(block_match.group(0), new_start + new_inner_links + div_end)

with open(path, 'w', encoding='utf-8') as f:
    f.write(text)

print("Active states injected dynamically.")
