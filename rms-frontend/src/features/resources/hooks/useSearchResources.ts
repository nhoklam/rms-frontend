import { useQuery } from '@tanstack/react-query';
import { resourceService } from '../services/resourceService';
import type { ResourceSearchRequest } from '@/types/resource.types';

export const useSearchResources = (filters: ResourceSearchRequest) => {
  return useQuery({
    queryKey: ['resources', 'search', filters],
    // FIX: Change 'searchResources' to 'search' to match the service definition
    queryFn: () => resourceService.search(filters),
    enabled: false, // Manual trigger
  });
};