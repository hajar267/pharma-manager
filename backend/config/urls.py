"""
Root URL configuration for PharmaManager.

Routes all API endpoints under /api/v1/ and includes the admin interface.
Swagger UI is available at /api/docs/ and ReDoc at /api/redoc/.
JWT token endpoints are at /api/v1/auth/token/ and /api/v1/auth/token/refresh/.
"""

from django.contrib import admin
from django.urls import include, path
from drf_spectacular.views import SpectacularAPIView, SpectacularRedocView, SpectacularSwaggerView
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

urlpatterns = [
    path('admin/', admin.site.urls),
    # OpenAPI schema and docs
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
    path('api/redoc/', SpectacularRedocView.as_view(url_name='schema'), name='redoc'),
    # JWT authentication
    path('api/v1/auth/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/v1/auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    # API v1 endpoints
    path('api/v1/', include('apps.categories.urls')),
    path('api/v1/', include('apps.medicaments.urls')),
    path('api/v1/', include('apps.ventes.urls')),
]
