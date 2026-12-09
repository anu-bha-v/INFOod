import { create } from 'zustand';
import { apiRequest } from '../services/apiClient';
import { HealthGuidance, SupportedLanguage } from '../types/models';

interface HealthState {
  activeCondition: string;
  conditions: string[];
  guidance: HealthGuidance | null;
  isLoadingGuidance: boolean;
  error: string | null;
  setActiveCondition: (condition: string) => void;
  fetchGuidance: (condition: string, language: SupportedLanguage) => Promise<HealthGuidance>;
}

export const useHealthStore = create<HealthState>((set) => ({
  activeCondition: '',
  conditions: ['Cold', 'Fever', 'Cough', 'Acidity', 'Diabetes', 'BP', 'Pregnancy', 'Child'],
  guidance: null,
  isLoadingGuidance: false,
  error: null,

  setActiveCondition: (activeCondition) => set({ activeCondition }),

  fetchGuidance: async (condition, language) => {
    set({ isLoadingGuidance: true, error: null, activeCondition: condition });
    try {
      const res = await apiRequest<{ guidance: HealthGuidance }>('/api/health-mode/guidance', {
        method: 'POST',
        body: { condition, language },
      });
      set({ guidance: res.guidance, isLoadingGuidance: false });
      return res.guidance;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to load guidance';
      set({ error: msg, isLoadingGuidance: false });
      throw err;
    }
  },
}));
