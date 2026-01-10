import { useMutation, useQueryClient } from '@tanstack/react-query';
import { allocationService, type AllocationRequest } from '../services/allocationService';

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