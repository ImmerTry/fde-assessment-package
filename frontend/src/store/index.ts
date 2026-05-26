import { create } from 'zustand';
import * as api from '../api';
import type { WorkItem, WorkItemSummary, AIAnalysisResult } from '../types';

interface AppState {
  // Work items
  items: WorkItemSummary[];
  itemsLoading: boolean;
  itemsError: string | null;

  // Selected item detail
  selectedItemId: string | null;
  selectedItem: WorkItem | null;
  detailLoading: boolean;
  detailError: string | null;

  // Clarifications
  clarificationLoading: boolean;

  // AI analysis
  aiResult: AIAnalysisResult | null;
  aiLoading: boolean;
  aiError: string | null;

  // Toast
  toast: { message: string; type: 'success' | 'error' | 'info' } | null;

  // Actions
  loadItems: () => Promise<void>;
  selectItem: (id: string) => Promise<void>;
  clearSelection: () => void;
  transition: (targetStatus: string) => Promise<boolean>;
  addClarification: (content: string, severity: string) => Promise<void>;
  resolveClarification: (id: string, answer?: string) => Promise<void>;
  runAIAnalysis: () => Promise<void>;
  clearAIResult: () => void;
  showToast: (message: string, type: 'success' | 'error' | 'info') => void;
  clearToast: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  items: [],
  itemsLoading: false,
  itemsError: null,
  selectedItemId: null,
  selectedItem: null,
  detailLoading: false,
  detailError: null,
  clarificationLoading: false,
  aiResult: null,
  aiLoading: false,
  aiError: null,
  toast: null,

  loadItems: async () => {
    set({ itemsLoading: true, itemsError: null });
    try {
      const items = await api.fetchWorkItems();
      set({ items, itemsLoading: false });
    } catch (e: any) {
      set({ itemsError: e.message, itemsLoading: false });
    }
  },

  selectItem: async (id: string) => {
    set({ selectedItemId: id, detailLoading: true, detailError: null, aiResult: null });
    try {
      const item = await api.fetchWorkItem(id);
      set({ selectedItem: item, detailLoading: false });
    } catch (e: any) {
      set({ detailError: e.message, detailLoading: false });
    }
  },

  clearSelection: () => {
    set({ selectedItemId: null, selectedItem: null, aiResult: null });
  },

  transition: async (targetStatus: string) => {
    const { selectedItemId } = get();
    if (!selectedItemId) return false;
    try {
      const updated = await api.transitionWorkItem(selectedItemId, targetStatus);
      set({ selectedItem: updated });
      get().loadItems();
      get().showToast(`状态已流转为 ${targetStatus}`, 'success');
      return true;
    } catch (e: any) {
      get().showToast(e.message, 'error');
      return false;
    }
  },

  addClarification: async (content: string, severity: string) => {
    const { selectedItemId } = get();
    if (!selectedItemId) return;
    set({ clarificationLoading: true });
    try {
      await api.createClarification(selectedItemId, content, severity);
      const item = await api.fetchWorkItem(selectedItemId);
      set({ selectedItem: item, clarificationLoading: false });
      get().loadItems();
      get().showToast('澄清问题已添加', 'success');
    } catch (e: any) {
      set({ clarificationLoading: false });
      get().showToast(e.message, 'error');
    }
  },

  resolveClarification: async (id: string, answer?: string) => {
    const { selectedItemId } = get();
    try {
      await api.updateClarification(id, { status: 'resolved', answer });
      if (selectedItemId) {
        const item = await api.fetchWorkItem(selectedItemId);
        set({ selectedItem: item });
      }
      get().showToast('澄清问题已标记为解决', 'success');
    } catch (e: any) {
      get().showToast(e.message, 'error');
    }
  },

  runAIAnalysis: async () => {
    const { selectedItemId } = get();
    if (!selectedItemId) return;
    set({ aiLoading: true, aiError: null, aiResult: null });
    try {
      const result = await api.analyzeWorkItem(selectedItemId);
      set({ aiResult: result, aiLoading: false });
    } catch (e: any) {
      set({ aiError: e.message, aiLoading: false });
    }
  },

  clearAIResult: () => set({ aiResult: null, aiError: null }),

  showToast: (message, type) => {
    set({ toast: { message, type } });
    setTimeout(() => get().clearToast(), 3000);
  },

  clearToast: () => set({ toast: null }),
}));
