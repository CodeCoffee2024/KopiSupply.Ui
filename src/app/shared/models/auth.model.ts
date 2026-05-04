export interface LoginRequest {
  usernameEmail: string;
  password: string;
}

export interface LoginResponse {
  email: string;
  token: string;
  refreshToken: string;
  expiresAt: string;
  refreshTokenExpiresAt: string;
}
