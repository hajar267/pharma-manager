"""
Serializers for the Medicaments app.

Provides serialization, validation, and data transformation
for the Medicament model in API requests and responses.
"""

from datetime import date

from rest_framework import serializers

from apps.medicaments.models import Medicament


class MedicamentSerializer(serializers.ModelSerializer):
    """
    Serializer pour le modèle Medicament.

    Utilisé pour la lecture (list, retrieve) avec des champs calculés
    comme est_en_alerte et categorie_nom.
    """

    est_en_alerte = serializers.BooleanField(read_only=True)
    categorie_nom = serializers.CharField(
        source='categorie.nom',
        read_only=True
    )

    class Meta:
        model = Medicament
        fields = [
            'id', 'nom', 'dci', 'categorie', 'categorie_nom',
            'forme', 'dosage', 'prix_achat', 'prix_vente',
            'stock_actuel', 'stock_minimum', 'date_expiration',
            'ordonnance_requise', 'date_creation', 'est_actif',
            'est_en_alerte',
        ]
        read_only_fields = ['id', 'date_creation', 'est_actif']

    def validate_date_expiration(self, value):
        """Vérifie que la date d'expiration est dans le futur."""
        if value <= date.today():
            raise serializers.ValidationError(
                "La date d'expiration doit être dans le futur."
            )
        return value

    def validate(self, attrs):
        """Vérifie que le prix de vente est supérieur ou égal au prix d'achat."""
        prix_achat = attrs.get('prix_achat', getattr(self.instance, 'prix_achat', None))
        prix_vente = attrs.get('prix_vente', getattr(self.instance, 'prix_vente', None))

        if prix_achat is not None and prix_vente is not None:
            if prix_vente < prix_achat:
                raise serializers.ValidationError({
                    'prix_vente': "Le prix de vente doit être supérieur ou égal au prix d'achat."
                })
        return attrs
