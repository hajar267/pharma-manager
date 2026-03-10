import api from './axiosConfig';
import { Medicament, PaginatedResponse } from '../types';

export const medicamentsApi = {
  getAll: async (params?: any) => {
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
  
  getAlertes: async () => {
    const response = await api.get<Medicament[]>('medicaments/alertes/');
    return response.data;
  },
  
  exportCsv: async () => {
    const response = await api.get('medicaments/export/', { responseType: 'blob' });
    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'medicaments.csv');
    document.body.appendChild(link);
    link.click();
    link.remove();
  },
};
