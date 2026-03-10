"""
Tests for JWT authentication.

Verifies that:
- Token endpoint returns access + refresh tokens for valid credentials
- Protected endpoints return 401 when unauthenticated
- Protected endpoints return 200 when authenticated with JWT bearer token
"""

from django.contrib.auth import get_user_model
from rest_framework import status
from rest_framework.test import APITestCase

User = get_user_model()


class JWTAuthTest(APITestCase):
    """Tests for JWT token obtain and protected endpoint access."""

    def setUp(self):
        """Create a test user."""
        self.user = User.objects.create_user(
            username='pharmacien',
            password='SecurePass123!',
        )

    def test_obtain_token_with_valid_credentials(self):
        """POST /api/v1/auth/token/ with valid credentials returns tokens."""
        response = self.client.post(
            '/api/v1/auth/token/',
            {'username': 'pharmacien', 'password': 'SecurePass123!'},
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)

    def test_obtain_token_with_invalid_credentials(self):
        """POST /api/v1/auth/token/ with wrong password returns 401."""
        response = self.client.post(
            '/api/v1/auth/token/',
            {'username': 'pharmacien', 'password': 'wrongpassword'},
            format='json',
        )
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_unauthenticated_request_returns_401(self):
        """GET /api/v1/categories/ without token returns 401."""
        response = self.client.get('/api/v1/categories/')
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)

    def test_authenticated_request_with_jwt_returns_200(self):
        """GET /api/v1/categories/ with valid JWT bearer token returns 200."""
        # Obtain token
        token_response = self.client.post(
            '/api/v1/auth/token/',
            {'username': 'pharmacien', 'password': 'SecurePass123!'},
            format='json',
        )
        access_token = token_response.data['access']

        # Use token in Authorization header
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {access_token}')
        response = self.client.get('/api/v1/categories/')
        self.assertEqual(response.status_code, status.HTTP_200_OK)

    def test_refresh_token_returns_new_access_token(self):
        """POST /api/v1/auth/token/refresh/ with valid refresh token returns new access."""
        # Obtain tokens
        token_response = self.client.post(
            '/api/v1/auth/token/',
            {'username': 'pharmacien', 'password': 'SecurePass123!'},
            format='json',
        )
        refresh_token = token_response.data['refresh']

        # Refresh
        refresh_response = self.client.post(
            '/api/v1/auth/token/refresh/',
            {'refresh': refresh_token},
            format='json',
        )
        self.assertEqual(refresh_response.status_code, status.HTTP_200_OK)
        self.assertIn('access', refresh_response.data)
