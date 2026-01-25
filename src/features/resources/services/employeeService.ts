import api from '@/config/api';
import type { ApiResponse } from '@/types/api.types';
import type { EmployeeProfile, EmployeeSkillDto, EmployeeHistoryDto } from '@/types/employee.types';

export interface EmployeeCreateRequest {
  userId: number;
  employeeCode: string;
  departmentId: number;
  jobTitleId: number;
  levelId: number;
  joinDate: string; // YYYY-MM-DD
  salary?: number;
  status: string;
}

export const employeeService = {
  // --- Profile ---
  getProfile: async (id: number) => {
    const res = await api.get<ApiResponse<EmployeeProfile>>(`/employees/${id}`);
    return res.data.data;
  },

  updateProfile: async (id: number, data: Partial<EmployeeProfile>) => {
    const res = await api.put<ApiResponse<EmployeeProfile>>(`/employees/${id}`, data);
    return res.data.data;
  },

  // --- Skills ---
  getSkills: async (id: number) => {
    const res = await api.get<ApiResponse<EmployeeSkillDto[]>>(`/employees/${id}/skills`);
    return res.data.data;
  },

  // Dùng cho cả thêm mới và update level (Upsert)
  assessSkill: async (empId: number, data: { skillId: number; level: number }) => {
    return api.post(`/employees/${empId}/skills`, data);
  },

  verifySkill: async (empId: number, skillId: number) => {
    return api.put(`/employees/${empId}/skills/${skillId}/verify`);
  },

  // --- History ---
  getHistory: async (id: number) => {
    const res = await api.get<ApiResponse<EmployeeHistoryDto[]>>(`/employees/${id}/history`);
    return res.data.data;
  },

  // --- Create Employee (SỬA LỖI Ở ĐÂY) ---
  createEmployee: async (data: EmployeeCreateRequest) => {
    // Thay EmployeeProfileResponse bằng EmployeeProfile
    const res = await api.post<ApiResponse<EmployeeProfile>>('/employees', data);
    return res.data.data;
  },
  
};