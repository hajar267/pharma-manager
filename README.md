# PharmaManager

Application de gestion de pharmacie — Développé dans le cadre du test technique SMARTHOLOL.

## Stack Technique

- **Backend** : Django 6.x + Django REST Framework 3.x + PostgreSQL
- **Auth** : JWT via `djangorestframework-simplejwt`
- **Docs API** : Swagger UI + ReDoc via `drf-spectacular`
- **Filtres** : `django-filter` + SearchFilter + OrderingFilter
- **Frontend** : React 18 + TypeScript + Vite + TanStack Query (React Query)
- **UI Components** : Lucide React (Icons) + Composants inline avec styles React
- **Conteneurisation** : Docker + Docker Compose

## Démarrage rapide avec Docker

```bash
# 1. Copier les variables d'environnement
cp .env.example .env

# 2. Lancer la base de données et le backend
docker-compose up --build

# 3. Créer un superutilisateur (dans un autre terminal)
docker-compose exec backend python manage.py createsuperuser
```

L'API sera disponible sur `http://localhost:8000` et le frontend sur `http://localhost:80`.

## Démarrage local (sans Docker)

### Backend

```bash
cd backend
python -m venv venv && source venv/bin/activate
pip install -r requirements.txt
cp .env.example .env  # Remplir les valeurs

# Appliquer les migrations
DJANGO_SETTINGS_MODULE=config.settings.local python manage.py migrate

# Charger les données de démonstration
DJANGO_SETTINGS_MODULE=config.settings.local python manage.py loaddata fixtures/categories.json fixtures/medicaments.json

# Créer un superutilisateur
DJANGO_SETTINGS_MODULE=config.settings.local python manage.py createsuperuser

# Démarrer le serveur
DJANGO_SETTINGS_MODULE=config.settings.local python manage.py runserver
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

## Lancer les tests (Backend)

```bash
cd backend
DJANGO_SETTINGS_MODULE=config.settings.test python manage.py test apps core --verbosity=2
```

45 tests — 0 failures.

## Endpoints API

| Méthode | URL | Description |
|---------|-----|-------------|
| POST | `/api/v1/auth/token/` | Obtenir un token JWT |
| POST | `/api/v1/auth/token/refresh/` | Rafraîchir le token JWT |
| GET/POST | `/api/v1/categories/` | Lister / créer des catégories |
| GET/PATCH/DELETE | `/api/v1/categories/{id}/` | Détail / modifier / supprimer |
| GET/POST | `/api/v1/medicaments/` | Lister (filtrable) / créer |
| GET/PATCH/DELETE | `/api/v1/medicaments/{id}/` | Détail / modifier / soft delete |
| GET | `/api/v1/medicaments/alertes/` | Médicaments en alerte de stock |
| GET | `/api/v1/medicaments/export/` | Export CSV |
| GET/POST | `/api/v1/ventes/` | Historique / créer une vente |
| GET | `/api/v1/ventes/{id}/` | Détail d'une vente |
| POST | `/api/v1/ventes/{id}/annuler/` | Annuler une vente |
| GET | `/api/v1/ventes/stats/` | Statistiques du tableau de bord |
| GET | `/api/docs/` | Swagger UI |
| GET | `/api/redoc/` | ReDoc |

## Paramètres de filtre (médicaments)

| Paramètre | Type | Exemple |
|-----------|------|---------|
| `categorie` | integer | `?categorie=1` |
| `forme` | string | `?forme=comprime` |
| `ordonnance_requise` | boolean | `?ordonnance_requise=true` |
| `prix_vente_min` | decimal | `?prix_vente_min=5.00` |
| `prix_vente_max` | decimal | `?prix_vente_max=20.00` |
| `search` | string | `?search=amoxicilline` |
| `ordering` | string | `?ordering=prix_vente` |
| `page` | integer | `?page=2` |
| `page_size` | integer | `?page_size=20` |

