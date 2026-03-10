"""
Test settings for PharmaManager.

Uses SQLite in-memory database for fast test execution
without requiring a PostgreSQL instance.
"""

from config.settings.base import *  # noqa: F401,F403

SECRET_KEY = 'django-insecure-test-secret-key-not-for-production'

DEBUG = True

DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': ':memory:',
    }
}

# Disable password hashing for faster tests
PASSWORD_HASHERS = [
    'django.contrib.auth.hashers.MD5PasswordHasher',
]
