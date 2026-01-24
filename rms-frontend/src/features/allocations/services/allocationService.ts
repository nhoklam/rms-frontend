import api from '@/config/api';
import type { ApiResponse } from '@/types/api.types';
import type { AllocationResponse } from '@/types/allocation.types';

// 1. Định nghĩa Payload tạo mới (Dùng cho AllocationModal)
export interface CreateAllocationRequest {
  employeeId: number;
  projectId: number;
  roleInProject: string;
  effortPercentage: number;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  isShadow?: boolean;
  overrideBillRate?: number;
  version: number; // QUAN TRỌNG: Để check Optimistic Lock
}

// 2. Định nghĩa params cho Search (Dùng cho trang Allocations quản lý)
export interface AllocationSearchParams {
  projectId?: number;
  employeeId?: number;
  status?: string;
}

// 3. [MỚI] Định nghĩa Payload cho Update (Dùng cho UpdateAllocationModal)
export interface UpdateAllocationRequest {
  effortPercentage?: number;
  endDate?: string; // YYYY-MM-DD
  version: number;  // Bắt buộc để check conflict
}

export const allocationService = {
  
  // [QUAN TRỌNG] Hàm Create (Dùng cho Modal Booking)
  create: async (data: CreateAllocationRequest) => {
    const response = await api.post<ApiResponse<AllocationResponse>>('/allocations', data);
    return response.data.data;
  },

  // Hàm Search (Dùng cho RM quản lý danh sách)
  searchAllocations: async (params: AllocationSearchParams): Promise<AllocationResponse[]> => {
    const response = await api.get<ApiResponse<AllocationResponse[]>>('/allocations', { params });
    return response.data.data;
  },

  // Hàm Terminate (Kết thúc sớm allocation)
  terminateAllocation: async (id: number): Promise<void> => {
    await api.put(`/allocations/${id}/terminate`);
  },
  
  // Hàm lấy Allocation của nhân viên (Dùng cho MyAllocations & Timesheet)
  getEmployeeAllocations: async (employeeId: number, startDate?: string, endDate?: string): Promise<AllocationResponse[]> => {
    const params: any = {};
    if (startDate) params.fromDate = startDate;
    if (endDate) params.toDate = endDate;

    const response = await api.get<ApiResponse<AllocationResponse[]>>(
        `/allocations/employee/${employeeId}`, 
        { params } // Axios sẽ tự chuyển thành ?fromDate=...&toDate=...
    );
    return response.data.data;
  },

  // Hàm lấy lịch sử dự án (Dùng cho Profile/CV)
  getProjectHistory: async (employeeId: number) => {
    const response = await api.get<ApiResponse<AllocationResponse[]>>(`/allocations/history/${employeeId}`);
    return response.data.data;
  },

  // [MỚI] Hàm Update (Dùng cho chỉnh sửa Allocation)
  update: async (id: number, data: UpdateAllocationRequest) => {
    const response = await api.put<ApiResponse<AllocationResponse>>(`/allocations/${id}`, data);
    return response.data.data;
  }
};