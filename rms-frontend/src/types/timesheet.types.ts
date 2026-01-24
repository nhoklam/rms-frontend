export interface TimesheetEntryRequest {
  projectId: number;
  workDate: string; // YYYY-MM-DD
  hoursWorked: number;
  description?: string;
}

export interface TimesheetSubmitRequest {
  periodStart: string; // YYYY-MM-DD
  entries: TimesheetEntryRequest[];
}

// [MỚI] Type cho Response
export interface TimesheetDetail {
    projectName: string;
    workDate: string;
    hours: number;
    description: string;
}

export interface TimesheetResponse {
    id: number;
    status: 'DRAFT' | 'SUBMITTED' | 'APPROVED' | 'REJECTED';
    employeeId: number;
    employeeName: string;
    periodStart: string;
    periodEnd: string;
    totalHours: number;
    details: TimesheetDetail[];
}