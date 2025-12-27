import { useMutation, useQueryClient } from '@tanstack/react-query';
import { message } from 'antd';
import { allocationService } from '../services/allocationService';
// ✅ Sửa: Thêm từ khóa 'type' vào trước AllocationRequest
import type { AllocationRequest } from '@/types/allocation.types';

export const useCreateAllocation = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: AllocationRequest) => allocationService.createAllocation(data),
    onSuccess: () => {
      message.success('Allocation created successfully!');
      queryClient.invalidateQueries({ queryKey: ['resources'] });
      queryClient.invalidateQueries({ queryKey: ['allocations'] });
    },
    onError: (error: any) => {
      // Error already handled by interceptor
      // Specifically handle 409 conflict if needed
      if (error.response?.status === 409) {
        queryClient.invalidateQueries({ queryKey: ['resources'] });
      }
    },
  });
};