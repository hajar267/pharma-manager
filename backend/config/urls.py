"""
Root URL configuration for PharmaManager.

Routes all API endpoints under /api/v1/ and includes the admin interface.
Swagger UI is available at /api/docs/ and ReDoc at /api/redoc/.
"""

from django.contrib import admin
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularRedocView, SpectacularSwaggerView

urlpatterns = [
    path('admin/', admin.site.urls),
    # OpenAPI schema and docs
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
    path('api/redoc/', SpectacularRedocView.as_view(url_name='schema'), name='redoc'),
    # API v1 endpoints
    path('api/v1/', include('apps.categories.urls')),
    path('api/v1/', include('apps.medicaments.urls')),
    path('api/v1/', include('apps.ventes.urls')),
]
