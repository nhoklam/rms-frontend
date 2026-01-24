export interface ResourceAvailabilityResponse {
  employeeId: number;
  employeeCode: string;
  fullName: string;
  jobTitle: string;
  levelName: string;
  skillsList: string;
  currentLoad: number;
  availableCapacity: number;
}

export interface ResourceSearchRequest {
  jobTitle?: string;
  levelName?: string;
  skillIds?: number[];
  minSkillLevel?: number;
  minCapacity?: number;
}