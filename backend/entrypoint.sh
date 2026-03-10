#!/bin/sh
set -e

echo "==> Waiting for database..."
until python -c "
import os, django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings.local')
django.setup()
from django.db import connection
connection.ensure_connection()
print('DB ready')
" 2>/dev/null; do
  sleep 1
done

echo "==> Running migrations..."
python manage.py migrate --noinput

echo "==> Loading fixtures (skip if already loaded)..."
python manage.py loaddata fixtures/categories.json fixtures/medicaments.json 2>/dev/null || true

echo "==> Creating default superuser if not exists..."
python manage.py shell -c "
from django.contrib.auth import get_user_model
User = get_user_model()
if not User.objects.filter(username='admin').exists():
    User.objects.create_superuser('admin', 'admin@pharma.local', 'admin123')
    print('Superuser created: admin / admin123')
else:
    print('Superuser already exists')
"

echo "==> Starting server..."
exec python manage.py runserver 0.0.0.0:8000
