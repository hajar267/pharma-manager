import api from './axiosConfig';
import { Medicament, PaginatedResponse } from '../types';

/** Query params accepted by the medicaments list endpoint. */
export interface MedicamentsParams {
  page?: number;
  page_size?: number;
  search?: string;
  categorie?: string | number;
  ordering?: string;
  forme?: string;
  ordonnance_requise?: boolean;
  prix_vente_min?: number;
  prix_vente_max?: number;
}

export const medicamentsApi = {
  getAll: async (params?: MedicamentsParams) => {
    const response = await api.get<PaginatedResponse<Medicament>>('medicaments/', { params });
    return response.data;
  },

  getById: async (id: number) => {
    const response = await api.get<Medicament>(`medicaments/${id}/`);
    return response.data;
  },

  create: async (data: Partial<Medicament>) => {
    const response = await api.post<Medicament>('medicaments/', data);
    return response.data;
  },

  update: async (id: number, data: Partial<Medicament>) => {
    const response = await api.patch<Medicament>(`medicaments/${id}/`, data);
    return response.data;
  },

  delete: async (id: number) => {
    await api.delete(`medicaments/${id}/`);
  },

  /** Retourne les médicaments dont le stock est inférieur ou égal au stock minimum. */
  getAlertes: async () => {
    const response = await api.get<PaginatedResponse<Medicament>>('medicaments/alertes/');
    return response.data;
  },

  /**
   * Déclenche le téléchargement du catalogue en CSV.
   * L'URL objet est révoquée immédiatement après le clic pour libérer la mémoire.
   */
  exportCsv: async () => {
    const response = await api.get('medicaments/export/', { responseType: 'blob' });
    const objectUrl = window.URL.createObjectURL(new Blob([response.data as BlobPart]));
    const link = document.createElement('a');
    link.href = objectUrl;
    link.setAttribute('download', 'medicaments.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(objectUrl);
  },
};
