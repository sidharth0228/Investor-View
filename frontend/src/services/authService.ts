import { apiClient } from './api';
import type { SendOTPPayload, SendOTPResponse, VerifyOTPPayload, GoogleAuthPayload, TokenResponse, User } from '../types/auth';

export const sendOtpApi = async (payload: SendOTPPayload): Promise<SendOTPResponse> => {
  const res = await apiClient.post<SendOTPResponse>('/auth/send-otp', payload);
  return res.data;
};

export const verifyOtpApi = async (payload: VerifyOTPPayload): Promise<TokenResponse> => {
  const res = await apiClient.post<TokenResponse>('/auth/verify-otp', payload);
  return res.data;
};

export const googleAuthApi = async (payload: GoogleAuthPayload): Promise<TokenResponse> => {
  const res = await apiClient.post<TokenResponse>('/auth/google', payload);
  return res.data;
};

export const getMeApi = async (): Promise<User> => {
  const res = await apiClient.get<User>('/auth/me');
  return res.data;
};
