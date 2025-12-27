import api from '@/config/api';
import type { ApiResponse } from '@/types/api.types';

export interface Department { 
  id: number; code: string; name: string; costCenterCode?: string; isActive: boolean; 
}
export interface JobTitle { 
  id: number; code: string; name: string; description?: string; isActive: boolean; 
}
export interface Level { 
  id: number; code: string; name: string; rankOrder: number; 
}
export interface Skill { 
  id: number; name: string; category?: string; isActive: boolean; 
}

export const masterDataService = {
  // --- Departments ---
  getDepartments: async () => {
    const res = await api.get<ApiResponse<Department[]>>('/master-data/departments');
    return res.data.data;
  },
  createDepartment: async (data: Omit<Department, 'id'>) => {
    const res = await api.post<ApiResponse<Department>>('/master-data/departments', data);
    return res.data.data;
  },
  toggleDepartmentStatus: async (id: number) => {
    await api.put(`/master-data/departments/${id}/toggle-status`);
  },

  // --- Job Titles ---
  getJobTitles: async () => {
    const res = await api.get<ApiResponse<JobTitle[]>>('/master-data/job-titles');
    return res.data.data;
  },
  createJobTitle: async (data: Omit<JobTitle, 'id'>) => {
    const res = await api.post<ApiResponse<JobTitle>>('/master-data/job-titles', data);
    return res.data.data;
  },
  toggleJobTitleStatus: async (id: number) => {
    await api.put(`/master-data/job-titles/${id}/toggle-status`);
  },

  // --- Skills ---
  getSkills: async () => {
    const res = await api.get<ApiResponse<Skill[]>>('/master-data/skills');
    return res.data.data;
  },
  createSkill: async (data: Omit<Skill, 'id'>) => {
    const res = await api.post<ApiResponse<Skill>>('/master-data/skills', data);
    return res.data.data;
  },
  toggleSkillStatus: async (id: number) => {
    await api.put(`/master-data/skills/${id}/toggle-status`);
  },

  // --- Levels ---
  getAllLevels: async () => {
    const res = await api.get<ApiResponse<Level[]>>('/master-data/levels');
    return res.data.data;
  },
  createLevel: async (data: Omit<Level, 'id'>) => {
    const res = await api.post<ApiResponse<Level>>('/master-data/levels', data);
    return res.data.data;
  },
  toggleLevelStatus: async (id: number) => {
    await api.put(`/master-data/levels/${id}/toggle-status`);
  },
};