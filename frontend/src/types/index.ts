export interface PaginatedResponse<T> {
  count: number;
  total_pages: number;
  current_page: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface Categorie {
  id: number;
  nom: string;
  description: string;
  date_creation: string;
}

export type FormeChoice = 'comprime' | 'sirop' | 'injection' | 'pommade' | 'gelule' | 'suppository' | 'autre';

export interface Medicament {
  id: number;
  nom: string;
  dci: string;
  categorie: number | Categorie;
  categorie_detail?: Categorie;
  forme: FormeChoice;
  dosage: string;
  prix_achat: string;
  prix_vente: string;
  stock_actuel: number;
  stock_minimum: number;
  date_expiration: string;
  ordonnance_requise: boolean;
  date_creation: string;
  est_actif: boolean;
  est_en_alerte: boolean;
}

export interface LigneVente {
  id: number;
  medicament: number | Medicament;
  medicament_nom?: string;
  quantite: number;
  prix_unitaire: string;
  sous_total: string;
}

export type StatutVente = 'EN_COURS' | 'COMPLETEE' | 'ANNULEE';

export interface Vente {
  id: number;
  reference: string;
  date_vente: string;
  total_ttc: string;
  statut: StatutVente;
  notes: string;
  lignes: LigneVente[];
}

export interface DashboardStats {
  total_medicaments: number;
  alertes_stock: number;
  ventes_aujourdhui: number;
  chiffre_affaire_aujourdhui: string;
}
