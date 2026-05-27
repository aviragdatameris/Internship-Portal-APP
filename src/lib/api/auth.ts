import { AuthTokens, UserRole } from '@/types/user';
import { authFetch, apiFetch, persistAuthFromResponse } from './client';

export interface RegisterPayload {
  email: string;
  password: string;
  fullName: string;
  role: UserRole;
  phone?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface VerifyRegisterOtpPayload {
  email: string;
  otp: string;
}

export interface RegisterOtpSentResponse {
  requiresVerification: true;
  message: string;
}

export interface GoogleSignInPayload {
  idToken: string;
  role?: UserRole;
}

export interface GoogleSignInResponse extends AuthTokens {
  isNewUser: boolean;
}

export const authApi = {
  requestRegisterOtp: (payload: RegisterPayload) =>
    apiFetch<RegisterOtpSentResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  resendRegisterOtp: (payload: RegisterPayload) =>
    apiFetch<RegisterOtpSentResponse>('/auth/register/resend', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  verifyRegisterOtp: async (payload: VerifyRegisterOtpPayload) => {
    const { data, headers } = await authFetch<AuthTokens>('/auth/register/verify', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    await persistAuthFromResponse(data.accessToken, headers);
    return data;
  },

  login: async (payload: LoginPayload) => {
    const { data, headers } = await authFetch<AuthTokens>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    await persistAuthFromResponse(data.accessToken, headers);
    return data;
  },

  googleSignIn: async (payload: GoogleSignInPayload) => {
    const { data, headers } = await authFetch<GoogleSignInResponse>('/auth/google', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    await persistAuthFromResponse(data.accessToken, headers);
    return data;
  },

  logout: () => apiFetch<void>('/auth/logout', { method: 'POST' }),
};
