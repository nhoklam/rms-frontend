import { create } from 'zustand';
import { persist } from 'zustand/middleware';
// ✅ Sửa: Thêm 'type' vào đây
import type { JwtResponse } from '@/types/auth.types';

interface AuthState {
// ... (Giữ nguyên nội dung còn lại)
  token: string | null;
  user: JwtResponse | null;
  isAuthenticated: boolean;
  setAuth: (token: string, user: JwtResponse) => void;
  clearAuth: () => void;
  hasRole: (role: string) => boolean;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      token: null,
      user: null,
      isAuthenticated: false,
      setAuth: (token, user) => set({ token, user, isAuthenticated: true }),
      clearAuth: () => set({ token: null, user: null, isAuthenticated: false }),
      hasRole: (role) => {
        const { user } = get();
        return user?.roles.includes(role) || false;
      },
    }),
    { name: 'rms-auth-storage' }
  )
);