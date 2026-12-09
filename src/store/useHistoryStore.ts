import { create } from 'zustand';
import { apiRequest } from '../services/apiClient';
import { loadOfflineHistory, saveOfflineHistory } from '../services/offlineCache';
import { HistoryEntry } from '../types/models';

interface HistoryState {
  items: HistoryEntry[];
  isLoading: boolean;
  isOfflineCache: boolean;
  fetchHistory: () => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  updateFrontImage: (historyId: string, imageDataUrl: string) => Promise<void>;
}

export const useHistoryStore = create<HistoryState>((set, get) => ({
  items: [],
  isLoading: false,
  isOfflineCache: false,

  fetchHistory: async () => {
    set({ isLoading: true });
    try {
      const res = await apiRequest<{ items: HistoryEntry[] }>('/api/history');
      await saveOfflineHistory(res.items);
      set({ items: res.items, isLoading: false, isOfflineCache: false });
    } catch {
      const cached = await loadOfflineHistory();
      set({ items: cached, isLoading: false, isOfflineCache: Boolean(cached.length) });
    }
  },

  deleteItem: async (id) => {
    await apiRequest(`/api/history/${id}`, { method: 'DELETE' });
    const next = get().items.filter((i) => i.id !== id);
    set({ items: next });
    await saveOfflineHistory(next);
  },

  updateFrontImage: async (historyId, imageDataUrl) => {
    const res = await apiRequest<{ item: HistoryEntry }>(`/api/history/${historyId}/front-image`, {
      method: 'PATCH',
      body: { imageDataUrl },
    });
    const next = get().items.map((i) => (i.id === historyId ? res.item : i));
    set({ items: next });
    await saveOfflineHistory(next);
  },
}));
