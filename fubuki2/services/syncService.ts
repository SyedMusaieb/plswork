
import { storage } from './storageService';

// The keys we want to sync
const STORAGE_KEYS = [
  'lnt_settings',
  'lnt_messages',
  'lnt_knowledge',
  'lnt_tasks',
  'lnt_deadlines',
  'lnt_journal'
];

export const bundleData = async () => {
  const bundle: { [key: string]: any } = {
    timestamp: Date.now(),
    version: '1.0',
    data: {}
  };

  for (const key of STORAGE_KEYS) {
    const item = await storage.get(key);
    if (item) {
      bundle.data[key] = item;
    }
  }

  return JSON.stringify(bundle);
};

export const restoreData = async (jsonString: string): Promise<boolean> => {
  try {
    const bundle = JSON.parse(jsonString);
    if (!bundle.data) return false;

    for (const key of Object.keys(bundle.data)) {
      if (STORAGE_KEYS.includes(key) && bundle.data[key]) {
        await storage.set(key, bundle.data[key]);
      }
    }
    return true;
  } catch (e) {
    console.error("Restore failed", e);
    return false;
  }
};

export const pushToCloud = async (url: string, key: string, dataStr: string) => {
  try {
    const res = await fetch(url, {
      method: 'PUT', // Standard for many simple JSON stores (or POST)
      headers: {
        'Content-Type': 'application/json',
        'X-Access-Key': key || '',
        'Authorization': `Bearer ${key}` // Fallback for some APIs
      },
      body: dataStr
    });
    return res.ok;
  } catch (e) {
    console.error("Cloud push failed", e);
    return false;
  }
};

export const pullFromCloud = async (url: string, key: string) => {
  try {
    const res = await fetch(url, {
      method: 'GET',
      headers: {
        'X-Access-Key': key || '',
        'Authorization': `Bearer ${key}`
      }
    });
    if (!res.ok) return null;
    const data = await res.json();
    
    // Some JSON bins wrap data in 'record' or similar. 
    // We assume the raw body IS our bundle or bundle is inside 'record'
    if (data.record && data.record.data) return JSON.stringify(data.record);
    if (data.data) return JSON.stringify(data);
    
    // Fallback: assume the whole response is the bundle
    return JSON.stringify(data);
  } catch (e) {
    console.error("Cloud pull failed", e);
    return null;
  }
};
