import api from '@/config/api';
import type { ApiResponse } from '@/types/api.types';

// Định nghĩa kiểu dữ liệu cho Request tìm kiếm
export interface ResourceSearchRequest {
  jobTitle?: string;
  levelName?: string;
  skillIds?: number[];
  minSkillLevel?: number;
  minCapacity?: number;
}

// Định nghĩa kiểu dữ liệu cho Kết quả trả về (Resource Availability View)
export interface ResourceAvailability {
  employeeId: number;
  employeeCode: string;
  fullName: string;
  jobTitle: string;
  levelName: string;
  skillsList: string; // Chuỗi các skill, VD: "Java, React"
  currentLoad: number; // % đang bận
  availableCapacity: number; // % còn rảnh
  version: number; // Dùng cho Optimistic Locking sau này
}

// Định nghĩa kiểu cho Skill (để đổ vào dropdown filter)
export interface SkillDto {
  id: number;
  name: string;
}

export const resourceService = {
  // API Tìm kiếm (Smart Search)
  search: async (filter: ResourceSearchRequest) => {
    // Backend API: POST /api/v1/resources/search
    const response = await api.post<ApiResponse<ResourceAvailability[]>>('/resources/search', filter);
    return response.data.data;
  },

  // API lấy danh sách Skill (cho Dropdown filter)
  getAllSkills: async () => {
    const response = await api.get<ApiResponse<SkillDto[]>>('/master-data/skills');
    return response.data.data;
  },

  // API lấy chi tiết 1 nhân viên (Dùng khi bấm nút Book để lấy version mới nhất)
  getById: async (id: number) => {
    const response = await api.get<ApiResponse<ResourceAvailability>>(`/resources/${id}/availability`);
    return response.data.data;
  }
};