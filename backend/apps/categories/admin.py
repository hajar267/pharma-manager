"""
Admin configuration for the Categories app.

Registers the Categorie model in the Django admin interface.
"""

from django.contrib import admin

from apps.categories.models import Categorie


@admin.register(Categorie)
class CategorieAdmin(admin.ModelAdmin):
    """Admin interface for managing categories."""

    list_display = ('nom', 'description', 'date_creation')
    search_fields = ('nom',)
    ordering = ('nom',)
