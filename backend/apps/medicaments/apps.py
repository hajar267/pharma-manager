"""Django app configuration for the Medicaments app."""

from django.apps import AppConfig


class MedicamentsConfig(AppConfig):
    """Configuration for the medicaments application."""

    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.medicaments'
    label = 'medicaments'
    verbose_name = 'Médicaments'
