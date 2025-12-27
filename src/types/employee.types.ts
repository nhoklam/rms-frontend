// 1. Employee Profile (Map với Backend Employee Entity)
export interface EmployeeProfile {
  id: number;
  employeeCode: string;
  fullName: string;
  email: string; // Từ User join sang
  departmentId: number;
  departmentName: string; // Backend cần join để lấy name
  jobTitleId: number;
  jobTitleName: string;
  levelId: number;
  levelName: string;
  salary?: number; // Optional vì có thể bị ẩn với user thường
  status: 'PROBATION' | 'OFFICIAL' | 'TERMINATED' | 'ON_LEAVE';
  joinDate: string;
  phone?: string;
  managerId?: number;
  managerName?: string;
}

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
  oldValue: Record<string, any>; // JSON
  newValue: Record<string, any>; // JSON
  effectiveDate: string;
  changedBy: string; // Tên người sửa
  createdAt: string;
}