import api from '@/config/api';
import type { ApiResponse } from '@/types/api.types';

export interface ProjectDto {
  id: number;
  name: string;
  code: string;
  status: string;
  // [FIX] Bổ sung 2 trường này để bảng hiển thị đúng
  clientName?: string;
  projectManagerName?: string;
}

export const projectService = {
  getAll: async () => {
    const response = await api.get<ApiResponse<ProjectDto[]>>('/projects');
    return response.data.data;
  }
};