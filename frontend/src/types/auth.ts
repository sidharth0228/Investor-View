export interface User {
  id: number;
  full_name?: string;
  email: string;
  google_id?: string;
  auth_provider?: string;
  profile_picture?: string;
  created_at: string;
}

export interface SendOTPPayload {
  email: string;
}

export interface SendOTPResponse {
  message: string;
  email: string;
}

export interface VerifyOTPPayload {
  email: string;
  otp: string;
}

export interface GoogleAuthPayload {
  id_token: string;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
  user: User;
}
