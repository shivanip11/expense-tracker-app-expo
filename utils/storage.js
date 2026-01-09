import AsyncStorage from '@react-native-async-storage/async-storage';

export const storage = {
  // Get data
  get: async (key) => {
    try {
      const value = await AsyncStorage.getItem(key);
      return value ? { key, value, shared: false } : null;
    } catch (error) {
      console.error('Storage get error:', error);
      return null;
    }
  },
  

  // Set data
  set: async (key, value) => {
    try {
      await AsyncStorage.setItem(key, value);
      return { key, value, shared: false };
    } catch (error) {
      console.error('Storage set error:', error);
      return null;
    }
  },

  // Delete data
  delete: async (key) => {
    try {
      await AsyncStorage.removeItem(key);
      return { key, deleted: true, shared: false };
    } catch (error) {
      console.error('Storage delete error:', error);
      return null;
    }
  },

  // List keys
  list: async (prefix = '') => {
    try {
      const allKeys = await AsyncStorage.getAllKeys();
      const keys = prefix 
        ? allKeys.filter(key => key.startsWith(prefix))
        : allKeys;
      return { keys, prefix, shared: false };
    } catch (error) {
      console.error('Storage list error:', error);
      return null;
    }
  }
};