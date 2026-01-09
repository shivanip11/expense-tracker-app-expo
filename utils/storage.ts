import AsyncStorage from '@react-native-async-storage/async-storage';

export interface StorageGetResult {
  key: string;
  value: string;
  shared: boolean;
}

export interface StorageSetResult {
  key: string;
  value: string;
  shared: boolean;
}

export interface StorageDeleteResult {
  key: string;
  deleted: boolean;
  shared: boolean;
}

export interface StorageListResult {
  keys: string[];
  prefix: string;
  shared: boolean;
}

export const storage = {
  // Get data
  get: async (key: string): Promise<StorageGetResult | null> => {
    try {
      const value = await AsyncStorage.getItem(key);
      return value ? { key, value, shared: false } : null;
    } catch (error) {
      console.error('Storage get error:', error);
      return null;
    }
  },

  // Set data
  set: async (key: string, value: string): Promise<StorageSetResult | null> => {
    try {
      await AsyncStorage.setItem(key, value);
      return { key, value, shared: false };
    } catch (error) {
      console.error('Storage set error:', error);
      return null;
    }
  },

  // Delete data
  delete: async (key: string): Promise<StorageDeleteResult | null> => {
    try {
      await AsyncStorage.removeItem(key);
      return { key, deleted: true, shared: false };
    } catch (error) {
      console.error('Storage delete error:', error);
      return null;
    }
  },

  // List keys
  list: async (prefix = ''): Promise<StorageListResult | null> => {
    try {
      const allKeys = await AsyncStorage.getAllKeys();
      const keys = prefix ? allKeys.filter((key) => key.startsWith(prefix)) : [...allKeys];
      return { keys, prefix, shared: false };
    } catch (error) {
      console.error('Storage list error:', error);
      return null;
    }
  },
};
