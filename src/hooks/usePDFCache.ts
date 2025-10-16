import { useState, useEffect, useCallback } from 'react';
import PDFCacheManager from '../Utils/PDFCacheManager';

/**
 * 🚀 PDF Cache Hook
 * React hook for managing PDF caching with automatic cache management
 */

interface UsePDFCacheOptions {
  enableCache: boolean;
  autoCache: boolean;
  cacheTimeout?: number;
}

interface UsePDFCacheReturn {
  isCached: (documentNumber: string, documentType: string) => Promise<boolean>;
  getCachedPDF: (documentNumber: string, documentType: string) => Promise<string | null>;
  getCachedPDFProgressive: (documentNumber: string, documentType: string, onProgress?: (progress: number) => void) => Promise<string | null>;
  cachePDF: (documentNumber: string, documentType: string, fileName: string, base64Data: string) => Promise<boolean>;
  removeCachedPDF: (documentNumber: string, documentType: string) => Promise<boolean>;
  clearCache: () => Promise<boolean>;
  getCacheStats: () => any;
  cacheManager: PDFCacheManager;
  isReady: boolean;
}

export const usePDFCache = (options: UsePDFCacheOptions = {
  enableCache: true,
  autoCache: true,
  cacheTimeout: 5000
}): UsePDFCacheReturn => {
  const [isReady, setIsReady] = useState(false);
  const [cacheManager] = useState(() => PDFCacheManager.getInstance());

  useEffect(() => {
    const initializeCache = async () => {
      try {
        // Wait a bit for the cache manager to initialize
        await new Promise(resolve => setTimeout(resolve, 100));
        setIsReady(true);
        // console.log('🚀 PDF Cache Hook: Initialized successfully');
      } catch (error) {
        console.error('❌ PDF Cache Hook: Failed to initialize:', error);
        setIsReady(false);
      }
    };

    if (options.enableCache) {
      initializeCache();
    } else {
      setIsReady(true);
    }
  }, [options.enableCache]);

  const isCached = useCallback(async (documentNumber: string, documentType: string): Promise<boolean> => {
    if (!options.enableCache || !isReady) return false;
    
    try {
      return await cacheManager.isCached(documentNumber, documentType);
    } catch (error) {
      console.error('❌ PDF Cache Hook: Error checking cache:', error);
      return false;
    }
  }, [options.enableCache, isReady, cacheManager]);

  const getCachedPDF = useCallback(async (documentNumber: string, documentType: string): Promise<string | null> => {
    if (!options.enableCache || !isReady) return null;
    
    try {
      return await cacheManager.getCachedPDF(documentNumber, documentType);
    } catch (error) {
      console.error('❌ PDF Cache Hook: Error getting cached PDF:', error);
      return null;
    }
  }, [options.enableCache, isReady, cacheManager]);

  const getCachedPDFProgressive = useCallback(async (
    documentNumber: string, 
    documentType: string,
    onProgress?: (progress: number) => void
  ): Promise<string | null> => {
    if (!options.enableCache || !isReady) return null;
    
    try {
      return await cacheManager.getCachedPDFProgressive(documentNumber, documentType, onProgress);
    } catch (error) {
      console.error('❌ PDF Cache Hook: Error getting cached PDF progressively:', error);
      return null;
    }
  }, [options.enableCache, isReady, cacheManager]);

  const cachePDF = useCallback(async (
    documentNumber: string, 
    documentType: string, 
    fileName: string, 
    base64Data: string
  ): Promise<boolean> => {
    if (!options.enableCache || !isReady || !options.autoCache) return false;
    
    try {
      return await cacheManager.cachePDF(documentNumber, documentType, fileName, base64Data);
    } catch (error) {
      console.error('❌ PDF Cache Hook: Error caching PDF:', error);
      return false;
    }
  }, [options.enableCache, isReady, options.autoCache, cacheManager]);

  const removeCachedPDF = useCallback(async (documentNumber: string, documentType: string): Promise<boolean> => {
    if (!options.enableCache || !isReady) return false;
    
    try {
      return await cacheManager.removeCachedPDF(documentNumber, documentType);
    } catch (error) {
      console.error('❌ PDF Cache Hook: Error removing cached PDF:', error);
      return false;
    }
  }, [options.enableCache, isReady, cacheManager]);

  const clearCache = useCallback(async (): Promise<boolean> => {
    if (!options.enableCache || !isReady) return false;
    
    try {
      return await cacheManager.clearCache();
    } catch (error) {
      console.error('❌ PDF Cache Hook: Error clearing cache:', error);
      return false;
    }
  }, [options.enableCache, isReady, cacheManager]);

  const getCacheStats = useCallback(() => {
    if (!options.enableCache || !isReady) return null;
    
    try {
      return cacheManager.getCacheStats();
    } catch (error) {
      console.error('❌ PDF Cache Hook: Error getting cache stats:', error);
      return null;
    }
  }, [options.enableCache, isReady, cacheManager]);

  return {
    isCached,
    getCachedPDF,
    getCachedPDFProgressive,
    cachePDF,
    removeCachedPDF,
    clearCache,
    getCacheStats,
    cacheManager,
    isReady
  };
};

export default usePDFCache;
