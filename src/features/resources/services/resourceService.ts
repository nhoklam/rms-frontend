import api from '@/config/api';
import type { ApiResponse } from '@/types/api.types';

// [FIX] Bổ sung 'version' vào Interface
export interface ResourceAvailability {
  employeeId: number;
  employeeCode: string;
  fullName: string;
  jobTitle: string;
  levelName: string;
  skillsList: string;
  currentLoad: number;
  availableCapacity: number;
  version: number; // <-- QUAN TRỌNG: Để hứng version từ Backend
}

export interface ResourceSearchRequest {
  jobTitle?: string;
  levelName?: string;
  skillIds?: number[];
  minSkillLevel?: number;
  minCapacity?: number;
  startDate?: string;
  endDate?: string;
}

export const resourceService = {
  search: async (filter: ResourceSearchRequest) => {
    const res = await api.post<ApiResponse<ResourceAvailability[]>>('/resources/search', filter);
    return res.data.data;
  },

  searchResources: async (filter: ResourceSearchRequest) => {
    const res = await api.post<ApiResponse<ResourceAvailability[]>>('/resources/search', filter);
    return res.data.data;
  },

  getAvailability: async (employeeId: number) => {
    const res = await api.get<ApiResponse<ResourceAvailability>>(`/resources/${employeeId}/availability`);
    return res.data.data;
  },
};