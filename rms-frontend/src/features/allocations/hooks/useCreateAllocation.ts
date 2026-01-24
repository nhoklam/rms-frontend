import { useMutation, useQueryClient } from '@tanstack/react-query';
import { allocationService } from '../services/allocationService';
// [FIX] Import Type từ folder types thay vì service để sửa lỗi TS2459
import type { AllocationRequest } from '@/types/allocation.types';

export const useCreateAllocation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    // [SỬA LẠI DÒNG NÀY]
    mutationFn: (data: AllocationRequest) => allocationService.create(data), 
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['resources-search'] });
    },
  });
};