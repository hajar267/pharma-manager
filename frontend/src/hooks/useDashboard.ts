import { useQuery } from '@tanstack/react-query';
import { ventesApi } from '../api/ventesApi';

export const useDashboard = () => {
  return useQuery({
    queryKey: ['dashboard-stats'],
    queryFn: () => ventesApi.getDashboardStats(),
    refetchInterval: 60000, // Refresh every minute
  });
};
