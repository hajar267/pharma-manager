import api from './axiosConfig';
import { Vente, PaginatedResponse, DashboardStats } from '../types';

/** Shape of query parameters accepted by the ventes list endpoint. */
interface VentesParams {
  page?: number;
  page_size?: number;
  statut?: string;
  ordering?: string;
}

export const ventesApi = {
  getAll: async (params?: VentesParams) => {
    const response = await api.get<PaginatedResponse<Vente>>('ventes/', { params });
    return response.data;
  },
  
  getById: async (id: number) => {
    const response = await api.get<Vente>(`ventes/${id}/`);
    return response.data;
  },
  
  create: async (data: { lignes: { medicament: number, quantite: number }[], notes?: string }) => {
    const response = await api.post<Vente>('ventes/', data);
    return response.data;
  },
  
  cancel: async (id: number) => {
    const response = await api.post<Vente>(`ventes/${id}/annuler/`);
    return response.data;
  },
  
  getDashboardStats: async () => {
    const response = await api.get<DashboardStats>('ventes/stats/');
    return response.data;
  },
};
