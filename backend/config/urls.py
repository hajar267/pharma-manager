"""
Root URL configuration for PharmaManager.

Routes all API endpoints under /api/v1/ and includes the admin interface.
"""

from django.contrib import admin
from django.urls import include, path

urlpatterns = [
    path('admin/', admin.site.urls),
    # API v1 endpoints will be added per-app as they are implemented
]
