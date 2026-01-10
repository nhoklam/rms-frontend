import { useMutation, useQueryClient } from '@tanstack/react-query';
import { allocationService } from '../services/allocationService';
// [FIX] Import Type từ folder types thay vì service để sửa lỗi TS2459
import type { AllocationRequest } from '@/types/allocation.types';

export const useCreateAllocation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: AllocationRequest) => allocationService.createAllocation(data),
    onSuccess: () => {
      // Chỉ làm nhiệm vụ refresh dữ liệu
      queryClient.invalidateQueries({ queryKey: ['resources-search'] });
    },
  });
};