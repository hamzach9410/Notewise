import { useState, useEffect, useCallback, useMemo } from 'react';
import { Platform } from 'react-native';
import { useAIStore, AIReminderResult } from '@store/aiStore';
import { AIAdapter, AIReminderResult as AIAdapterResult, AIError } from './types';
import FallbackAI from './fallbackAI';

const fallback = new FallbackAI();

// Simple FNV-1a non-crypto hash for content caching
function fnv1a(str: string): string {
  let hash = 2166136261;
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
  }
  return (hash >>> 0).toString(16);
}

export function useAI(reminderId?: string) {
  const [adapter, setAdapter] = useState<AIAdapter | null>(null);
  const aiStore = useAIStore();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Initialise platform-specific adapter
  useEffect(() => {
    async function init() {
      try {
        const platformAdapter = Platform.select({
          native: () => require('./aiAdapter.native').default,
          default: () => require('./aiAdapter.web').default,
        })();
        const instance = new platformAdapter();
        setAdapter(instance);
      } catch (err) {
        console.warn('AI initialisation failed, using fallback:', err);
        setAdapter(fallback);
      }
    }
    init();
  }, []);

  const loadModel = useCallback(async () => {
    if (!adapter || aiStore.isModelLoaded || aiStore.isModelLoading) return;
    try {
      aiStore.setModelLoading(true);
      await adapter.loadModel((pct) => aiStore.setModelProgress(pct));
      aiStore.setModelLoaded(true);
    } catch (err: any) {
      if (err.code === 'OOM') {
        setAdapter(fallback);
        aiStore.setModelLoaded(true); // Fallback is always loaded
      } else {
        setError(err.message);
      }
    } finally {
      aiStore.setModelLoading(false);
    }
  }, [adapter, aiStore]);

  const processReminder = useCallback(async (reminderId: string, text: string) => {
    if (!adapter || text.length < 5) return;

    const hash = fnv1a(text);
    const cached = aiStore.results[reminderId];
    if (cached && cached.processedAt > Date.now() - 3600000) return; // 1hr cache

    try {
      aiStore.setProcessing(reminderId, true);
      const result = await adapter.parseReminder(text);

      const storeResult: AIReminderResult = {
        title: result.title,
        date: result.date,
        category: result.category,
        processedAt: Date.now()
      };

      aiStore.setResult(reminderId, storeResult);
    } catch (err: any) {
      aiStore.setError(reminderId, err.message);
    }
  }, [adapter, aiStore]);

  return {
    isReady: adapter?.isReady || false,
    isLoading: aiStore.isModelLoading,
    modelVersion: adapter?.modelVersion || 'none',
    error,
    loadModel,
    processReminder
  };
}
