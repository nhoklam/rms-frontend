import api from '@/config/api';
import type { ApiResponse } from '@/types/api.types';

// Định nghĩa kiểu dữ liệu khớp với Entity SystemAuditLog ở Backend
export interface AuditLog {
  id: number;
  entityName: string;
  entityId: number;
  action: 'CREATE' | 'UPDATE' | 'DELETE';
  oldValue: Record<string, any> | null; // JSON object
  newValue: Record<string, any> | null; // JSON object
  changedBy: number;
  changedAt: string;
  ipAddress: string;
}

export const adminService = {
  getAuditLogs: async (page = 0, size = 10) => {
    // Gọi API Backend vừa tạo, truyền tham số phân trang
    // Spring Pageable index bắt đầu từ 0
    const response = await api.get<ApiResponse<{ content: AuditLog[], totalElements: number }>>(
      `/admin/audit-logs?page=${page}&size=${size}`
    );
    return response.data.data;
  },
};