import api from '@/config/api';
import type { ApiResponse } from '@/types/api.types';

export interface Payslip {
  employeeName: string;
  employeeCode: string;
  jobTitle: string;
  
  baseSalary: number;
  hourlyRate: number;
  standardWorkDays: number;
  
  totalWorkHours: number;
  totalOtHours: number;
  totalLateHours: number;
  
  otPay: number;
  lateDeduction: number;
  insuranceDeduction: number;
  taxDeduction: number;
  
  finalSalary: number;
}

export const payrollService = {
  getPreview: async (employeeId: number, month: number, year: number) => {
    const res = await api.get<ApiResponse<Payslip>>('/payroll/preview', {
      params: { employeeId, month, year }
    });
    return res.data.data;
  }
};