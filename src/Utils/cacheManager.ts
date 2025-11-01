import {createMMKV} from 'react-native-mmkv';

// Create MMKV instance for booking cache persistence
// Using react-native-mmkv v4.0.0 API
export const cacheStorage = createMMKV({
  id: 'ramky-booking-cache',
});

export interface CacheEntry<T> {
  data: T;
  ts: number;
  apiStatus?: 'success' | 'partial' | 'fallback';
  ttl?: number;
}

/**
 * Save cache entry to MMKV disk storage
 */
export const saveToDisk = (key: string, entry: CacheEntry<any>): void => {
  try {
    cacheStorage.set(key, JSON.stringify(entry));
  } catch (error) {
    console.error(`❌ Failed to save cache to disk: ${key}`, error);
  }
};

/**
 * Load cache entry from MMKV disk storage
 */
export const loadFromDisk = <T>(key: string): CacheEntry<T> | null => {
  try {
    const data = cacheStorage.getString(key);
    if (!data) return null;
    return JSON.parse(data) as CacheEntry<T>;
  } catch (error) {
    console.error(`❌ Failed to load cache from disk: ${key}`, error);
    return null;
  }
};

/**
 * Delete cache entry from MMKV disk storage
 */
export const deleteFromDisk = (key: string): void => {
  try {
    cacheStorage.remove(key); // v4.0.0 uses remove() instead of delete()
  } catch (error) {
    console.error(`❌ Failed to delete cache from disk: ${key}`, error);
  }
};

/**
 * Get all cache keys from MMKV
 */
export const getAllCacheKeys = (): string[] => {
  try {
    return cacheStorage.getAllKeys();
  } catch (error) {
    console.error(`❌ Failed to get all cache keys`, error);
    return [];
  }
};

/**
 * Clear all cache from MMKV (useful for debugging/testing)
 */
export const clearAllCache = (): void => {
  try {
    cacheStorage.clearAll();
    console.log('✅ All cache cleared from disk');
  } catch (error) {
    console.error('❌ Failed to clear cache', error);
  }
};

/**
 * Get cache storage statistics
 */
export const getCacheStats = () => {
  try {
    const allKeys = getAllCacheKeys();
    const applicantKeys = allKeys.filter(k => k.startsWith('applicants_'));
    const statementKeys = allKeys.filter(k => k.startsWith('statement_'));
    
    return {
      total: allKeys.length,
      applicants: applicantKeys.length,
      statements: statementKeys.length,
    };
  } catch (error) {
    console.error('❌ Failed to get cache stats', error);
    return { total: 0, applicants: 0, statements: 0 };
  }
};

