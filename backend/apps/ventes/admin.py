"""
Admin configuration for the Ventes app.

Registers Vente and LigneVente models with inline editing support.
"""

from django.contrib import admin

from apps.ventes.models import LigneVente, Vente


class LigneVenteInline(admin.TabularInline):
    """Inline admin for line items within a sale."""

    model = LigneVente
    extra = 0
    readonly_fields = ('prix_unitaire', 'sous_total')


@admin.register(Vente)
class VenteAdmin(admin.ModelAdmin):
    """Admin interface for managing sales."""

    list_display = ('reference', 'date_vente', 'total_ttc', 'statut')
    list_filter = ('statut',)
    search_fields = ('reference',)
    ordering = ('-date_vente',)
    inlines = [LigneVenteInline]
    readonly_fields = ('reference', 'total_ttc', 'date_vente')
