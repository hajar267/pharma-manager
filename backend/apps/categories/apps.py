"""Django app configuration for the Categories app."""

from django.apps import AppConfig


class CategoriesConfig(AppConfig):
    """Configuration for the categories application."""

    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.categories'
    label = 'categories'
    verbose_name = 'Catégories'
