import api from '@/config/api';
import type { ApiResponse } from '@/types/api.types';
import type { RateCardRequest, RateCardResponse } from '@/types/rateCard.types';

export const rateCardService = {
  getByProject: async (projectId: number) => {
    const res = await api.get<ApiResponse<RateCardResponse[]>>(`/projects/${projectId}/rate-cards`);
    return res.data.data;
  },

  create: async (data: RateCardRequest) => {
    const res = await api.post<ApiResponse<RateCardResponse>>(`/projects/${data.projectId}/rate-cards`, data);
    return res.data.data;
  },
  update: async (id: number, data: Partial<RateCardRequest>) => {
    const res = await api.put<ApiResponse<RateCardResponse>>(`/projects/rate-cards/${id}`, data);
    return res.data.data;
  },

  delete: async (id: number) => {
    await api.delete(`/projects/rate-cards/${id}`);
  }
};