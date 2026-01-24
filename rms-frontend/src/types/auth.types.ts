export interface JwtResponse {
  accessToken: string;
  tokenType: string;
  userId: number;
  username: string;
  fullName: string;
  employeeId: number | null;
  roles: string[];
}

export interface LoginRequest {
  username: string;
  password: string;
}