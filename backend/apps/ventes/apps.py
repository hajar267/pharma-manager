"""Django app configuration for the Ventes app."""

from django.apps import AppConfig


class VentesConfig(AppConfig):
    """Configuration for the ventes application."""

    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.ventes'
    label = 'ventes'
    verbose_name = 'Ventes'
