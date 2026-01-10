import api from '@/config/api';
import type { ApiResponse } from '@/types/api.types';
import type { TimesheetSubmitRequest, TimesheetResponse } from '@/types/timesheet.types';

export const timesheetService = {
  submitTimesheet: async (data: TimesheetSubmitRequest) => {
    const response = await api.post<ApiResponse<any>>('/timesheets', data);
    return response.data.data;
  },

  // [MỚI]
  getPendingApprovals: async () => {
    const response = await api.get<ApiResponse<TimesheetResponse[]>>('/timesheets/approvals');
    return response.data.data;
  },

  approve: async (id: number) => {
    await api.put(`/timesheets/${id}/approve`);
  },

  reject: async (id: number) => {
    await api.put(`/timesheets/${id}/reject`);
  }
};