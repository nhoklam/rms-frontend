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