import api from '@/config/api';
import type { ApiResponse } from '@/types/api.types';

// 1. Interface cho Dashboard Nhân viên (Cũ)
export interface DashboardStats {
  utilization: number;
  activeProjects: number;
  hoursLoggedThisWeek: number;
  isTimesheetSubmitted: boolean;
}

// 2. Interface cho Dashboard Admin/Manager (Mới)
export interface ResourceHealthStats {
  avgUtilization: number;       // Trung bình hiệu suất toàn công ty
  totalEmployees: number;       // Tổng nhân viên
  activeCount: number;          // Số nhân viên đang có dự án
  benchCount: number;           // Số nhân viên đang ngồi chơi (Bench)
  skillDistribution: Record<string, number>; // Phân bổ kỹ năng (VD: { "Java": 10, "React": 5 })
}

export const dashboardService = {
  // API lấy chỉ số cá nhân (Employee)
  getMyStats: async () => {
    const response = await api.get<ApiResponse<DashboardStats>>('/dashboard/employee/stats');
    return response.data.data;
  },

  // [MỚI] API lấy chỉ số sức khỏe nguồn lực (Admin/RM)
  getResourceHealth: async () => {
    // Gọi endpoint: /api/v1/dashboard/admin/resource-health
    const response = await api.get<ApiResponse<ResourceHealthStats>>('/dashboard/admin/resource-health');
    return response.data.data;
  }
};  