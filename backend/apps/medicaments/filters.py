"""Filters for the Medicaments app."""

import django_filters

from apps.medicaments.models import Medicament


class MedicamentFilter(django_filters.FilterSet):
    """
    Filterset for the Medicament model.

    Supported query parameters:
    - categorie       : exact match on categorie FK (integer ID)
    - forme           : exact match on forme choice field
    - ordonnance_requise : boolean filter
    - prix_vente_min  : minimum prix_vente (gte)
    - prix_vente_max  : maximum prix_vente (lte)
    """

    prix_vente_min = django_filters.NumberFilter(
        field_name='prix_vente', lookup_expr='gte',
        label='Prix de vente minimum',
    )
    prix_vente_max = django_filters.NumberFilter(
        field_name='prix_vente', lookup_expr='lte',
        label='Prix de vente maximum',
    )

    class Meta:
        model = Medicament
        fields = {
            'categorie': ['exact'],
            'forme': ['exact'],
            'ordonnance_requise': ['exact'],
        }
