import api from './axiosConfig';
import { Categorie, PaginatedResponse } from '../types';

export const categoriesApi = {
  getAll: async () => {
    const response = await api.get<PaginatedResponse<Categorie>>('categories/');
    return response.data.results;
  },
  
  getById: async (id: number) => {
    const response = await api.get<Categorie>(`categories/${id}/`);
    return response.data;
  },
  
  create: async (data: Partial<Categorie>) => {
    const response = await api.post<Categorie>('categories/', data);
    return response.data;
  },
  
  update: async (id: number, data: Partial<Categorie>) => {
    const response = await api.patch<Categorie>(`categories/${id}/`, data);
    return response.data;
  },
  
  delete: async (id: number) => {
    await api.delete(`categories/${id}/`);
  },
};
