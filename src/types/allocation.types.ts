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
  version: number; // Quan trọng cho Optimistic Lock
}

export interface AllocationResponse {
  id: number;
  projectId: number;
  projectCode: string;
  projectName: string;
  employeeId: number;
  employeeName: string;
  roleInProject: string;
  effortPercentage: number;
  startDate: string;
  endDate: string;
  status: AllocationStatus;
  version: number;
}