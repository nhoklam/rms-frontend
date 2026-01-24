import api from '@/config/api';
import type { ApiResponse } from '@/types/api.types';

export interface AttendanceLog {
  id: number;
  logDate: string;
  checkInTime: string;
  checkOutTime?: string;
  totalHours: number;
  lateHours: number;     // Mới
  overtimeHours: number; // Mới
}

export const attendanceService = {
  checkIn: async () => {
    const res = await api.post<ApiResponse<AttendanceLog>>('/attendance/check-in');
    return res.data.data;
  },
  checkOut: async () => {
    const res = await api.post<ApiResponse<AttendanceLog>>('/attendance/check-out');
    return res.data.data;
  },
  getToday: async () => {
    const res = await api.get<ApiResponse<AttendanceLog>>('/attendance/today');
    return res.data.data;
  },
  getWeeklySummary: async (start: string, end: string) => {
    const res = await api.get<ApiResponse<Record<string, number>>>('/attendance/weekly-summary', {
        params: { startDate: start, endDate: end }
    });
    return res.data.data;
  },
  getHistory: async () => {
    const res = await api.get<ApiResponse<AttendanceLog[]>>('/attendance/history');
    return res.data.data;
  },
};