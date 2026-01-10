import api from '@/config/api';
import type { ApiResponse } from '@/types/api.types';
import type { AllocationRequest, AllocationResponse } from '@/types/allocation.types';

// [FIX] Định nghĩa interface này ngay tại đây và export ra
export interface AllocationSearchParams {
  projectId?: number;
  employeeId?: number;
  status?: string;
}

export const allocationService = {
  createAllocation: async (data: AllocationRequest): Promise<AllocationResponse> => {
    const response = await api.post<ApiResponse<AllocationResponse>>('/allocations', data);
    return response.data.data;
  },

  // [FIX] Sử dụng interface AllocationSearchParams đã định nghĩa ở trên
  searchAllocations: async (params: AllocationSearchParams): Promise<AllocationResponse[]> => {
    const response = await api.get<ApiResponse<AllocationResponse[]>>('/allocations', { params });
    return response.data.data;
  },

  terminateAllocation: async (id: number): Promise<void> => {
    await api.put(`/allocations/${id}/terminate`);
  },
  
  getEmployeeAllocations: async (employeeId: number, startDate?: string, endDate?: string): Promise<AllocationResponse[]> => {
    // Tạo object params
    const params: any = {};
    if (startDate) params.fromDate = startDate;
    if (endDate) params.toDate = endDate;

    const response = await api.get<ApiResponse<AllocationResponse[]>>(
        `/allocations/employee/${employeeId}`, 
        { params } // Axios sẽ tự chuyển thành ?fromDate=...&toDate=...
    );
    return response.data.data;
  },
};