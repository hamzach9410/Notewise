/**
 * Web Polyfill for expo-secure-store.
 * Uses localStorage as a web fallback since SecureStore relies on native iOS/Android modules.
 * Note: localStorage is NOT cryptographically secure, but it suffices for the web demo functionality.
 */
export const SecureStore = {
  getItemAsync: async (key: string): Promise<string | null> => {
    return localStorage.getItem(key);
  },
  setItemAsync: async (key: string, value: string): Promise<void> => {
    localStorage.setItem(key, value);
  },
  deleteItemAsync: async (key: string): Promise<void> => {
    localStorage.removeItem(key);
  }
};
