import api from '@/config/api';
import type { ApiResponse } from '@/types/api.types';

export interface TimeOffRequest {
  type: string;
  startDate: string;
  endDate: string;
  reason: string;
}

export interface TimeOffResponse {
  id: number;
  employeeName?: string; // Tên người gửi đơn
  type: string;
  startDate: string;
  endDate: string;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
  daysCount: number;
  approverName?: string;
}

export const timeOffService = {
  create: async (data: TimeOffRequest) => {
    const response = await api.post<ApiResponse<TimeOffResponse>>('/time-off', data);
    return response.data.data;
  },
  getMyRequests: async () => {
    const response = await api.get<ApiResponse<TimeOffResponse[]>>('/time-off/my-requests');
    return response.data.data;
  },
  cancel: async (id: number) => {
    await api.put(`/time-off/${id}/cancel`);
  },
  
  // [MỚI]
  getPendingApprovals: async () => {
    const response = await api.get<ApiResponse<TimeOffResponse[]>>('/time-off/approvals');
    return response.data.data;
  },
  approve: async (id: number) => {
    await api.put(`/time-off/${id}/approve`);
  },
  reject: async (id: number) => {
    await api.put(`/time-off/${id}/reject`);
  }
};