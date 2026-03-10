# syntax=docker/dockerfile:1
FROM python:3.12-slim

# Prevent Python from writing .pyc files and buffering stdout/stderr
ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

# Install system dependencies required by psycopg2
RUN apt-get update && apt-get install -y --no-install-recommends \
    libpq-dev \
    gcc \
    && rm -rf /var/lib/apt/lists/*

# Install Python dependencies
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

# Copy project source
COPY . .

# Collect static files (non-interactive)
RUN DJANGO_SETTINGS_MODULE=config.settings.local \
    SECRET_KEY=build-only-dummy-key \
    DB_HOST=localhost \
    python manage.py collectstatic --noinput || true

EXPOSE 8000

# Default command: run gunicorn (installed via requirements if present, else dev server)
CMD ["python", "manage.py", "runserver", "0.0.0.0:8000"]
