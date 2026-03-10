"""
Views for the Categories app.

Provides a ModelViewSet for full CRUD operations on Categorie.
"""

from rest_framework import viewsets

from apps.categories.models import Categorie
from apps.categories.serializers import CategorieSerializer


class CategorieViewSet(viewsets.ModelViewSet):
    """
    ViewSet pour la gestion des catégories de médicaments.

    Fournit les opérations CRUD complètes :
    - GET    /categories/       → Liste toutes les catégories
    - POST   /categories/       → Crée une nouvelle catégorie
    - GET    /categories/{id}/  → Détail d'une catégorie
    - PUT    /categories/{id}/  → Mise à jour complète
    - PATCH  /categories/{id}/  → Mise à jour partielle
    - DELETE /categories/{id}/  → Suppression
    """

    queryset = Categorie.objects.all()
    serializer_class = CategorieSerializer
