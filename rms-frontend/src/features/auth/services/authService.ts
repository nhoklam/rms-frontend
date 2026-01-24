import api from '@/config/api';
import type { LoginRequest, JwtResponse } from '@/types/auth.types';
import type { ApiResponse } from '@/types/api.types';

// Interface cho Request
export interface ChangePasswordRequest {
  oldPassword: string;
  newPassword: string;
}

export const authService = {
  login: async (credentials: LoginRequest): Promise<JwtResponse> => {
    const response = await api.post<ApiResponse<JwtResponse>>('/auth/login', credentials);
    return response.data.data;
  },
  // --- BỔ SUNG HÀM NÀY ---
  changePassword: async (data: ChangePasswordRequest) => {
    await api.post('/users/change-password', data);
  },
  // ----------------------
  debugMe: async () => {
    const response = await api.get('/debug/me');
    return response.data;
  }
};