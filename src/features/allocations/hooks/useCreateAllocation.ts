import { useMutation, useQueryClient } from '@tanstack/react-query';
import { allocationService } from '../services/allocationService';
// [FIX] Import từ folder types thay vì service
import type { AllocationRequest } from '@/types/allocation.types';

export const useCreateAllocation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: AllocationRequest) => allocationService.createAllocation(data),
    onSuccess: () => {
      // Chỉ làm nhiệm vụ refresh dữ liệu
      queryClient.invalidateQueries({ queryKey: ['resources-search'] });
      // [QUAN TRỌNG] Đã xóa message.success() ở đây để xử lý bên Modal
    },
  });
};