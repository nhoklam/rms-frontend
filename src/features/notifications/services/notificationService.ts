import api from '@/config/api';
import type { ApiResponse } from '@/types/api.types';

export interface NotificationItem {
  id: number;
  recipientId: number;
  title: string;
  message: string;
  isRead: boolean;
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'ERROR';
  createdAt: string;
}

export const notificationService = {
  getMyNotifications: async () => {
    const res = await api.get<ApiResponse<NotificationItem[]>>('/notifications/my');
    return res.data.data;
  },
  markAsRead: async (id: number) => {
    await api.put(`/notifications/${id}/read`);
  },
  markAllAsRead: async () => {
    await api.put('/notifications/read-all');
  }
};