"""
URL configuration for clgos project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.0/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from core.views import root_redirect_view
from studyhub import views as studyhub_views

urlpatterns = [
    path('admin/', admin.site.urls),
    path('', root_redirect_view, name='root_dispatch'),
    
    path('api/', include('accounts.api_urls')),
    path('api/dashboard/', include('dashboard.api_urls')),
    path('api/projects/', include('projects.api_urls')),
    path('api/events/', include('events.api_urls')),
    
    # ---------------------------------------------
    # Unified Academics REST Proxy Tunnel Bridge
    # ---------------------------------------------
    path('api/academics/', include('academics.api_urls')),
    
    # Alias route intercepting dead browser cache loops natively
    path('api/studyhub/download/<int:material_id>/', studyhub_views.download_material, name='alias_studyhub_download'),
    # Reactivated Campus REST Architecture
    path('api/campus/', include('campus.api_urls')),

    path('dashboard/', include('dashboard.urls')),
    path('accounts/', include('accounts.urls')),
    path('core/', include('core.urls')),
    path('academics/', include('academics.urls')),
    path('studyhub/', include('studyhub.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
