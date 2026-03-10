/**
 * Hook for fetching and mutating ventes (sales).
 * Wraps ventesApi with React Query caching and cache invalidation.
 */
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ventesApi } from '../api/ventesApi';

export const useVentes = (params?: Record<string, unknown>) => {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['ventes', params],
    queryFn: () => ventesApi.getAll(params),
  });

  const createMutation = useMutation({
    mutationFn: (data: { lignes: { medicament: number, quantite: number }[], notes?: string }) => 
      ventesApi.create(data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ventes'] });
      queryClient.invalidateQueries({ queryKey: ['medicaments'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
    },
  });

  const cancelMutation = useMutation({
    mutationFn: (id: number) => ventesApi.cancel(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['ventes'] });
      queryClient.invalidateQueries({ queryKey: ['medicaments'] });
      queryClient.invalidateQueries({ queryKey: ['dashboard-stats'] });
    },
  });

  return {
    ...query,
    createVente: createMutation.mutateAsync,
    cancelVente: cancelMutation.mutateAsync,
    isCreating: createMutation.isPending,
    isCancelling: cancelMutation.isPending,
  };
};

export const useVente = (id?: number) => {
  return useQuery({
    queryKey: ['ventes', id],
    queryFn: () => ventesApi.getById(id!),
    enabled: !!id,
  });
};
