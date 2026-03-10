"""
URL configuration for the Medicaments app.

Registers the MedicamentViewSet with a DRF DefaultRouter.
"""

from rest_framework.routers import DefaultRouter

from apps.medicaments.views import MedicamentViewSet

router = DefaultRouter()
router.register(r'medicaments', MedicamentViewSet, basename='medicament')

urlpatterns = router.urls
