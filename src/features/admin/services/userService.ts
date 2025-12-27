import api from '@/config/api';
import type { ApiResponse } from '@/types/api.types';

export interface UserResponse {
  id: number;
  username: string;
  fullName: string;
  email: string;
  isActive: boolean;
  roles: string[];
}

export interface UserCreateRequest {
  username: string;
  password?: string;
  fullName: string;
  email: string;
  roles: string[];
}

export const userService = {
  getUsers: async () => {
    const res = await api.get<ApiResponse<UserResponse[]>>('/users');
    return res.data.data;
  },
  createUser: async (data: UserCreateRequest) => {
    const res = await api.post<ApiResponse<UserResponse>>('/users', data);
    return res.data.data;
  },
  updateUser: async (id: number, data: UserCreateRequest) => {
    const res = await api.put<ApiResponse<UserResponse>>(`/users/${id}`, data);
    return res.data.data;
  },
  toggleStatus: async (id: number) => {
    await api.put(`/users/${id}/toggle-status`);
  }
};