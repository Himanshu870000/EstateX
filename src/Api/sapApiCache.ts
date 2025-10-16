/**
 * SAP API Cache Manager
 * Provides in-memory and persistent caching for SAP API responses
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiresIn: number;
}

class SAPAPICache {
  private memoryCache: Map<string, CacheEntry<any>> = new Map();
  private readonly CACHE_PREFIX = '@sap_api_cache:';
  
  // Cache duration: 5 minutes for invoice data
  private readonly DEFAULT_TTL = 5 * 60 * 1000;
  
  /**
   * Get cached data
   * Checks memory cache first, then persistent storage
   */
  async get<T>(key: string): Promise<T | null> {
    // Check memory cache first (fastest)
    const memEntry = this.memoryCache.get(key);
    if (memEntry && Date.now() - memEntry.timestamp < memEntry.expiresIn) {
      // console.log('📦 Cache HIT (memory):', key);
      return memEntry.data;
    }
    
    // Check persistent cache
    try {
      const cached = await AsyncStorage.getItem(this.CACHE_PREFIX + key);
      if (cached) {
        const entry: CacheEntry<T> = JSON.parse(cached);
        if (Date.now() - entry.timestamp < entry.expiresIn) {
          // console.log('📦 Cache HIT (storage):', key);
          // Restore to memory cache for faster future access
          this.memoryCache.set(key, entry);
          return entry.data;
        } else {
          // Expired, remove it
          await AsyncStorage.removeItem(this.CACHE_PREFIX + key);
        }
      }
    } catch (error) {
      console.error('📦 Cache read error:', error);
    }
    
    // console.log('📦 Cache MISS:', key);
    return null;
  }
  
  /**
   * Set cache data
   * Stores in both memory and persistent storage
   */
  async set<T>(key: string, data: T, ttl: number = this.DEFAULT_TTL): Promise<void> {
    const entry: CacheEntry<T> = {
      data,
      timestamp: Date.now(),
      expiresIn: ttl
    };
    
    // Store in memory cache
    this.memoryCache.set(key, entry);
    
    // Store in AsyncStorage for persistence
    try {
      await AsyncStorage.setItem(
        this.CACHE_PREFIX + key,
        JSON.stringify(entry)
      );
      // console.log('📦 Cache SET:', key, `(TTL: ${ttl}ms)`);
    } catch (error) {
      console.error('📦 Cache write error:', error);
    }
  }
  
  /**
   * Invalidate cache entries matching pattern
   */
  async invalidate(pattern: string): Promise<void> {
    // console.log('📦 Cache INVALIDATE pattern:', pattern);
    
    // Clear from memory cache
    const keysToDelete: string[] = [];
    for (const key of this.memoryCache.keys()) {
      if (key.includes(pattern)) {
        keysToDelete.push(key);
      }
    }
    
    keysToDelete.forEach(key => {
      this.memoryCache.delete(key);
      // console.log('📦 Deleted from memory:', key);
    });
    
    // Clear from persistent cache
    try {
      const keys = await AsyncStorage.getAllKeys();
      const matchingKeys = keys.filter(k => 
        k.startsWith(this.CACHE_PREFIX) && k.includes(pattern)
      );
      
      if (matchingKeys.length > 0) {
        await AsyncStorage.multiRemove(matchingKeys);
        // console.log('📦 Deleted from storage:', matchingKeys.length, 'entries');
      }
    } catch (error) {
      console.error('📦 Cache invalidation error:', error);
    }
  }
  
  /**
   * Clear all cache
   */
  async clear(): Promise<void> {
    // console.log('📦 Cache CLEAR ALL');
    
    // Clear memory cache
    this.memoryCache.clear();
    
    // Clear persistent cache
    try {
      const keys = await AsyncStorage.getAllKeys();
      const cacheKeys = keys.filter(k => k.startsWith(this.CACHE_PREFIX));
      
      if (cacheKeys.length > 0) {
        await AsyncStorage.multiRemove(cacheKeys);
        // console.log('📦 Cleared', cacheKeys.length, 'cache entries');
      }
    } catch (error) {
      console.error('📦 Cache clear error:', error);
    }
  }
  
  /**
   * Get cache statistics
   */
  getStats() {
    return {
      memoryCacheSize: this.memoryCache.size,
      memoryKeys: Array.from(this.memoryCache.keys())
    };
  }
}

// Export singleton instance
export const sapCache = new SAPAPICache();

