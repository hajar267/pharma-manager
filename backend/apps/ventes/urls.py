"""
URL configuration for the Ventes app.

Registers the VenteViewSet with a DRF DefaultRouter.
"""

from rest_framework.routers import DefaultRouter

from apps.ventes.views import VenteViewSet

router = DefaultRouter()
router.register(r'ventes', VenteViewSet, basename='vente')

urlpatterns = router.urls
