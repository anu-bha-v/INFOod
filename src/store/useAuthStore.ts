import { create } from 'zustand';
import { apiRequest } from '../services/apiClient';
import { clearAuthTokens, getAuthTokens, saveAuthTokens } from '../services/secureStorage';
import { SupportedLanguage, UserProfile, VoiceSpeed } from '../types/models';
import { useAppStore } from './useAppStore';

interface AuthState {
  user: UserProfile | null;
  isLoadingSession: boolean;
  bootstrapSession: () => Promise<void>;
  requestSignupOtp: (email: string) => Promise<{ resendAvailableAt: string; devPreviewOtp?: string }>;
  verifySignupOtp: (email: string, otp: string) => Promise<string>;
  completeSignup: (input: {
    signupToken: string;
    password: string;
    name: string;
    preferredLanguage: SupportedLanguage;
  }) => Promise<void>;
  loginWithPassword: (email: string, password: string) => Promise<void>;
  requestForgotOtp: (email: string) => Promise<{ resendAvailableAt: string; devPreviewOtp?: string }>;
  resetPasswordWithOtp: (email: string, otp: string, newPassword: string) => Promise<void>;
  changePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  updateProfile: (
    patch: Partial<
      Pick<UserProfile, 'name' | 'phone' | 'age' | 'allergies' | 'preferredLanguage' | 'voiceSpeed' | 'healthConditions'>
    >
  ) => Promise<UserProfile>;
  logout: () => Promise<void>;
  deleteAccount: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isLoadingSession: true,

  bootstrapSession: async () => {
    set({ isLoadingSession: true });
    await useAppStore.getState().initLocalPreferences();
    try {
      const { accessToken, refreshToken } = await getAuthTokens();
      if (!accessToken && !refreshToken) {
        set({ user: null, isLoadingSession: false });
        return;
      }
      const res = await apiRequest<{ user: UserProfile }>('/api/users/me');
      useAppStore.getState().setLanguage(res.user.preferredLanguage);
      useAppStore.getState().setVoiceSpeed(res.user.voiceSpeed ?? 'normal');
      set({ user: res.user, isLoadingSession: false });
    } catch {
      set({ user: null, isLoadingSession: false });
    }
  },

  requestSignupOtp: async (email) => {
    return apiRequest<{ resendAvailableAt: string; devPreviewOtp?: string }>(
      '/api/auth/signup/request-otp',
      { method: 'POST', auth: false, body: { email: email.trim().toLowerCase() } }
    );
  },

  verifySignupOtp: async (email, otp) => {
    const res = await apiRequest<{ signupToken: string }>('/api/auth/signup/verify-otp', {
      method: 'POST',
      auth: false,
      body: { email: email.trim().toLowerCase(), otp },
    });
    return res.signupToken;
  },

  completeSignup: async (input) => {
    const res = await apiRequest<{ user: UserProfile; accessToken: string; refreshToken: string }>(
      '/api/auth/signup/complete',
      { method: 'POST', auth: false, body: input }
    );
    await saveAuthTokens(res.accessToken, res.refreshToken);
    useAppStore.getState().setLanguage(res.user.preferredLanguage);
    useAppStore.getState().setVoiceSpeed(res.user.voiceSpeed ?? 'normal');
    set({ user: res.user });
  },

  loginWithPassword: async (email, password) => {
    const res = await apiRequest<{ user: UserProfile; accessToken: string; refreshToken: string }>(
      '/api/auth/login',
      { method: 'POST', auth: false, body: { email: email.trim().toLowerCase(), password } }
    );
    await saveAuthTokens(res.accessToken, res.refreshToken);
    useAppStore.getState().setLanguage(res.user.preferredLanguage);
    useAppStore.getState().setVoiceSpeed(res.user.voiceSpeed ?? 'normal');
    set({ user: res.user });
  },

  requestForgotOtp: async (email) => {
    return apiRequest<{ resendAvailableAt: string; devPreviewOtp?: string }>(
      '/api/auth/forgot-password/request-otp',
      { method: 'POST', auth: false, body: { email: email.trim().toLowerCase() } }
    );
  },

  resetPasswordWithOtp: async (email, otp, newPassword) => {
    const res = await apiRequest<{ user: UserProfile; accessToken: string; refreshToken: string }>(
      '/api/auth/forgot-password/reset',
      {
        method: 'POST',
        auth: false,
        body: { email: email.trim().toLowerCase(), otp, newPassword },
      }
    );
    await saveAuthTokens(res.accessToken, res.refreshToken);
    useAppStore.getState().setLanguage(res.user.preferredLanguage);
    useAppStore.getState().setVoiceSpeed(res.user.voiceSpeed ?? 'normal');
    set({ user: res.user });
  },

  changePassword: async (currentPassword, newPassword) => {
    await apiRequest('/api/auth/change-password', {
      method: 'POST',
      body: { currentPassword, newPassword },
    });
  },

  updateProfile: async (patch) => {
    const res = await apiRequest<{ user: UserProfile }>('/api/users/me', {
      method: 'PATCH',
      body: patch,
    });
    useAppStore.getState().setLanguage(res.user.preferredLanguage);
    useAppStore.getState().setVoiceSpeed((res.user.voiceSpeed ?? 'normal') as VoiceSpeed);
    set({ user: res.user });
    return res.user;
  },

  logout: async () => {
    try {
      const { refreshToken } = await getAuthTokens();
      if (refreshToken) {
        await apiRequest('/api/auth/logout', {
          method: 'POST',
          auth: false,
          body: { refreshToken },
        });
      }
    } catch {
      // Ignore
    }
    await clearAuthTokens();
    set({ user: null });
  },

  deleteAccount: async () => {
    await apiRequest('/api/users/me', { method: 'DELETE' });
    await clearAuthTokens();
    set({ user: null });
  },
}));
