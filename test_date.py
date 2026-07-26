import re

path = 'f:/Clg OS_P1/templates/academics/timetable.html'
with open(path, 'r', encoding='utf-8') as f:
    text = f.read()

# 1. We replace the manual New Day select loop with a highly restricted exact ReadOnly viewer.
old_day_dropdown = """                <div class="col-md-3 mb-3">
                    <label class="form-label fw-bold text-dark small">New Day</label>
                    <select class="form-select" name="day_of_week" required>
                        <option value="0">Monday</option>
                        <option value="1">Tuesday</option>
                        <option value="2">Wednesday</option>
                        <option value="3">Thursday</option>
                        <option value="4">Friday</option>
                        <option value="5">Saturday</option>
                        <option value="6">Sunday</option>
                    </select>
                </div>"""

new_day_readonly = """                <div class="col-md-3 mb-3">
                    <label class="form-label fw-bold text-dark small">New Day</label>
                    <input type="text" class="form-control bg-light fw-bold text-muted" id="displayProxyDay" readonly placeholder="-">
                    <input type="hidden" name="day_of_week" id="hiddenProxyDay">
                </div>"""

if old_day_dropdown in text:
    text = text.replace(old_day_dropdown, new_day_readonly)
else:
    print("Could not find the target dropdown to replace.")

# 2. Add an event listener to dynamically hook the native calculations to the proxy date input instantly!
js_injection = """

<script>
    document.addEventListener("DOMContentLoaded", function() {
        const proxyInput = document.querySelector('input[name="proxy_date"]');
        if (proxyInput) {
            proxyInput.addEventListener('change', function(e) {
                if(!this.value) {
                    document.getElementById('displayProxyDay').value = '';
                    document.getElementById('hiddenProxyDay').value = '';
                    return;
                }
                const d = new Date(this.value);
                const dayStrings = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
                
                // JS getDay() -> 0=Sunday, 1=Monday
                // Django DAY_CHOICES -> 0=Monday, 6=Sunday
                let jsDay = d.getDay();
                let djangoDay = (jsDay === 0) ? 6 : jsDay - 1;
                
                document.getElementById('displayProxyDay').value = dayStrings[jsDay];
                document.getElementById('hiddenProxyDay').value = djangoDay;
                
                // Keep the structural form.day_of_week logic compatible explicitly seamlessly
                form.day_of_week = document.getElementById('hiddenProxyDay');
            });
        }
    });
</script>"""

# Inject this JS just right before the final `</script>` tag (there's only one relevant main script block wrapped in {% if is_timetable_admin %})
# We can inject it gracefully before `function cmdEditFromHistory`
inject_hook = "function cmdEditFromHistory"
if inject_hook in text:
    # also we need to update cmdEditFromHistory to populate the visual string
    inject_script = """    const dayStrings = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    
    // Auto-compute Date bindings natively matching Proxy Date strings conditionally
    const proxyInput = document.querySelector('input[name="proxy_date"]');
    if (proxyInput) {
        proxyInput.addEventListener('change', function(e) {
            if(!this.value) {
                document.getElementById('displayProxyDay').value = '-';
                document.getElementById('hiddenProxyDay').value = '';
                return;
            }
            const d = new Date(this.value);
            const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
            let jsDay = d.getDay();
            let djangoDay = (jsDay === 0) ? 6 : jsDay - 1;
            
            document.getElementById('displayProxyDay').value = days[jsDay];
            document.getElementById('hiddenProxyDay').value = djangoDay;
        });
    }

    """
    
    # We replace form.day_of_week = document.getElementById(...) dynamically inside EditFromHistory
    old_cmd_edit = "        form.day_of_week.value = nDay;"
    new_cmd_edit = """        document.getElementById('hiddenProxyDay').value = nDay;
        if (nDay !== '') document.getElementById('displayProxyDay').value = dayStrings[parseInt(nDay)];
        else document.getElementById('displayProxyDay').value = '-';"""
    
    text = text.replace(old_cmd_edit, new_cmd_edit)
    
    # Prepend the event listener right before the function definitions
    text = text.replace(inject_hook, inject_script + inject_hook)
    
with open(path, 'w', encoding='utf-8') as f:
    f.write(text)

print("Structurally bound the JavaScript day_of_week mapper purely reliant on the explicit Date inputs, avoiding completely any logical collisions.")
