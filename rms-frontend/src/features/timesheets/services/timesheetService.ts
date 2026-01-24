import api from '@/config/api';
import type { ApiResponse } from '@/types/api.types';
import type { TimesheetSubmitRequest, TimesheetResponse } from '@/types/timesheet.types';

export const timesheetService = {
  // Gửi chấm công (Submit)
  submitTimesheet: async (data: TimesheetSubmitRequest) => {
    const response = await api.post<ApiResponse<TimesheetResponse>>('/timesheets', data);
    return response.data.data;
  },

  // [FIX] Xóa tham số year, month không dùng đến để tránh lỗi Lint
  getMyTimesheets: async () => {
    // Tạm thời trả về mảng rỗng, sẽ implement sau
    return [];
  },
  
  // Các hàm duyệt (Dành cho PM)
  getPendingApprovals: async () => {
    const response = await api.get<ApiResponse<TimesheetResponse[]>>('/timesheets/approvals');
    return response.data.data;
  },
  approve: async (id: number) => api.put(`/timesheets/${id}/approve`),
  reject: async (id: number) => api.put(`/timesheets/${id}/reject`)
};