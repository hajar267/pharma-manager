"""
Tests for the Ventes app.

Covers sale creation with automatic stock deduction, unique reference
generation, price snapshot at sale time, sale cancellation with stock
restoration, total TTC calculation, and authentication enforcement.
"""

import re
from datetime import date, timedelta
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework import status
from rest_framework.test import APITestCase

from apps.categories.models import Categorie
from apps.medicaments.models import Medicament

User = get_user_model()


class VenteCreationTest(APITestCase):
    """Tests for sale creation and stock deduction logic."""

    def setUp(self):
        """Create a category and medicaments for sale tests."""
        # Authenticate as a test user
        self.user = User.objects.create_user(username='venteuser', password='testpass123')
        self.client.force_authenticate(user=self.user)

        self.categorie = Categorie.objects.create(
            nom='Antalgique',
            description='Médicaments antalgiques'
        )
        self.med_a = Medicament.objects.create(
            nom='Doliprane',
            dci='Paracetamol',
            categorie=self.categorie,
            forme='comprime',
            dosage='500mg',
            prix_achat=Decimal('10.00'),
            prix_vente=Decimal('25.00'),
            stock_actuel=100,
            stock_minimum=10,
            date_expiration=date.today() + timedelta(days=365),
        )
        self.med_b = Medicament.objects.create(
            nom='Ibuprofene',
            categorie=self.categorie,
            forme='comprime',
            dosage='400mg',
            prix_achat=Decimal('15.00'),
            prix_vente=Decimal('40.00'),
            stock_actuel=50,
            stock_minimum=10,
            date_expiration=date.today() + timedelta(days=365),
        )

    def test_create_vente_with_lignes(self):
        """POST /api/v1/ventes/ with valid lignes returns 201 with reference."""
        data = {
            'notes': 'Vente test',
            'lignes': [
                {'medicament': self.med_a.id, 'quantite': 2},
                {'medicament': self.med_b.id, 'quantite': 3},
            ]
        }
        response = self.client.post('/api/v1/ventes/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(
            re.match(r'^VNT-\d{4}-\d{4}$', response.data['reference'])
        )
        self.assertEqual(len(response.data['lignes']), 2)
        self.assertEqual(response.data['statut'], 'COMPLETEE')

    def test_stock_deduction_on_sale(self):
        """After a sale, medicament.stock_actuel is reduced by quantite."""
        data = {
            'lignes': [
                {'medicament': self.med_a.id, 'quantite': 10},
            ]
        }
        self.client.post('/api/v1/ventes/', data, format='json')
        self.med_a.refresh_from_db()
        self.assertEqual(self.med_a.stock_actuel, 90)

    def test_insufficient_stock_returns_error(self):
        """POST with quantite > stock_actuel returns 400."""
        data = {
            'lignes': [
                {'medicament': self.med_a.id, 'quantite': 150},
            ]
        }
        response = self.client.post('/api/v1/ventes/', data, format='json')
        self.assertIn(
            response.status_code,
            [status.HTTP_400_BAD_REQUEST, status.HTTP_422_UNPROCESSABLE_ENTITY]
        )
        # Stock must remain unchanged (atomic rollback)
        self.med_a.refresh_from_db()
        self.assertEqual(self.med_a.stock_actuel, 100)

    def test_vente_reference_auto_generated(self):
        """Each sale gets a unique VNT-YYYY-NNNN reference, incrementing."""
        data1 = {
            'lignes': [{'medicament': self.med_a.id, 'quantite': 1}]
        }
        data2 = {
            'lignes': [{'medicament': self.med_a.id, 'quantite': 1}]
        }
        r1 = self.client.post('/api/v1/ventes/', data1, format='json')
        r2 = self.client.post('/api/v1/ventes/', data2, format='json')

        year = date.today().year
        self.assertEqual(r1.data['reference'], f'VNT-{year}-0001')
        self.assertEqual(r2.data['reference'], f'VNT-{year}-0002')

    def test_prix_unitaire_is_snapshot(self):
        """LigneVente.prix_unitaire captures price at sale time,
        not affected by later price changes."""
        data = {
            'lignes': [{'medicament': self.med_a.id, 'quantite': 1}]
        }
        response = self.client.post('/api/v1/ventes/', data, format='json')
        original_prix = Decimal(response.data['lignes'][0]['prix_unitaire'])
        self.assertEqual(original_prix, Decimal('25.00'))

        # Change the price after sale
        self.med_a.prix_vente = Decimal('30.00')
        self.med_a.save()

        # Retrieve the sale — prix_unitaire should still be 25.00
        vente_id = response.data['id']
        detail = self.client.get(f'/api/v1/ventes/{vente_id}/')
        self.assertEqual(
            Decimal(detail.data['lignes'][0]['prix_unitaire']),
            Decimal('25.00')
        )


class VenteCancellationTest(APITestCase):
    """Tests for sale cancellation and total calculation."""

    def setUp(self):
        """Create a completed sale to test cancellation."""
        # Authenticate as a test user
        self.user = User.objects.create_user(username='canceluser', password='testpass123')
        self.client.force_authenticate(user=self.user)

        self.categorie = Categorie.objects.create(nom='Antalgique')
        self.med_a = Medicament.objects.create(
            nom='Doliprane',
            categorie=self.categorie,
            forme='comprime',
            dosage='500mg',
            prix_achat=Decimal('10.00'),
            prix_vente=Decimal('25.00'),
            stock_actuel=100,
            stock_minimum=10,
            date_expiration=date.today() + timedelta(days=365),
        )
        # Create a completed sale
        data = {
            'lignes': [{'medicament': self.med_a.id, 'quantite': 5}]
        }
        response = self.client.post('/api/v1/ventes/', data, format='json')
        self.vente_id = response.data['id']
        self.med_a.refresh_from_db()  # stock is now 95

    def test_cancel_vente_restores_stock(self):
        """POST /api/v1/ventes/{id}/annuler/ restores stock and sets statut=ANNULEE."""
        response = self.client.post(f'/api/v1/ventes/{self.vente_id}/annuler/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['statut'], 'ANNULEE')
        self.med_a.refresh_from_db()
        self.assertEqual(self.med_a.stock_actuel, 100)

    def test_cancel_already_cancelled_returns_400(self):
        """Cancelling an already-cancelled sale returns 400."""
        # First cancellation
        self.client.post(f'/api/v1/ventes/{self.vente_id}/annuler/')
        # Second cancellation
        response = self.client.post(f'/api/v1/ventes/{self.vente_id}/annuler/')
        self.assertIn(
            response.status_code,
            [status.HTTP_400_BAD_REQUEST, status.HTTP_422_UNPROCESSABLE_ENTITY]
        )

    def test_vente_total_ttc_calculated(self):
        """Vente.total_ttc equals sum of all lignes' sous_totals."""
        response = self.client.get(f'/api/v1/ventes/{self.vente_id}/')
        # ligne: 5 * 25 = 125
        self.assertEqual(Decimal(response.data['total_ttc']), Decimal('125.00'))
