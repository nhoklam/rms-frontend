import api from '@/config/api';
// ✅ Sửa: Thêm 'type' vào import
import type { ApiResponse } from '@/types/api.types';
// ✅ Sửa: Thêm 'type' vào import
import type { AllocationRequest, AllocationResponse } from '@/types/allocation.types';

export const allocationService = {
  createAllocation: async (data: AllocationRequest): Promise<AllocationResponse> => {
    const response = await api.post<ApiResponse<AllocationResponse>>('/allocations', data);
    return response.data.data;
  },

  getEmployeeAllocations: async (employeeId: number): Promise<AllocationResponse[]> => {
    const response = await api.get<ApiResponse<AllocationResponse[]>>(
      `/allocations/employee/${employeeId}`
    );
    return response.data.data;
  },
};