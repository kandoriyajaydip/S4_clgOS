from django.db import models

class Event(models.Model):
    title = models.CharField(max_length=255)
    description = models.TextField()
    info_pdf = models.FileField(upload_to='events/brochures/', null=True, blank=True)
    registration_link = models.URLField(null=True, blank=True)
    
    event_start_date = models.DateField()
    audition_date = models.DateField(null=True, blank=True)
    submission_start_date = models.DateField()
    submission_end_date = models.DateField()
    
    has_certificate = models.BooleanField(default=False)
    certificate_template = models.FileField(upload_to='events/certificates/', null=True, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return self.title

class EventGalleryImage(models.Model):
    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name='gallery_images')
    image = models.ImageField(upload_to='events/gallery/')
    set_title = models.CharField(max_length=255, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True, null=True)
    
    def __str__(self):
        return f"Image for {self.event.title}"
