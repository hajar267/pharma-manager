"""
Root URL configuration for PharmaManager.

Routes all API endpoints under /api/v1/ and includes the admin interface.
"""

from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path('admin/', admin.site.urls),
    # API v1 endpoints
    path('api/v1/', include('apps.categories.urls')),
    path('api/v1/', include('apps.medicaments.urls')),
    path('api/v1/', include('apps.ventes.urls')),
]
