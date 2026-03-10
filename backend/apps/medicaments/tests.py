"""
Tests for the Medicaments app.

Covers Medicament model constraints, the CRUD API, advanced filtering
(by categorie, forme, ordonnance_requise, price range, search, ordering),
soft delete, stock alert detection, CSV export, and authentication enforcement.
"""

from datetime import date, timedelta
from decimal import Decimal

from django.contrib.auth import get_user_model
from django.test import TestCase
from rest_framework import status
from rest_framework.test import APITestCase

from apps.categories.models import Categorie

User = get_user_model()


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
        # Authenticate as a test user
        self.user = User.objects.create_user(username='testuser', password='testpass123')
        self.client.force_authenticate(user=self.user)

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


class MedicamentAlertesTest(APITestCase):
    """Tests for the low stock alert endpoint."""

    def setUp(self):
        """Create medicaments with varying stock levels."""
        # Authenticate as a test user
        self.user = User.objects.create_user(username='alertuser', password='testpass123')
        self.client.force_authenticate(user=self.user)

        self.categorie = Categorie.objects.create(nom='Antalgique')
        from apps.medicaments.models import Medicament

        self.med_low_stock = Medicament.objects.create(
            nom='Doliprane',
            categorie=self.categorie,
            forme='comprime',
            dosage='500mg',
            prix_achat=Decimal('3.00'),
            prix_vente=Decimal('5.00'),
            stock_actuel=3,
            stock_minimum=10,
            date_expiration=date.today() + timedelta(days=365),
        )
        self.med_ok_stock = Medicament.objects.create(
            nom='Ibuprofene',
            categorie=self.categorie,
            forme='comprime',
            dosage='400mg',
            prix_achat=Decimal('4.00'),
            prix_vente=Decimal('7.00'),
            stock_actuel=50,
            stock_minimum=10,
            date_expiration=date.today() + timedelta(days=365),
        )
        self.med_inactive_low = Medicament.objects.create(
            nom='AncienMed',
            categorie=self.categorie,
            forme='sirop',
            dosage='100mg/5ml',
            prix_achat=Decimal('10.00'),
            prix_vente=Decimal('15.00'),
            stock_actuel=2,
            stock_minimum=10,
            date_expiration=date.today() + timedelta(days=365),
            est_actif=False,
        )

    def test_alertes_returns_low_stock_only(self):
        """GET /api/v1/medicaments/alertes/ returns only items where
        stock_actuel <= stock_minimum."""
        response = self.client.get('/api/v1/medicaments/alertes/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        noms = [m['nom'] for m in response.data['results']]
        self.assertIn('Doliprane', noms)
        self.assertNotIn('Ibuprofene', noms)

    def test_alertes_excludes_inactive(self):
        """GET /api/v1/medicaments/alertes/ excludes est_actif=False."""
        response = self.client.get('/api/v1/medicaments/alertes/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        noms = [m['nom'] for m in response.data['results']]
        self.assertNotIn('AncienMed', noms)


class MedicamentFilterTest(APITestCase):
    """
    RED phase: Tests for django-filter filtering on Medicament endpoints.

    These tests will FAIL until MedicamentFilter is implemented in filters.py
    and wired up in the viewset (Commit 17 GREEN).
    """

    def setUp(self):
        """Create varied medicaments to test filter parameters."""
        self.user = User.objects.create_user(username='filteruser', password='testpass123')
        self.client.force_authenticate(user=self.user)

        from apps.medicaments.models import Medicament

        self.cat_antibio = Categorie.objects.create(nom='Antibiotique')
        self.cat_antalgique = Categorie.objects.create(nom='Antalgique')

        self.med1 = Medicament.objects.create(
            nom='Amoxicilline',
            dci='Amoxicilline',
            categorie=self.cat_antibio,
            forme='comprime',
            dosage='500mg',
            prix_achat=Decimal('10.00'),
            prix_vente=Decimal('15.00'),
            stock_actuel=100,
            stock_minimum=10,
            date_expiration=date.today() + timedelta(days=365),
            ordonnance_requise=True,
        )
        self.med2 = Medicament.objects.create(
            nom='Doliprane',
            dci='Paracetamol',
            categorie=self.cat_antalgique,
            forme='sirop',
            dosage='500mg/5ml',
            prix_achat=Decimal('5.00'),
            prix_vente=Decimal('8.00'),
            stock_actuel=50,
            stock_minimum=10,
            date_expiration=date.today() + timedelta(days=365),
            ordonnance_requise=False,
        )
        self.med3 = Medicament.objects.create(
            nom='Ibuprofene',
            dci='Ibuprofene',
            categorie=self.cat_antalgique,
            forme='comprime',
            dosage='400mg',
            prix_achat=Decimal('8.00'),
            prix_vente=Decimal('12.00'),
            stock_actuel=30,
            stock_minimum=10,
            date_expiration=date.today() + timedelta(days=365),
            ordonnance_requise=False,
        )

    def test_filter_by_categorie(self):
        """GET /api/v1/medicaments/?categorie={id} returns only that category."""
        response = self.client.get(
            f'/api/v1/medicaments/?categorie={self.cat_antibio.id}'
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 1)
        self.assertEqual(response.data['results'][0]['nom'], 'Amoxicilline')

    def test_filter_by_forme(self):
        """GET /api/v1/medicaments/?forme=sirop returns only sirops."""
        response = self.client.get('/api/v1/medicaments/?forme=sirop')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 1)
        self.assertEqual(response.data['results'][0]['nom'], 'Doliprane')

    def test_filter_by_ordonnance_requise(self):
        """GET /api/v1/medicaments/?ordonnance_requise=true returns only those."""
        response = self.client.get('/api/v1/medicaments/?ordonnance_requise=true')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 1)
        self.assertEqual(response.data['results'][0]['nom'], 'Amoxicilline')

    def test_search_by_nom(self):
        """GET /api/v1/medicaments/?search=doli returns matching medicaments."""
        response = self.client.get('/api/v1/medicaments/?search=doli')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        noms = [m['nom'] for m in response.data['results']]
        self.assertIn('Doliprane', noms)
        self.assertNotIn('Amoxicilline', noms)

    def test_filter_prix_vente_max(self):
        """GET /api/v1/medicaments/?prix_vente_max=10 returns meds below price."""
        response = self.client.get('/api/v1/medicaments/?prix_vente_max=10')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 1)
        self.assertEqual(response.data['results'][0]['nom'], 'Doliprane')


class CustomPaginationTest(APITestCase):
    """
    RED phase: Tests for custom pagination metadata.

    Standard DRF pagination returns {count, next, previous, results}.
    Custom pagination should also include: total_pages, current_page,
    has_next, has_previous.

    These tests will FAIL until PharmaPagination is implemented in
    core/pagination.py and set as DEFAULT_PAGINATION_CLASS (Commit 17 GREEN).
    """

    def setUp(self):
        """Create enough medicaments to trigger multi-page results."""
        self.user = User.objects.create_user(username='pageuser', password='testpass123')
        self.client.force_authenticate(user=self.user)

        from apps.medicaments.models import Medicament

        cat = Categorie.objects.create(nom='TestCat')
        for i in range(15):
            Medicament.objects.create(
                nom=f'Med{i:02d}',
                categorie=cat,
                forme='comprime',
                dosage='100mg',
                prix_achat=Decimal('5.00'),
                prix_vente=Decimal('8.00'),
                stock_actuel=100,
                stock_minimum=10,
                date_expiration=date.today() + timedelta(days=365),
            )

    def test_pagination_includes_total_pages(self):
        """GET /api/v1/medicaments/ response includes total_pages in metadata."""
        response = self.client.get('/api/v1/medicaments/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('total_pages', response.data)

    def test_pagination_includes_current_page(self):
        """GET /api/v1/medicaments/ response includes current_page in metadata."""
        response = self.client.get('/api/v1/medicaments/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('current_page', response.data)

    def test_pagination_page_size_respected(self):
        """Page size of 10 returns 10 results on page 1 of 15."""
        response = self.client.get('/api/v1/medicaments/?page=1')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data['results']), 10)
        self.assertEqual(response.data['count'], 15)
        self.assertEqual(response.data['total_pages'], 2)

    def test_pagination_second_page(self):
        """Page 2 returns remaining 5 records."""
        response = self.client.get('/api/v1/medicaments/?page=2')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(len(response.data['results']), 5)


class MedicamentCSVExportTest(APITestCase):
    """
    RED phase: Tests for CSV export of medicaments.

    GET /api/v1/medicaments/export/ should return a CSV file
    with Content-Type text/csv and all active medicaments.

    These tests will FAIL until the export action is implemented (Commit 17 GREEN).
    """

    def setUp(self):
        """Create sample medicaments for export."""
        self.user = User.objects.create_user(username='exportuser', password='testpass123')
        self.client.force_authenticate(user=self.user)

        from apps.medicaments.models import Medicament

        cat = Categorie.objects.create(nom='Export Cat')
        self.med1 = Medicament.objects.create(
            nom='Paracetamol Export',
            categorie=cat,
            forme='comprime',
            dosage='500mg',
            prix_achat=Decimal('3.00'),
            prix_vente=Decimal('5.00'),
            stock_actuel=100,
            stock_minimum=10,
            date_expiration=date.today() + timedelta(days=365),
        )
        self.med_inactive = Medicament.objects.create(
            nom='Inactive Export',
            categorie=cat,
            forme='sirop',
            dosage='250mg/5ml',
            prix_achat=Decimal('10.00'),
            prix_vente=Decimal('15.00'),
            stock_actuel=0,
            stock_minimum=5,
            date_expiration=date.today() + timedelta(days=365),
            est_actif=False,
        )

    def test_csv_export_returns_200_with_csv_content_type(self):
        """GET /api/v1/medicaments/export/ returns 200 with text/csv content type."""
        response = self.client.get('/api/v1/medicaments/export/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('text/csv', response.get('Content-Type', ''))

    def test_csv_export_has_correct_headers(self):
        """CSV export response contains header row with expected column names."""
        response = self.client.get('/api/v1/medicaments/export/')
        content = response.content.decode('utf-8')
        self.assertIn('nom', content)
        self.assertIn('stock_actuel', content)
        self.assertIn('prix_vente', content)

    def test_csv_export_includes_active_medicaments(self):
        """CSV export includes active medicaments."""
        response = self.client.get('/api/v1/medicaments/export/')
        content = response.content.decode('utf-8')
        self.assertIn('Paracetamol Export', content)

    def test_csv_export_excludes_inactive_medicaments(self):
        """CSV export excludes inactive (soft-deleted) medicaments."""
        response = self.client.get('/api/v1/medicaments/export/')
        content = response.content.decode('utf-8')
        self.assertNotIn('Inactive Export', content)

    def test_csv_export_content_disposition_header(self):
        """CSV export response has Content-Disposition: attachment header."""
        response = self.client.get('/api/v1/medicaments/export/')
        disposition = response.get('Content-Disposition', '')
        self.assertIn('attachment', disposition)
        self.assertIn('.csv', disposition)
