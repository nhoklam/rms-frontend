export interface RateCardResponse {
  id: number;
  projectId: number;
  roleId: number;
  roleName: string;
  levelId: number;
  levelName: string;
  unitPrice: number;
  currency: string;
  unitTime: string;
  effectiveStartDate: string;
  effectiveEndDate?: string;
}

export interface RateCardRequest {
  projectId: number;
  roleId: number;
  levelId: number;
  unitPrice: number;
  currency: string;
  unitTime: string; // 'MONTHLY' | 'HOURLY'
  effectiveStartDate: string; // YYYY-MM-DD
  effectiveEndDate?: string; // YYYY-MM-DD
}