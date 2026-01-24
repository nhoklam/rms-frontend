// import { AllocationStatus } from './enums'; // Bỏ comment nếu bạn có file enum, nếu không dùng string 'ACTIVE' | ...

export type AllocationStatus = 'ACTIVE' | 'COMPLETED' | 'TERMINATED' | 'PENDING';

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
  employeeCode: string;
  employeeName: string;
  roleInProject: string;
  effortPercentage: number;
  startDate: string;
  endDate: string;
  status: AllocationStatus;
  version: number;
  projectManagerName: string;
  
  // [FIX] Thêm trường này để hết lỗi ở AllocationsPage
  isShadow?: boolean; 
}