# PharmaManager — TDD Backend Plan

## Commit Sequence (20 commits)

| # | Phase | Message |
|---|-------|---------|
| 1 | -- | `chore: scaffold django project with split settings and app structure` |
| 2 | RED | `test(categories): add tests for Categorie model and CRUD API` |
| 3 | GREEN | `feat(categories): implement Categorie model, serializer, viewset, and urls` |
| 4 | RED | `test(medicaments): add tests for Medicament model, validation, and soft delete` |
| 5 | GREEN | `feat(medicaments): implement Medicament model with all fields and constraints` |
| 6 | GREEN | `feat(medicaments): implement CRUD API with serializers, viewset, and soft delete` |
| 7 | RED | `test(medicaments): add test for low stock alert endpoint` |
| 8 | GREEN | `feat(medicaments): implement low stock alert endpoint` |
| 9 | RED | `test(ventes): add tests for sale creation, stock deduction, and reference` |
| 10 | GREEN | `feat(ventes): add Vente and LigneVente models with reference generation` |
| 11 | GREEN | `feat(ventes): implement sale creation with atomic stock deduction` |
| 12 | RED | `test(ventes): add tests for sale cancellation and total calculation` |
| 13 | GREEN | `feat(ventes): implement sale cancellation with stock restoration` |
| 14 | -- | `docs: configure drf-spectacular and add swagger schemas to all endpoints` |
| 15 | -- | `feat(auth): add JWT authentication with simplejwt` |
| 16 | RED | `test: add tests for filters, pagination, and CSV export` |
| 17 | GREEN | `feat: implement django-filter, custom pagination, and CSV export` |
| 18 | -- | `refactor: run full test suite and fix any regressions` |
| 19 | -- | `chore: add Docker and docker-compose configuration` |
| 20 | -- | `chore: add fixtures, .env.example, and finalize backend README` |

## Database Schema

### Categorie
- id: SERIAL PK
- nom: VARCHAR(100) NOT NULL UNIQUE
- description: TEXT blank=True
- date_creation: TIMESTAMP auto_now_add

### Medicament
- id: SERIAL PK
- nom: VARCHAR(200) NOT NULL
- dci: VARCHAR(200) blank=True
- categorie_id: FK -> Categorie ON DELETE PROTECT
- forme: VARCHAR(100) choices (comprime, sirop, injection, pommade, gelule, suppositoire, autre)
- dosage: VARCHAR(100) NOT NULL
- prix_achat: DECIMAL(10,2) min=0
- prix_vente: DECIMAL(10,2) min=0, must be >= prix_achat
- stock_actuel: PositiveIntegerField default=0
- stock_minimum: PositiveIntegerField default=10
- date_expiration: DATE NOT NULL, must be future
- ordonnance_requise: BOOLEAN default=False
- date_creation: TIMESTAMP auto_now_add
- est_actif: BOOLEAN default=True (soft delete)
- Property: est_en_alerte -> stock_actuel <= stock_minimum

### Vente
- id: SERIAL PK
- reference: VARCHAR(20) UNIQUE auto-generated VNT-YYYY-NNNN
- date_vente: TIMESTAMP auto_now_add
- total_ttc: DECIMAL(12,2) default=0
- statut: VARCHAR(20) choices (EN_COURS, COMPLETEE, ANNULEE) default=COMPLETEE
- notes: TEXT blank=True

### LigneVente
- id: SERIAL PK
- vente_id: FK -> Vente ON DELETE CASCADE
- medicament_id: FK -> Medicament ON DELETE PROTECT
- quantite: PositiveIntegerField min=1
- prix_unitaire: DECIMAL(10,2) snapshot of medicament.prix_vente
- sous_total: DECIMAL(12,2) = quantite * prix_unitaire

## Test Inventory (28 tests)

### categories/tests.py (4 tests)
1. test_create_categorie
2. test_categorie_nom_unique
3. test_list_categories
4. test_create_categorie_api

### medicaments/tests.py (10 tests)
1. test_create_medicament
2. test_est_en_alerte_true
3. test_est_en_alerte_false
4. test_list_active_only
5. test_create_api
6. test_soft_delete
7. test_prix_vente_validation
8. test_date_expiration_validation
9. test_alertes_returns_low_stock
10. test_alertes_excludes_inactive

### ventes/tests.py (8 tests)
1. test_create_vente_with_lignes
2. test_stock_deduction
3. test_insufficient_stock
4. test_reference_auto_generated
5. test_prix_unitaire_snapshot
6. test_cancel_restores_stock
7. test_cancel_already_cancelled
8. test_total_ttc_calculated

### bonus tests (6 tests)
1. test_filter_by_categorie
2. test_search_by_nom
3. test_filter_by_ordonnance
4. test_pagination_metadata
5. test_export_medicaments_csv
6. test_export_ventes_csv

## Business Logic (ventes/services.py)

### generate_reference()
Query last Vente of current year, increment counter, format VNT-YYYY-NNNN.

### create_sale(validated_data) — transaction.atomic()
1. Generate reference
2. Create Vente
3. For each ligne: validate stock, snapshot prix, deduct stock, create LigneVente
4. Compute total_ttc
5. Return vente

### cancel_sale(vente) — transaction.atomic()
1. Validate statut == COMPLETEE
2. Restore stock for each ligne
3. Set statut = ANNULEE
4. Return vente
