import os
path = 'f:/Clg OS_P1/templates/academics/timetable.html'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

if "    function resetWarning() {" in text:
    parts = text.split("    function resetWarning() {")
    before = parts[0]
    
    tail = """    function resetWarning() {
        document.getElementById('conflictWarningBox').classList.add('d-none');
        document.getElementById('saveOverlayBtn').classList.remove('d-none');
        document.getElementById('forceSaveBtn').classList.add('d-none');
    }

    function getCookie(name) {
        let cookieValue = null;
        if (document.cookie && document.cookie !== '') {
            const cookies = document.cookie.split(';');
            for (let i = 0; i < cookies.length; i++) {
                const cookie = cookies[i].trim();
                if (cookie.substring(0, name.length + 1) === (name + '=')) {
                    cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                    break;
                }
            }
        }
        return cookieValue;
    }

    function saveOverlay() {
        const form = document.getElementById('overlayForm');
        if(document.getElementById('overlayAction').value !== 'delete' && !form.checkValidity()) {
            form.reportValidity();
            return;
        }
        
        const payload = {
            action: form.action.value,
            overlay_id: form.overlay_id.value,
            force_save: form.force_save.value === 'true',
            timetable_id: '{{ active_timetable.id }}',
            x_percent: parseFloat(form.x_percent.value || 0),
            y_percent: parseFloat(form.y_percent.value || 0),
            
            day_of_week: form.day_of_week.value,
            start_time: form.start_time.value,
            end_time: form.end_time.value,
            new_subject: form.new_subject.value,
            new_faculty: form.new_faculty.value,
            new_room: form.new_room.value,
            
            original_subject: form.original_subject.value,
            original_faculty: form.original_faculty.value,
            original_room: form.original_room.value,
            original_day_of_week: form.original_day_of_week.value,
            original_start_time: form.original_start_time.value,
            original_end_time: form.original_end_time.value
        };

        fetch("{% url 'overlay_edit' %}", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                "X-CSRFToken": getCookie('csrftoken')
            },
            body: JSON.stringify(payload)
        })
        .then(r => r.json())
        .then(data => {
            if(data.status === 'success') {
                window.location.reload();
            } else if (data.status === 'warning') {
                document.getElementById('conflictWarningMessage').innerText = data.message;
                document.getElementById('conflictWarningBox').classList.remove('d-none');
                document.getElementById('saveOverlayBtn').classList.add('d-none');
                document.getElementById('forceSaveBtn').classList.remove('d-none');
            } else {
                alert(data.message);
            }
        });
    }
</script>
{% endif %}

<script>
    function toggleFullscreen() {
        let doc = window.document;
        let docEl = doc.documentElement;
        if (!doc.fullscreenElement && !doc.mozFullScreenElement && !doc.webkitFullscreenElement && !doc.msFullscreenElement) {
            if (docEl.requestFullscreen) docEl.requestFullscreen();
            else if (docEl.msRequestFullscreen) docEl.msRequestFullscreen();
            else if (docEl.mozRequestFullScreen) docEl.mozRequestFullScreen();
            else if (docEl.webkitRequestFullscreen) docEl.webkitRequestFullscreen(Element.ALLOW_KEYBOARD_INPUT);
        } else {
            if (doc.exitFullscreen) doc.exitFullscreen();
            else if (doc.msExitFullscreen) doc.msExitFullscreen();
            else if (doc.mozCancelFullScreen) doc.mozCancelFullScreen();
            else if (doc.webkitExitFullscreen) doc.webkitExitFullscreen();
        }
    }
</script>
{% endblock %}
"""
    with open(path, 'w', encoding='utf-8') as f:
        f.write(before + tail)
    print("Fixed template missing tail tags!")
else:
    print("resetWarning not found!")
