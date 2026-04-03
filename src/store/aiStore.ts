import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';
import { enableMapSet } from 'immer';

enableMapSet();

export interface AIReminderResult {
  title: string;
  date: Date;
  category: string;
  processedAt: number;
}

interface AIState {
  results: Record<string, AIReminderResult>;
  processing: Set<string>;
  errors: Record<string, string>;
  isModelLoaded: boolean;
  isModelLoading: boolean;
  modelLoadProgress: number;
  
  setResult: (reminderId: string, result: AIReminderResult) => void;
  setProcessing: (reminderId: string, isProcessing: boolean) => void;
  setError: (reminderId: string, error: string | null) => void;
  setModelLoaded: (loaded: boolean) => void;
  setModelLoading: (loading: boolean) => void;
  setModelProgress: (progress: number) => void;
}

export const useAIStore = create<AIState>()(
  immer((set) => ({
    results: {},
    processing: new Set(),
    errors: {},
    isModelLoaded: false,
    isModelLoading: false,
    modelLoadProgress: 0,

    setResult: (reminderId, result) => {
      set(state => {
        state.results[reminderId] = result;
        state.processing.delete(reminderId);
        delete state.errors[reminderId];
      });
    },

    setProcessing: (reminderId, isProcessing) => {
      set(state => {
        if (isProcessing) {
          state.processing.add(reminderId);
        } else {
          state.processing.delete(reminderId);
        }
      });
    },

    setError: (reminderId, error) => {
      set(state => {
        if (error) {
          state.errors[reminderId] = error;
        } else {
          delete state.errors[reminderId];
        }
        state.processing.delete(reminderId);
      });
    },

    setModelLoaded: (loaded) => {
      set(state => { state.isModelLoaded = loaded; });
    },

    setModelLoading: (loading) => {
      set(state => { state.isModelLoading = loading; });
    },

    setModelProgress: (progress) => {
      set(state => { state.modelLoadProgress = progress; });
    },
  }))
);
