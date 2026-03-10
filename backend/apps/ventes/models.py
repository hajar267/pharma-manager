"""
Models for the Ventes app.

Defines the Vente and LigneVente models for tracking pharmacy sales
with automatic reference generation and price snapshots.
"""

from django.db import models


class Vente(models.Model):
    """
    Représente une transaction de vente dans la pharmacie.

    Attributs:
        reference (str): Code unique auto-généré (ex: VNT-2026-0001).
        date_vente (datetime): Date et heure de la transaction.
        total_ttc (Decimal): Montant total calculé à partir des lignes.
        statut (str): État de la vente (EN_COURS, COMPLETEE, ANNULEE).
        notes (str): Remarques optionnelles sur la vente.
    """

    class Statut(models.TextChoices):
        """États possibles d'une vente."""
        EN_COURS = 'EN_COURS', 'En cours'
        COMPLETEE = 'COMPLETEE', 'Complétée'
        ANNULEE = 'ANNULEE', 'Annulée'

    reference = models.CharField(
        max_length=20,
        unique=True,
        verbose_name='Référence'
    )
    date_vente = models.DateTimeField(
        auto_now_add=True,
        verbose_name='Date de vente'
    )
    total_ttc = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        default=0,
        verbose_name='Total TTC'
    )
    statut = models.CharField(
        max_length=20,
        choices=Statut.choices,
        default=Statut.COMPLETEE,
        verbose_name='Statut'
    )
    notes = models.TextField(
        blank=True,
        default='',
        verbose_name='Notes'
    )

    class Meta:
        verbose_name = 'Vente'
        verbose_name_plural = 'Ventes'
        ordering = ['-date_vente']

    def __str__(self):
        return f'{self.reference} — {self.total_ttc} DH'


class LigneVente(models.Model):
    """
    Représente une ligne d'article dans une vente.

    Attributs:
        vente (Vente): Référence vers la vente parente.
        medicament (Medicament): Médicament vendu.
        quantite (int): Quantité vendue.
        prix_unitaire (Decimal): Prix au moment de la vente (snapshot).
        sous_total (Decimal): Montant calculé (quantité × prix_unitaire).

    Note métier:
        Le prix_unitaire est un snapshot du prix de vente du médicament
        au moment de la transaction. Il ne doit PAS être une référence
        dynamique car les prix peuvent évoluer dans le temps.
    """

    vente = models.ForeignKey(
        Vente,
        on_delete=models.CASCADE,
        related_name='lignes',
        verbose_name='Vente'
    )
    medicament = models.ForeignKey(
        'medicaments.Medicament',
        on_delete=models.PROTECT,
        related_name='ligne_ventes',
        verbose_name='Médicament'
    )
    quantite = models.PositiveIntegerField(
        verbose_name='Quantité'
    )
    prix_unitaire = models.DecimalField(
        max_digits=10,
        decimal_places=2,
        verbose_name='Prix unitaire'
    )
    sous_total = models.DecimalField(
        max_digits=12,
        decimal_places=2,
        verbose_name='Sous-total'
    )

    class Meta:
        verbose_name = 'Ligne de vente'
        verbose_name_plural = 'Lignes de vente'
        ordering = ['id']

    def __str__(self):
        return f'{self.medicament.nom} × {self.quantite}'
