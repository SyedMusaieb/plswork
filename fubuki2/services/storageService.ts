
import { get, set, del, clear } from 'idb-keyval';

export const storage = {
  get: async (key: string) => {
    try {
      return await get(key);
    } catch (e) {
      console.error(`DB Read Error [${key}]:`, e);
      return null;
    }
  },
  
  set: async (key: string, value: any) => {
    try {
      await set(key, value);
    } catch (e) {
      console.error(`DB Write Error [${key}]:`, e);
    }
  },

  remove: async (key: string) => {
    try {
      await del(key);
    } catch (e) {
      console.error(`DB Delete Error [${key}]:`, e);
    }
  },

  clearAll: async () => {
    try {
      await clear();
    } catch (e) {
      console.error('DB Clear Error:', e);
    }
  }
};
