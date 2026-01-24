// 1. Employee Profile (Map với Backend Employee Entity)
export interface EmployeeProfile {
  id: number;
  employeeCode: string;
  fullName: string;
  email: string;
  departmentId: number;
  departmentName: string;
  jobTitleId: number;
  jobTitleName: string;
  levelId: number;
  levelName: string;
  salary?: number;
  status: 'PROBATION' | 'OFFICIAL' | 'TERMINATED' | 'ON_LEAVE';
  joinDate: string;
  phone?: string;
  managerId?: number;
  managerName?: string;
}

// [FIX] Thêm dòng này để khớp với code gọi API
export type EmployeeProfileResponse = EmployeeProfile;

// 2. Employee Skill (Map với EmployeeSkill Entity)
export interface EmployeeSkillDto {
  skillId: number;
  skillName: string;
  category?: string;
  level: number; // 1-5
  isVerified: boolean;
  verifiedAt?: string;
  verifiedBy?: number;
}

// 3. Employee History (Map với EmployeeHistory Entity)
export interface EmployeeHistoryDto {
  id: number;
  changeType: string;
  oldValue: Record<string, any>;
  newValue: Record<string, any>;
  effectiveDate: string;
  changedBy: string;
  createdAt: string;
}