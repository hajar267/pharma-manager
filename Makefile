# ============================================================
#  PharmaManager – Makefile
#  All commands run from the pharma-manager/ directory.
# ============================================================

DC      = docker compose
BACKEND = backend
FRONTEND= frontend
DB      = db

.DEFAULT_GOAL := help

# ── Bootstrap ────────────────────────────────────────────────────

.PHONY: setup
setup: ## First-time setup: copy .env and build images
	@if [ ! -f .env ]; then \
		cp .env.example .env; \
		echo "  Created .env from .env.example — edit it before running 'make run'"; \
	else \
		echo "  .env already exists, skipping copy"; \
	fi
	$(DC) build

# ── Lifecycle ────────────────────────────────────────────────────

.PHONY: run
run: ## Build (if needed) and start all services in the background
	$(DC) up --build -d

.PHONY: start
start: ## Start already-built containers (no rebuild)
	$(DC) up -d

.PHONY: stop
stop: ## Stop running containers (keep volumes)
	$(DC) stop

.PHONY: down
down: ## Stop and remove containers + networks (keep volumes)
	$(DC) down

.PHONY: restart
restart: stop start ## Restart all containers

# ── Logs ─────────────────────────────────────────────────────────

.PHONY: logs
logs: ## Tail logs for all services
	$(DC) logs -f

.PHONY: logs-backend
logs-backend: ## Tail backend logs only
	$(DC) logs -f $(BACKEND)

.PHONY: logs-frontend
logs-frontend: ## Tail frontend logs only
	$(DC) logs -f $(FRONTEND)

.PHONY: logs-db
logs-db: ## Tail database logs only
	$(DC) logs -f $(DB)

# ── Shells ───────────────────────────────────────────────────────

.PHONY: shell-backend
shell-backend: ## Open a bash shell inside the backend container
	$(DC) exec $(BACKEND) sh

.PHONY: shell-frontend
shell-frontend: ## Open a sh shell inside the frontend (nginx) container
	$(DC) exec $(FRONTEND) sh

.PHONY: shell-db
shell-db: ## Open a psql session inside the database container
	$(DC) exec $(DB) psql -U $${DB_USER:-postgres} -d $${DB_NAME:-pharma_db}

# ── Django helpers ────────────────────────────────────────────────

.PHONY: createsuperuser
createsuperuser: ## Create a Django superuser inside the backend container
	$(DC) exec $(BACKEND) python manage.py createsuperuser

.PHONY: migrate
migrate: ## Run Django migrations
	$(DC) exec $(BACKEND) python manage.py migrate --noinput

.PHONY: test
test: ## Run the Django test suite
	$(DC) exec $(BACKEND) sh -c "DJANGO_SETTINGS_MODULE=config.settings.test python manage.py test apps core --verbosity=2"

# ── Cleanup ───────────────────────────────────────────────────────

.PHONY: clean
clean: ## Stop containers and remove volumes (DELETES database data)
	$(DC) down -v
	@echo "  Removed containers and volumes."

.PHONY: clean-all
clean-all: clean ## clean + remove built images
	$(DC) down --rmi local -v --remove-orphans
	@echo "  Removed containers, volumes and locally-built images."

# ── Status ───────────────────────────────────────────────────────

.PHONY: ps
ps: ## Show running containers
	$(DC) ps

# ── Help ─────────────────────────────────────────────────────────

.PHONY: help
help: ## List all available targets
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) \
		| awk 'BEGIN {FS = ":.*?## "}; {printf "  \033[36m%-22s\033[0m %s\n", $$1, $$2}'
