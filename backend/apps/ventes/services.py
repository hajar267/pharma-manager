"""
Business logic services for the Ventes app.

Contains sale creation, cancellation, and reference generation logic.
All write operations use transaction.atomic() to ensure data consistency.
"""

from decimal import Decimal

from django.db import transaction
from django.utils import timezone
from rest_framework.exceptions import ValidationError

from apps.ventes.models import LigneVente, Vente


def generate_reference():
    """
    Génère une référence unique pour une vente au format VNT-YYYY-NNNN.

    Doit être appelée à l'intérieur d'un bloc ``transaction.atomic()`` avec
    un verrou sur la table Vente (``select_for_update``) afin d'éviter les
    conditions de course lors de créations simultanées.

    Returns:
        str: Référence unique (ex: VNT-2026-0001).
    """
    year = timezone.now().year
    prefix = f'VNT-{year}-'
    last_vente = (
        Vente.objects.select_for_update()
        .filter(reference__startswith=prefix)
        .order_by('-reference')
        .first()
    )
    if last_vente:
        last_counter = int(last_vente.reference.split('-')[-1])
        counter = last_counter + 1
    else:
        counter = 1
    return f'{prefix}{counter:04d}'


def create_sale(validated_data):
    """
    Crée une vente avec ses lignes et déduit les stocks.

    Opération atomique : si une ligne échoue (stock insuffisant),
    aucune modification n'est persistée.

    Args:
        validated_data (dict): Données validées contenant 'notes' et 'lignes'.
            lignes: list de dict avec 'medicament' et 'quantite'.

    Returns:
        Vente: Instance de la vente créée.

    Raises:
        ValidationError: Si le stock est insuffisant pour un médicament.
    """
    lignes_data = validated_data.pop('lignes')
    notes = validated_data.get('notes', '')

    with transaction.atomic():
        reference = generate_reference()
        vente = Vente.objects.create(
            reference=reference,
            notes=notes,
            statut=Vente.Statut.COMPLETEE,
        )

        total = Decimal('0.00')

        for ligne_data in lignes_data:
            medicament = ligne_data['medicament']
            quantite = ligne_data['quantite']

            # Vérifier le stock disponible
            if medicament.stock_actuel < quantite:
                raise ValidationError(
                    f"Stock insuffisant pour {medicament.nom}. "
                    f"Disponible: {medicament.stock_actuel}, "
                    f"Demandé: {quantite}"
                )

            # Snapshot du prix au moment de la vente
            prix_unitaire = medicament.prix_vente
            sous_total = quantite * prix_unitaire

            LigneVente.objects.create(
                vente=vente,
                medicament=medicament,
                quantite=quantite,
                prix_unitaire=prix_unitaire,
                sous_total=sous_total,
            )

            # Déduire le stock
            medicament.stock_actuel -= quantite
            medicament.save(update_fields=['stock_actuel'])

            total += sous_total

        vente.total_ttc = total
        vente.save(update_fields=['total_ttc'])

    return vente


def cancel_sale(vente):
    """
    Annule une vente et restaure les stocks des médicaments.

    Seules les ventes avec le statut COMPLETEE peuvent être annulées.
    Opération atomique.

    Args:
        vente (Vente): Instance de la vente à annuler.

    Returns:
        Vente: Instance de la vente avec statut ANNULEE.

    Raises:
        ValidationError: Si la vente n'est pas au statut COMPLETEE.
    """
    if vente.statut != Vente.Statut.COMPLETEE:
        raise ValidationError(
            "Seule une vente avec le statut 'Complétée' peut être annulée."
        )

    with transaction.atomic():
        for ligne in vente.lignes.select_related('medicament'):
            ligne.medicament.stock_actuel += ligne.quantite
            ligne.medicament.save(update_fields=['stock_actuel'])

        vente.statut = Vente.Statut.ANNULEE
        vente.save(update_fields=['statut'])

    return vente
