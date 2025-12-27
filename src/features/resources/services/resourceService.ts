import api from '@/config/api';
import type { ApiResponse } from '@/types/api.types';

// ✅ SỬA: Cập nhật Interface khớp chính xác với DTO từ Backend
export interface ResourceAvailability {
  employeeId: number;
  employeeCode: string;
  fullName: string;
  jobTitle: string;
  
  // SỬA: Backend trả về 'levelName', không phải 'level'
  levelName: string; 
  
  // SỬA: Backend trả về 'skillsList', không phải 'skills'
  skillsList: string; 
  
  currentLoad: number;
  availableCapacity: number; // % rảnh rỗi
}

// Interface bộ lọc
export interface ResourceSearchRequest {
  jobTitle?: string;
  skillIds?: number[];
  minCapacity?: number;
  startDate?: string;
  endDate?: string;
}

export const resourceService = {
  // Đổi thành POST để gửi body JSON phức tạp (Skills array)
  search: async (filter: ResourceSearchRequest) => {
    // Gọi API Backend
    const res = await api.post<ApiResponse<ResourceAvailability[]>>('/resources/search', filter);
    return res.data.data;
  },
};