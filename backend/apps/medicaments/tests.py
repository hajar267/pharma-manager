"""
Tests for the Medicaments app.

TDD RED phase: these tests define the expected behavior
for the Medicament model, CRUD API, validations, and soft delete.
"""

from datetime import date, timedelta
from decimal import Decimal

from django.test import TestCase
from rest_framework import status
from rest_framework.test import APITestCase

from apps.categories.models import Categorie


class MedicamentModelTest(TestCase):
    """Tests for the Medicament model."""

    def setUp(self):
        """Create a category for medicament tests."""
        self.categorie = Categorie.objects.create(
            nom='Antibiotique',
            description='Médicaments antibiotiques'
        )

    def test_create_medicament(self):
        """Creating a Medicament with all fields stores correctly."""
        from apps.medicaments.models import Medicament

        medicament = Medicament.objects.create(
            nom='Amoxicilline',
            dci='Amoxicilline',
            categorie=self.categorie,
            forme='comprime',
            dosage='500mg',
            prix_achat=Decimal('10.00'),
            prix_vente=Decimal('15.00'),
            stock_actuel=100,
            stock_minimum=10,
            date_expiration=date.today() + timedelta(days=365),
            ordonnance_requise=True,
        )
        self.assertEqual(medicament.nom, 'Amoxicilline')
        self.assertEqual(medicament.categorie, self.categorie)
        self.assertEqual(str(medicament), 'Amoxicilline (500mg)')
        self.assertIsNotNone(medicament.date_creation)
        self.assertTrue(medicament.est_actif)

    def test_est_en_alerte_property_true(self):
        """est_en_alerte returns True when stock_actuel <= stock_minimum."""
        from apps.medicaments.models import Medicament

        medicament = Medicament.objects.create(
            nom='Paracetamol',
            categorie=self.categorie,
            forme='comprime',
            dosage='500mg',
            prix_achat=Decimal('5.00'),
            prix_vente=Decimal('8.00'),
            stock_actuel=5,
            stock_minimum=10,
            date_expiration=date.today() + timedelta(days=365),
        )
        self.assertTrue(medicament.est_en_alerte)

    def test_est_en_alerte_property_false(self):
        """est_en_alerte returns False when stock_actuel > stock_minimum."""
        from apps.medicaments.models import Medicament

        medicament = Medicament.objects.create(
            nom='Ibuprofene',
            categorie=self.categorie,
            forme='comprime',
            dosage='400mg',
            prix_achat=Decimal('6.00'),
            prix_vente=Decimal('10.00'),
            stock_actuel=50,
            stock_minimum=10,
            date_expiration=date.today() + timedelta(days=365),
        )
        self.assertFalse(medicament.est_en_alerte)


class MedicamentAPITest(APITestCase):
    """Tests for the Medicament CRUD API endpoints."""

    def setUp(self):
        """Create a category and sample medicaments for API tests."""
        self.categorie = Categorie.objects.create(
            nom='Antibiotique',
            description='Médicaments antibiotiques'
        )
        from apps.medicaments.models import Medicament

        self.medicament_active = Medicament.objects.create(
            nom='Amoxicilline',
            dci='Amoxicilline',
            categorie=self.categorie,
            forme='comprime',
            dosage='500mg',
            prix_achat=Decimal('10.00'),
            prix_vente=Decimal('15.00'),
            stock_actuel=100,
            stock_minimum=10,
            date_expiration=date.today() + timedelta(days=365),
            ordonnance_requise=True,
        )
        self.medicament_inactive = Medicament.objects.create(
            nom='Ancien Medicament',
            categorie=self.categorie,
            forme='sirop',
            dosage='250mg/5ml',
            prix_achat=Decimal('20.00'),
            prix_vente=Decimal('30.00'),
            stock_actuel=0,
            stock_minimum=5,
            date_expiration=date.today() + timedelta(days=30),
            est_actif=False,
        )

    def test_list_medicaments_active_only(self):
        """GET /api/v1/medicaments/ returns only est_actif=True records."""
        response = self.client.get('/api/v1/medicaments/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 1)
        self.assertEqual(
            response.data['results'][0]['nom'], 'Amoxicilline'
        )

    def test_create_medicament_api(self):
        """POST /api/v1/medicaments/ with valid data returns 201."""
        data = {
            'nom': 'Doliprane',
            'dci': 'Paracetamol',
            'categorie': self.categorie.id,
            'forme': 'comprime',
            'dosage': '1000mg',
            'prix_achat': '5.00',
            'prix_vente': '8.50',
            'stock_actuel': 200,
            'stock_minimum': 20,
            'date_expiration': (date.today() + timedelta(days=365)).isoformat(),
            'ordonnance_requise': False,
        }
        response = self.client.post('/api/v1/medicaments/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['nom'], 'Doliprane')

    def test_detail_medicament(self):
        """GET /api/v1/medicaments/{id}/ returns full detail with 200."""
        response = self.client.get(
            f'/api/v1/medicaments/{self.medicament_active.id}/'
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['nom'], 'Amoxicilline')
        self.assertIn('est_en_alerte', response.data)

    def test_update_medicament_api(self):
        """PATCH /api/v1/medicaments/{id}/ updates fields and returns 200."""
        data = {'stock_actuel': 150}
        response = self.client.patch(
            f'/api/v1/medicaments/{self.medicament_active.id}/',
            data,
            format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['stock_actuel'], 150)

    def test_soft_delete_medicament(self):
        """DELETE /api/v1/medicaments/{id}/ sets est_actif=False, returns 204."""
        from apps.medicaments.models import Medicament

        response = self.client.delete(
            f'/api/v1/medicaments/{self.medicament_active.id}/'
        )
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
        self.medicament_active.refresh_from_db()
        self.assertFalse(self.medicament_active.est_actif)
        # Should no longer appear in list
        list_response = self.client.get('/api/v1/medicaments/')
        self.assertEqual(list_response.data['count'], 0)

    def test_prix_vente_gte_prix_achat_validation(self):
        """POST with prix_vente < prix_achat returns 400."""
        data = {
            'nom': 'MedInvalide',
            'categorie': self.categorie.id,
            'forme': 'comprime',
            'dosage': '100mg',
            'prix_achat': '100.00',
            'prix_vente': '50.00',
            'stock_actuel': 10,
            'stock_minimum': 5,
            'date_expiration': (date.today() + timedelta(days=365)).isoformat(),
        }
        response = self.client.post('/api/v1/medicaments/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)

    def test_date_expiration_must_be_future(self):
        """POST with past date_expiration returns 400."""
        data = {
            'nom': 'MedExpire',
            'categorie': self.categorie.id,
            'forme': 'comprime',
            'dosage': '100mg',
            'prix_achat': '10.00',
            'prix_vente': '15.00',
            'stock_actuel': 10,
            'stock_minimum': 5,
            'date_expiration': (date.today() - timedelta(days=30)).isoformat(),
        }
        response = self.client.post('/api/v1/medicaments/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
