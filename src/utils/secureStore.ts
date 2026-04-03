import * as ExpoSecureStore from 'expo-secure-store';

export const SecureStore = {
  getItemAsync: async (key: string): Promise<string | null> => {
    return ExpoSecureStore.getItemAsync(key);
  },
  setItemAsync: async (key: string, value: string): Promise<void> => {
    return ExpoSecureStore.setItemAsync(key, value);
  },
  deleteItemAsync: async (key: string): Promise<void> => {
    return ExpoSecureStore.deleteItemAsync(key);
  }
};
