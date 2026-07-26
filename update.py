import os

def update_calendar():
    filepath = 'f:/Clg OS_P1/templates/academics/calendar.html'
    with open(filepath, 'r', encoding='utf-8') as f: content = f.read()

    # Toolbar replacement
    old_toolbar = '''            <div class="btn-group shadow-sm">
                <button class="btn btn-light border py-2 px-3"><i class="bi bi-zoom-out fs-5"></i></button>
                <button class="btn btn-light border py-2 px-3"><i class="bi bi-zoom-in fs-5"></i></button>
                <button class="btn btn-light border py-2 px-3"><i class="bi bi-arrows-expand fs-5"></i></button>
            </div>
            <div>
                <a href="{{ calendar.calendar_pdf.url }}" target="_blank" class="btn btn-dark rounded-circle me-2 shadow" style="width: 48px; height: 48px; display: inline-flex; align-items: center; justify-content: center;"><i class="bi bi-box-arrow-up-right fs-5"></i></a>
            </div>'''
    
    new_toolbar = '''            <div class="btn-group shadow-sm pe-3">
                <button id="zoomOutBtn" class="btn btn-light border py-2 px-3" title="Zoom Out"><i class="bi bi-zoom-out fs-5"></i></button>
                <button id="zoomInBtn" class="btn btn-light border py-2 px-3" title="Zoom In"><i class="bi bi-zoom-in fs-5"></i></button>
                <button id="fullScreenBtn" class="btn btn-light border py-2 px-3" title="Fullscreen"><i class="bi bi-fullscreen fs-5"></i></button>
                <button id="printBtn" class="btn btn-light border py-2 px-3" title="Print PDF"><i class="bi bi-printer fs-5"></i></button>
            </div>
            <div>
                <a href="{{ calendar.calendar_pdf.url }}" download class="btn btn-dark rounded-circle shadow" style="width: 48px; height: 48px; display: inline-flex; align-items: center; justify-content: center;" title="Download Original PDF"><i class="bi bi-download fs-5"></i></a>
            </div>'''
    
    content = content.replace(old_toolbar, new_toolbar)
    
    # Timeline loop replacement
    old_timeline = '''                    {% for exam in stats.exam_timeline %}
                        <div class="timeline-node mx-1 px-1">{{ exam.date|date:"M j" }}</div>
                        {% if not forloop.last %}
                        <div class="timeline-connector d-none d-md-block">
                            <div class="timeline-label shadow-sm border rounded">Phase</div>
                            <div class="timeline-fill" data-fill="100"></div>
                        </div>
                        {% endif %}
                    {% empty %}'''
                    
    new_timeline = '''                    {% for exam in stats.exam_timeline %}
                        <div class="d-flex flex-column align-items-center position-relative">
                            <div class="timeline-label shadow-sm border rounded {% if exam.status == 'Completed' %}bg-light text-muted{% else %}bg-primary text-white{% endif %}" style="top: -40px; z-index: 5; font-size: 0.75rem;">
                                {{ exam.name|truncatechars:18 }}
                            </div>
                            <div class="timeline-node mx-1 px-1 {% if exam.status == 'Completed' %}border-secondary text-secondary{% endif %}" style="width: 65px; height: 65px;" title="{{ exam.name }}">
                                {{ exam.date|date:"M j" }}
                            </div>
                            <div class="mt-2 fw-bold text-center" style="font-size: 0.8rem; color: {% if exam.status == 'Completed' %}#94a3b8{% elif exam.status == 'Pending' %}#2563eb{% else %}#ef4444{% endif %}; line-height: 1.1;">
                                {{ exam.status }}
                            </div>
                        </div>
                        
                        {% if not forloop.last %}
                        <div class="timeline-connector d-none d-md-block" style="margin-left: -5px; margin-right: -5px; margin-top: -20px;">
                            <div class="timeline-fill" data-fill="{% if exam.status == 'Completed' %}100{% else %}50{% endif %}" {% if exam.status == 'Completed' %}style="background: #cbd5e1;"{% endif %}></div>
                        </div>
                        {% endif %}
                    {% empty %}'''
                    
    content = content.replace(old_timeline, new_timeline)
    
    # Javascript replacement
    old_js = '''            page.render({canvasContext: context, viewport: viewport}).promise.then(() => {
                document.getElementById('pdfSkeleton').style.display = 'none';
                canvas.style.display = 'block';
                setTimeout(() => { canvas.style.opacity = '1'; }, 50);
            });'''
            
    new_js = '''            let currentPdfPage = page;
            let pdfContext = context;
            
            page.render({canvasContext: context, viewport: viewport}).promise.then(() => {
                document.getElementById('pdfSkeleton').style.display = 'none';
                canvas.style.display = 'block';
                setTimeout(() => { canvas.style.opacity = '1'; }, 50);
                
                // Mount Toolbar Handlers dynamically
                let currentScale = 1.5;
                const reRenderPage = () => {
                    const newViewport = currentPdfPage.getViewport({ scale: currentScale });
                    canvas.height = newViewport.height;
                    canvas.width = newViewport.width;
                    currentPdfPage.render({canvasContext: pdfContext, viewport: newViewport});
                };

                document.getElementById('zoomInBtn').addEventListener('click', () => { currentScale += 0.25; reRenderPage(); });
                document.getElementById('zoomOutBtn').addEventListener('click', () => { if(currentScale > 0.5) { currentScale -= 0.25; reRenderPage(); }});
                document.getElementById('fullScreenBtn').addEventListener('click', () => {
                    const shell = document.querySelector('.pdf-viewer-shell');
                    if (shell.requestFullscreen) { shell.requestFullscreen(); }
                });
                document.getElementById('printBtn').addEventListener('click', () => {
                    const frame = document.createElement('iframe');
                    frame.style.display = 'none';
                    frame.src = pdfUrl;
                    document.body.appendChild(frame);
                    frame.onload = function() {
                        frame.contentWindow.focus();
                        frame.contentWindow.print();
                    };
                });
            });'''
            
    content = content.replace(old_js, new_js)
    
    # Status insertion in title
    target_title = '''<h4 class="text-dark fw-bold mb-0">{% if calendar.semester %}{{ calendar.semester }}{% else %}Semester Schedule{% endif %}</h4>'''
    meta_info = '''<h4 class="text-dark fw-bold mb-0">{% if calendar.semester %}{{ calendar.semester }}{% else %}Semester Schedule{% endif %}</h4>
            </div>
            <div class="d-flex align-items-center ms-4 mt-1">
                <small class="text-muted fw-medium"><i class="bi bi-cloud-arrow-up me-1"></i> Uploaded {{ calendar.uploaded_at|date:"M j, Y" }} by {% if calendar.uploaded_by.first_name %}{{ calendar.uploaded_by.first_name }}{% else %}{{ calendar.uploaded_by.username }}{% endif %}</small>
            '''
    if meta_info not in content:
        content = content.replace(target_title + '\n            </div>', meta_info)
        
    with open(filepath, 'w', encoding='utf-8') as f: f.write(content)
    print('Calendar Fixed')

def update_admin():
    filepath = 'f:/Clg OS_P1/templates/dashboard/admin_dashboard.html'
    with open(filepath, 'r', encoding='utf-8') as f: c = f.read()
    
    old_admin_badge = '''                        <span class="badge bg-light text-dark border shadow-sm"><span
                                class="status-indicator status-error"></span>Not Uploaded</span>'''
    new_admin_badge = '''                        {% if calendar_status == 'Active' %}
                        <span class="badge bg-light text-dark border shadow-sm"><span class="status-indicator status-ok"></span>Active</span>
                        {% else %}
                        <span class="badge bg-light text-dark border shadow-sm"><span class="status-indicator status-error"></span>Not Uploaded</span>
                        {% endif %}'''
    c = c.replace(old_admin_badge, new_admin_badge)
    with open(filepath, 'w', encoding='utf-8') as f: f.write(c)
    print('Admin Fixed')

update_calendar()
update_admin()
