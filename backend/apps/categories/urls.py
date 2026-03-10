"""
URL configuration for the Categories app.

Registers the CategorieViewSet with a DRF DefaultRouter.
"""

from rest_framework.routers import DefaultRouter

from apps.categories.views import CategorieViewSet

router = DefaultRouter()
router.register(r'categories', CategorieViewSet, basename='categorie')

urlpatterns = router.urls
