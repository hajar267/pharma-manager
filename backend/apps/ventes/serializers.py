"""
Serializers for the Ventes app.

Provides serialization for Vente and LigneVente models,
including nested write support for creating sales with line items.
"""

from rest_framework import serializers

from apps.medicaments.models import Medicament
from apps.ventes.models import LigneVente, Vente
from apps.ventes.services import create_sale


class LigneVenteSerializer(serializers.ModelSerializer):
    """
    Serializer pour la lecture des lignes de vente.

    Inclut le nom du médicament pour l'affichage côté frontend.
    """

    medicament_nom = serializers.CharField(
        source='medicament.nom',
        read_only=True
    )

    class Meta:
        model = LigneVente
        fields = [
            'id', 'medicament', 'medicament_nom',
            'quantite', 'prix_unitaire', 'sous_total',
        ]
        read_only_fields = ['id', 'prix_unitaire', 'sous_total']


class LigneVenteCreateSerializer(serializers.Serializer):
    """
    Serializer pour la création de lignes de vente (écriture).

    Accepte uniquement le médicament et la quantité.
    Le prix_unitaire et sous_total sont calculés dans le service layer.
    """

    medicament = serializers.PrimaryKeyRelatedField(
        queryset=Medicament.objects.filter(est_actif=True)
    )
    quantite = serializers.IntegerField(min_value=1)


class VenteSerializer(serializers.ModelSerializer):
    """
    Serializer pour la lecture des ventes.

    Inclut les lignes de vente imbriquées avec détails des médicaments.
    """

    lignes = LigneVenteSerializer(many=True, read_only=True)

    class Meta:
        model = Vente
        fields = [
            'id', 'reference', 'date_vente', 'total_ttc',
            'statut', 'notes', 'lignes',
        ]
        read_only_fields = [
            'id', 'reference', 'date_vente', 'total_ttc', 'statut',
        ]


class VenteCreateSerializer(serializers.Serializer):
    """
    Serializer pour la création d'une vente avec lignes imbriquées.

    Accepte une liste de lignes (médicament + quantité) et des notes
    optionnelles. Délègue la logique métier au service layer.
    """

    notes = serializers.CharField(required=False, default='', allow_blank=True)
    lignes = LigneVenteCreateSerializer(many=True)

    def validate_lignes(self, value):
        """Vérifie qu'au moins une ligne est fournie."""
        if not value:
            raise serializers.ValidationError(
                "Au moins une ligne de vente est requise."
            )
        return value

    def create(self, validated_data):
        """Délègue la création au service layer."""
        return create_sale(validated_data)
