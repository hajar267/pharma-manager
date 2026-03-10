import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { medicamentsApi } from '../api/medicamentsApi';
import { Medicament } from '../types';

export const useMedicaments = (params?: Record<string, unknown>) => {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['medicaments', params],
    queryFn: () => medicamentsApi.getAll(params),
  });

  const createMutation = useMutation({
    mutationFn: (data: Partial<Medicament>) => medicamentsApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['medicaments'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<Medicament> }) =>
      medicamentsApi.update(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['medicaments'] });
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => medicamentsApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['medicaments'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
    },
  });

  return {
    ...query,
    createMedicament: createMutation.mutateAsync,
    updateMedicament: updateMutation.mutateAsync,
    deleteMedicament: deleteMutation.mutateAsync,
    isCreating: createMutation.isPending,
    isUpdating: updateMutation.isPending,
    isDeleting: deleteMutation.isPending,
  };
};

/**
 * Hook léger pour récupérer la liste des catégories (sans mutations).
 * Utilisé dans MedicamentForm pour peupler le select de catégories.
 * Pour les mutations (create/update/delete), utiliser useCategories depuis hooks/useCategories.ts.
 */
export { useCategories } from './useCategories';
