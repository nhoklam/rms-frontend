import api from '@/config/api';
import type { ApiResponse } from '@/types/api.types';
// 1. Thêm import ProjectStatus (nếu muốn chặt chẽ kiểu dữ liệu)
import { ProjectStatus } from '@/types/enums'; 

export interface ProjectResponse {
  id: number;
  code: string;
  name: string;
  clientName?: string;
  // 2. Bổ sung dòng này:
  status: ProjectStatus; // Hoặc để "status: string;" nếu bạn muốn đơn giản
}

export const projectService = {
  getProjects: async (): Promise<ProjectResponse[]> => {
    const response = await api.get<ApiResponse<ProjectResponse[]>>('/projects');
    return response.data.data;
  },
};