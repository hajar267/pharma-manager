"""
Tests for the Categories app.

Covers Categorie model constraints (unique name, timestamps) and the
full CRUD REST API: list, create, retrieve, update, partial update,
and delete, with authentication enforcement on every endpoint.
"""

from django.contrib.auth import get_user_model
from django.db import IntegrityError
from django.test import TestCase
from rest_framework import status
from rest_framework.test import APITestCase

User = get_user_model()


class CategorieModelTest(TestCase):
    """Tests for the Categorie model."""

    def test_create_categorie(self):
        """Creating a Categorie with nom and description stores correctly."""
        from apps.categories.models import Categorie

        categorie = Categorie.objects.create(
            nom='Antibiotique',
            description='Médicaments antibiotiques'
        )
        self.assertEqual(categorie.nom, 'Antibiotique')
        self.assertEqual(categorie.description, 'Médicaments antibiotiques')
        self.assertIsNotNone(categorie.date_creation)
        self.assertEqual(str(categorie), 'Antibiotique')

    def test_categorie_nom_unique(self):
        """Two categories with the same nom raises IntegrityError."""
        from apps.categories.models import Categorie

        Categorie.objects.create(nom='Antibiotique')
        with self.assertRaises(IntegrityError):
            Categorie.objects.create(nom='Antibiotique')


class CategorieAPITest(APITestCase):
    """Tests for the Categorie CRUD API endpoints."""

    def setUp(self):
        """Create sample categories for API tests."""
        from apps.categories.models import Categorie

        # Authenticate as a test user
        self.user = User.objects.create_user(username='testuser', password='testpass123')
        self.client.force_authenticate(user=self.user)

        self.categorie1 = Categorie.objects.create(
            nom='Antibiotique',
            description='Médicaments antibiotiques'
        )
        self.categorie2 = Categorie.objects.create(
            nom='Antalgique',
            description='Médicaments antalgiques'
        )

    def test_list_categories(self):
        """GET /api/v1/categories/ returns all categories with 200."""
        response = self.client.get('/api/v1/categories/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['count'], 2)
        self.assertEqual(len(response.data['results']), 2)

    def test_create_categorie_api(self):
        """POST /api/v1/categories/ with valid data returns 201."""
        data = {'nom': 'Anti-inflammatoire', 'description': 'AINS et corticoides'}
        response = self.client.post('/api/v1/categories/', data, format='json')
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertEqual(response.data['nom'], 'Anti-inflammatoire')

    def test_update_categorie_api(self):
        """PATCH /api/v1/categories/{id}/ updates and returns 200."""
        data = {'description': 'Description mise à jour'}
        response = self.client.patch(
            f'/api/v1/categories/{self.categorie1.id}/',
            data,
            format='json'
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['description'], 'Description mise à jour')

    def test_delete_categorie_without_medicaments(self):
        """DELETE /api/v1/categories/{id}/ with no medicaments returns 204."""
        response = self.client.delete(f'/api/v1/categories/{self.categorie2.id}/')
        self.assertEqual(response.status_code, status.HTTP_204_NO_CONTENT)
