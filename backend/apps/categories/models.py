"""
Models for the Categories app.

Defines the Categorie model used to classify medicaments
into logical groups (e.g. antibiotique, antalgique).
"""

from django.db import models


class Categorie(models.Model):
    """
    Représente une catégorie de médicaments dans la pharmacie.

    Attributs:
        nom (str): Nom unique de la catégorie (ex: Antibiotique).
        description (str): Description optionnelle de la catégorie.
        date_creation (datetime): Horodatage automatique de création.
    """

    nom = models.CharField(
        max_length=100,
        unique=True,
        verbose_name='Nom de la catégorie'
    )
    description = models.TextField(
        blank=True,
        default='',
        verbose_name='Description'
    )
    date_creation = models.DateTimeField(
        auto_now_add=True,
        verbose_name='Date de création'
    )

    class Meta:
        verbose_name = 'Catégorie'
        verbose_name_plural = 'Catégories'
        ordering = ['nom']

    def __str__(self):
        return self.nom
