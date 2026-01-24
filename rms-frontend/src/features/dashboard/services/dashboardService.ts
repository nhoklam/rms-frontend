import api from '@/config/api';
import type { ApiResponse } from '@/types/api.types';

export interface DashboardStats {
  utilization: number;
  activeProjects: number;
  hoursLoggedThisWeek: number;
  isTimesheetSubmitted: boolean;
}

export const dashboardService = {
  getMyStats: async () => {
    // Gọi API Backend vừa tạo
    const response = await api.get<ApiResponse<DashboardStats>>('/dashboard/employee/stats');
    return response.data.data;
  }
};