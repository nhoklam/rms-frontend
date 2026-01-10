import { AllocationStatus } from './enums';

export interface AllocationRequest {
  employeeId: number;
  projectId: number;
  roleInProject: string;
  effortPercentage: number;
  startDate: string;
  endDate: string;
  isShadow?: boolean;
  overrideBillRate?: number;
  version: number;
}

export interface AllocationResponse {
  id: number;
  projectId: number;
  projectCode: string;
  projectName: string;
  employeeId: number;
  employeeCode: string; // [FIX] Đã thêm trường này
  employeeName: string;
  roleInProject: string;
  effortPercentage: number;
  startDate: string;
  endDate: string;
  status: AllocationStatus;
  version: number;
}