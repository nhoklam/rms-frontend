// src/features/resources/services/resourceService.ts

import api from '@/config/api';
import type { ApiResponse } from '@/types/api.types';

// Interface dữ liệu trả về từ Backend
export interface ResourceAvailability {
  employeeId: number;
  employeeCode: string;
  fullName: string;
  jobTitle: string;
  levelName: string;
  skillsList: string;
  currentLoad: number;
  availableCapacity: number;
}

// Interface bộ lọc tìm kiếm
export interface ResourceSearchRequest {
  jobTitle?: string;
  levelName?: string; // Thêm trường này nếu backend hỗ trợ
  skillIds?: number[];
  minSkillLevel?: number; // Thêm trường này nếu backend hỗ trợ
  minCapacity?: number;
  startDate?: string;
  endDate?: string;
}

export const resourceService = {
  // 1. Hàm tìm kiếm chính
  search: async (filter: ResourceSearchRequest) => {
    const res = await api.post<ApiResponse<ResourceAvailability[]>>('/resources/search', filter);
    return res.data.data;
  },

  // 2. [FIX] Thêm hàm này để tương thích với useSearchResources.ts
  searchResources: async (filter: ResourceSearchRequest) => {
    const res = await api.post<ApiResponse<ResourceAvailability[]>>('/resources/search', filter);
    return res.data.data;
  },

  // 3. [FIX] Thêm hàm này để tương thích với AllocationModal.tsx
  getAvailability: async (employeeId: number) => {
    const res = await api.get<ApiResponse<ResourceAvailability>>(`/resources/${employeeId}/availability`);
    return res.data.data;
  },
};