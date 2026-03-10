"""
Serializers for the Categories app.

Provides serialization and validation for the Categorie model.
"""

from rest_framework import serializers

from apps.categories.models import Categorie


class CategorieSerializer(serializers.ModelSerializer):
    """
    Serializer pour le modèle Categorie.

    Gère la sérialisation complète des catégories avec validation
    automatique de l'unicité du nom via le modèle.
    """

    class Meta:
        model = Categorie
        fields = ['id', 'nom', 'description', 'date_creation']
        read_only_fields = ['id', 'date_creation']
