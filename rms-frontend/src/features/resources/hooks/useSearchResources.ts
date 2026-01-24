import { useQuery } from '@tanstack/react-query';
import { resourceService } from '../services/resourceService';
import type { ResourceSearchRequest } from '@/types/resource.types';

// [FIX] Thêm tham số 'filter' và định nghĩa kiểu cho nó
export const useSearchResources = (filter: ResourceSearchRequest) => {
  return useQuery({
    // [FIX] Thêm filter vào queryKey để React Query tự động fetch lại khi filter đổi
    queryKey: ['resources-search', filter],
    
    // [FIX] filter giờ đã được định nghĩa qua tham số hàm
    queryFn: () => resourceService.search(filter),
    
    // Tùy chọn: Giữ lại dữ liệu cũ khi đang fetch trang mới để giao diện mượt hơn
    placeholderData: (previousData) => previousData, 
  });
};