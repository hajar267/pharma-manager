"""
Admin configuration for the Medicaments app.

Registers the Medicament model in the Django admin interface
with list display, filters, and search capabilities.
"""

from django.contrib import admin

from apps.medicaments.models import Medicament


@admin.register(Medicament)
class MedicamentAdmin(admin.ModelAdmin):
    """Admin interface for managing medicaments."""

    list_display = (
        'nom', 'dci', 'categorie', 'forme', 'dosage',
        'prix_vente', 'stock_actuel', 'stock_minimum',
        'date_expiration', 'est_actif',
    )
    list_filter = ('categorie', 'forme', 'ordonnance_requise', 'est_actif')
    search_fields = ('nom', 'dci')
    ordering = ('nom',)
