import { useQuery } from '@tanstack/react-query';
import { resourceService } from '../services/resourceService';
// ✅ Sửa: Thêm từ khóa 'type' vào câu lệnh import
import type { ResourceSearchRequest } from '@/types/resource.types';

export const useSearchResources = (filters: ResourceSearchRequest) => {
  return useQuery({
    queryKey: ['resources', 'search', filters],
    queryFn: () => resourceService.searchResources(filters),
    enabled: false, // Manual trigger
  });
};