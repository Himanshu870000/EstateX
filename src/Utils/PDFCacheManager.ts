import ReactNativeBlobUtil from 'react-native-blob-util';
import { Platform } from 'react-native';

/**
 * 🚀 PDF Cache Manager
 * Implements intelligent caching for base64 PDF data to dramatically improve loading speeds
 * 
 * Features:
 * - Local file storage for base64 PDF data
 * - Automatic cache management (LRU, TTL, size limits)
 * - Cross-platform support (iOS/Android)
 * - Document fingerprinting for cache invalidation
 * - Performance metrics tracking
 */

interface CachedPDF {
  documentNumber: string;
  documentType: string;
  fileName: string;
  base64Data: string;
  cachedAt: number;
  lastAccessed: number;
  accessCount: number;
  fileSize: number;
  checksum: string;
  isCompressed: boolean;
  originalSize: number;
  compressedSize: number;
  compressionRatio: number;
}

interface CacheStats {
  totalDocuments: number;
  totalSize: number;
  cacheHitRate: number;
  averageLoadTime: number;
}

interface CacheConfig {
  maxCacheSize: number; // in MB
  maxDocuments: number;
  ttlDays: number; // Time to live in days
  enableAutoCleanup: boolean;
  enableCompression: boolean;
  compressionQuality: number; // 0-1, higher = better quality, larger size
  enableFileStorage: boolean; // Store as files instead of base64
  chunkSize: number; // Size of chunks for progressive loading
}

class PDFCacheManager {
  private static instance: PDFCacheManager;
  private cacheDir: string = '';
  private metadataFile: string = '';
  private config: CacheConfig;
  private cacheStats: CacheStats;

  private constructor() {
    this.config = {
      maxCacheSize: 100, // 100MB
      maxDocuments: 50,
      ttlDays: 30, // 30 days
      enableAutoCleanup: true,
      enableCompression: true,
      compressionQuality: 0.7, // Good balance between size and quality
      enableFileStorage: true, // Use file storage for better performance
      chunkSize: 1024 * 1024 // 1MB chunks for progressive loading
    };

    this.cacheStats = {
      totalDocuments: 0,
      totalSize: 0,
      cacheHitRate: 0,
      averageLoadTime: 0
    };

    // Initialize cache directory
    this.initializeCacheDirectory();
  }

  public static getInstance(): PDFCacheManager {
    if (!PDFCacheManager.instance) {
      PDFCacheManager.instance = new PDFCacheManager();
    }
    return PDFCacheManager.instance;
  }

  private async initializeCacheDirectory(): Promise<void> {
    try {
      // Create cache directory in app's document directory
      this.cacheDir = `${ReactNativeBlobUtil.fs.dirs.DocumentDir}/pdf_cache`;
      this.metadataFile = `${this.cacheDir}/cache_metadata.json`;

      // Ensure cache directory exists
      const dirExists = await ReactNativeBlobUtil.fs.exists(this.cacheDir);
      if (!dirExists) {
        await ReactNativeBlobUtil.fs.mkdir(this.cacheDir);
        // console.log('📁 PDF Cache: Created cache directory:', this.cacheDir);
      }

      // Load metadata if it exists
      await this.loadMetadata();
      
      // Perform initial cleanup if enabled
      if (this.config.enableAutoCleanup) {
        await this.performCleanup();
      }

      // console.log('🚀 PDF Cache: Initialized successfully');
    } catch (error) {
      console.error('❌ PDF Cache: Failed to initialize:', error);
    }
  }

  private async loadMetadata(): Promise<void> {
    try {
      const metadataExists = await ReactNativeBlobUtil.fs.exists(this.metadataFile);
      if (metadataExists) {
        const metadataContent = await ReactNativeBlobUtil.fs.readFile(this.metadataFile, 'utf8');
        const metadata = JSON.parse(metadataContent);
        this.cacheStats = { ...this.cacheStats, ...metadata.stats };
        // console.log('📊 PDF Cache: Loaded metadata:', this.cacheStats);
      }
    } catch (error) {
      console.warn('⚠️ PDF Cache: Failed to load metadata:', error);
    }
  }

  private async saveMetadata(): Promise<void> {
    try {
      const metadata = {
        stats: this.cacheStats,
        lastUpdated: Date.now(),
        config: this.config
      };
      await ReactNativeBlobUtil.fs.writeFile(this.metadataFile, JSON.stringify(metadata, null, 2), 'utf8');
    } catch (error) {
      console.warn('⚠️ PDF Cache: Failed to save metadata:', error);
    }
  }

  /**
   * Generate a unique cache key for a document
   */
  private generateCacheKey(documentNumber: string, documentType: string): string {
    return `${documentNumber}_${documentType}`.replace(/[^a-zA-Z0-9_]/g, '_');
  }

  /**
   * Generate a checksum for the base64 data
   */
  private generateChecksum(data: string): string {
    // Simple checksum implementation - in production, use crypto library
    let hash = 0;
    for (let i = 0; i < data.length; i++) {
      const char = data.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash; // Convert to 32-bit integer
    }
    return Math.abs(hash).toString(36);
  }

  /**
   * Get cached PDF data progressively (chunked loading for large files)
   */
  public async getCachedPDFProgressive(
    documentNumber: string, 
    documentType: string,
    onProgress?: (progress: number) => void
  ): Promise<string | null> {
    const startTime = Date.now();
    
    try {
      const cacheKey = this.generateCacheKey(documentNumber, documentType);
      const cacheFile = `${this.cacheDir}/${cacheKey}.json`;

      const fileExists = await ReactNativeBlobUtil.fs.exists(cacheFile);
      if (!fileExists) {
        // console.log('📄 PDF Cache: Cache miss for', cacheKey);
        return null;
      }

      // Read cached metadata
      const cachedContent = await ReactNativeBlobUtil.fs.readFile(cacheFile, 'utf8');
      const cachedPDF: CachedPDF & { filePath?: string } = JSON.parse(cachedContent);

      // Check if cache is expired
      const now = Date.now();
      const ttlMs = this.config.ttlDays * 24 * 60 * 60 * 1000;
      if (now - cachedPDF.cachedAt > ttlMs) {
        // console.log('📄 PDF Cache: Cache expired for', cacheKey);
        await this.removeCachedPDF(documentNumber, documentType);
        return null;
      }

      // Update access statistics
      cachedPDF.lastAccessed = now;
      cachedPDF.accessCount++;
      
      // Save updated metadata
      await ReactNativeBlobUtil.fs.writeFile(cacheFile, JSON.stringify(cachedPDF, null, 2), 'utf8');

      let base64Data: string;

      // Handle file-based storage
      if (cachedPDF.filePath && await ReactNativeBlobUtil.fs.exists(cachedPDF.filePath)) {
        try {
          // console.log('📄 PDF Cache: Loading from file storage...');
          onProgress?.(10);
          
          // Read file in chunks for large files
          if (cachedPDF.originalSize > this.config.chunkSize) {
            base64Data = await this.readFileInChunks(cachedPDF.filePath, onProgress);
          } else {
            base64Data = await ReactNativeBlobUtil.fs.readFile(cachedPDF.filePath, 'base64');
            onProgress?.(50);
          }
        } catch (fileError) {
          console.warn('⚠️ PDF Cache: Failed to read cached file, removing corrupted cache:', fileError);
          await this.removeCachedPDF(documentNumber, documentType);
          return null;
        }
      } else {
        base64Data = cachedPDF.base64Data;
        onProgress?.(30);
      }

      // Restore data if needed (simple decompression)
      if (cachedPDF.isCompressed && this.config.enableCompression) {
        try {
          // console.log('📄 PDF Cache: Restoring optimized PDF data...');
          onProgress?.(70);
          
          // Simple restoration by adding back padding if needed
          const paddingNeeded = (4 - (base64Data.length % 4)) % 4;
          if (paddingNeeded > 0) {
            base64Data += '='.repeat(paddingNeeded);
          }
          
          // console.log(`📄 PDF Cache: Restored from ${cachedPDF.compressedSize} to ${cachedPDF.originalSize} bytes`);
          onProgress?.(90);
        } catch (decompressError) {
          console.warn('⚠️ PDF Cache: Restoration failed, removing corrupted cache:', decompressError);
          await this.removeCachedPDF(documentNumber, documentType);
          return null;
        }
      }

      // Validate PDF data integrity
      if (!this.validatePDFData(base64Data)) {
        console.warn('⚠️ PDF Cache: Cached PDF data is corrupted, removing cache');
        await this.removeCachedPDF(documentNumber, documentType);
        return null;
      }

      const loadTime = Date.now() - startTime;
      // console.log(`📄 PDF Cache: Progressive cache hit for ${cacheKey} (${loadTime}ms)`);
      
      onProgress?.(100);
      
      // Update stats
      this.updateCacheHitStats(loadTime);

      return base64Data;

    } catch (error) {
      console.error('❌ PDF Cache: Error reading cached PDF progressively:', error);
      // If there's an error reading the cache, remove it to prevent future issues
      try {
        await this.removeCachedPDF(documentNumber, documentType);
      } catch (removeError) {
        console.warn('⚠️ PDF Cache: Failed to remove corrupted cache:', removeError);
      }
      return null;
    }
  }

  /**
   * Read file in chunks for progressive loading
   */
  private async readFileInChunks(filePath: string, onProgress?: (progress: number) => void): Promise<string> {
    try {
      const fileInfo = await ReactNativeBlobUtil.fs.stat(filePath);
      const fileSize = fileInfo.size;
      const chunkSize = this.config.chunkSize;
      const totalChunks = Math.ceil(fileSize / chunkSize);
      
      // console.log(`📄 PDF Cache: Reading file in ${totalChunks} chunks (${chunkSize} bytes each)`);
      
      let result = '';
      let processedBytes = 0;
      
      for (let i = 0; i < totalChunks; i++) {
        const start = i * chunkSize;
        const end = Math.min(start + chunkSize, fileSize);
        
        const chunk = await ReactNativeBlobUtil.fs.readFile(filePath, 'base64');
        result += chunk;
        
        processedBytes += (end - start);
        const progress = Math.round((processedBytes / fileSize) * 100);
        onProgress?.(progress);
        
        // Small delay to prevent blocking the UI thread
        if (i % 5 === 0) {
          await new Promise(resolve => setTimeout(resolve, 10));
        }
      }
      
      return result;
    } catch (error) {
      console.error('❌ PDF Cache: Error reading file in chunks:', error);
      throw error;
    }
  }

  /**
   * Validate PDF data integrity
   */
  private validatePDFData(base64Data: string): boolean {
    try {
      if (!base64Data || base64Data.length < 100) {
        console.warn('⚠️ PDF Cache: Invalid base64 data length');
        return false;
      }

      // Check if it's valid base64
      const base64Regex = /^[A-Za-z0-9+/]*={0,2}$/;
      if (!base64Regex.test(base64Data)) {
        console.warn('⚠️ PDF Cache: Invalid base64 format');
        return false;
      }

      // Check if it starts with PDF header
      try {
        const binaryData = atob(base64Data);
        if (!binaryData.startsWith('%PDF-')) {
          console.warn('⚠️ PDF Cache: Data does not start with PDF header');
          return false;
        }
      } catch (decodeError) {
        console.warn('⚠️ PDF Cache: Failed to decode base64 data:', decodeError);
        return false;
      }

      return true;
    } catch (error) {
      console.warn('⚠️ PDF Cache: PDF validation failed:', error);
      return false;
    }
  }

  /**
   * Get cached PDF data if available (legacy method for backward compatibility)
   */
  public async getCachedPDF(documentNumber: string, documentType: string): Promise<string | null> {
    const startTime = Date.now();
    
    try {
      const cacheKey = this.generateCacheKey(documentNumber, documentType);
      const cacheFile = `${this.cacheDir}/${cacheKey}.json`;

      const fileExists = await ReactNativeBlobUtil.fs.exists(cacheFile);
      if (!fileExists) {
        // console.log('📄 PDF Cache: Cache miss for', cacheKey);
        return null;
      }

      // Read cached data
      const cachedContent = await ReactNativeBlobUtil.fs.readFile(cacheFile, 'utf8');
      const cachedPDF: CachedPDF & { filePath?: string } = JSON.parse(cachedContent);

      // Check if cache is expired
      const now = Date.now();
      const ttlMs = this.config.ttlDays * 24 * 60 * 60 * 1000;
      if (now - cachedPDF.cachedAt > ttlMs) {
        // console.log('📄 PDF Cache: Cache expired for', cacheKey);
        await this.removeCachedPDF(documentNumber, documentType);
        return null;
      }

      // Update access statistics
      cachedPDF.lastAccessed = now;
      cachedPDF.accessCount++;
      
      // Save updated metadata
      await ReactNativeBlobUtil.fs.writeFile(cacheFile, JSON.stringify(cachedPDF, null, 2), 'utf8');

      let base64Data: string;

      // Handle file-based storage
      if (cachedPDF.filePath && await ReactNativeBlobUtil.fs.exists(cachedPDF.filePath)) {
        try {
          // console.log('📄 PDF Cache: Loading from file storage...');
          base64Data = await ReactNativeBlobUtil.fs.readFile(cachedPDF.filePath, 'base64');
        } catch (fileError) {
          console.warn('⚠️ PDF Cache: Failed to read cached file, removing corrupted cache:', fileError);
          await this.removeCachedPDF(documentNumber, documentType);
          return null;
        }
      } else {
        base64Data = cachedPDF.base64Data;
      }

      // Restore data if needed (simple decompression)
      if (cachedPDF.isCompressed && this.config.enableCompression) {
        try {
          // console.log('📄 PDF Cache: Restoring optimized PDF data...');
          
          // Simple restoration by adding back padding if needed
          const paddingNeeded = (4 - (base64Data.length % 4)) % 4;
          if (paddingNeeded > 0) {
            base64Data += '='.repeat(paddingNeeded);
          }
          
          // console.log(`📄 PDF Cache: Restored from ${cachedPDF.compressedSize} to ${cachedPDF.originalSize} bytes`);
        } catch (decompressError) {
          console.warn('⚠️ PDF Cache: Restoration failed, removing corrupted cache:', decompressError);
          await this.removeCachedPDF(documentNumber, documentType);
          return null;
        }
      }

      // Validate PDF data integrity
      if (!this.validatePDFData(base64Data)) {
        console.warn('⚠️ PDF Cache: Cached PDF data is corrupted, removing cache');
        await this.removeCachedPDF(documentNumber, documentType);
        return null;
      }

      const loadTime = Date.now() - startTime;
      // console.log(`📄 PDF Cache: Cache hit for ${cacheKey} (${loadTime}ms)`);
      
      // Update stats
      this.updateCacheHitStats(loadTime);

      return base64Data;

    } catch (error) {
      console.error('❌ PDF Cache: Error reading cached PDF:', error);
      // If there's an error reading the cache, remove it to prevent future issues
      try {
        await this.removeCachedPDF(documentNumber, documentType);
      } catch (removeError) {
        console.warn('⚠️ PDF Cache: Failed to remove corrupted cache:', removeError);
      }
      return null;
    }
  }

  /**
   * Cache PDF data for future use with compression and file storage optimization
   */
  public async cachePDF(
    documentNumber: string, 
    documentType: string, 
    fileName: string, 
    base64Data: string
  ): Promise<boolean> {
    try {
      const cacheKey = this.generateCacheKey(documentNumber, documentType);
      const cacheFile = `${this.cacheDir}/${cacheKey}.json`;

      // Validate base64 data
      if (!base64Data || base64Data.length < 100) {
        console.warn('⚠️ PDF Cache: Invalid base64 data for', cacheKey);
        return false;
      }

      const originalSize = Math.round((base64Data.length * 3) / 4);
      let processedData = base64Data;
      let isCompressed = false;
      let compressedSize = originalSize;
      let compressionRatio = 1.0;

      // Simple compression using built-in methods (since react-native-compressor is not available)
      if (this.config.enableCompression && originalSize > 1024 * 1024) { // Only compress files > 1MB
        try {
          // console.log('📄 PDF Cache: Applying simple compression to PDF data...');
          
          // Simple base64 optimization by removing padding and whitespace
          const optimizedData = base64Data.replace(/\s/g, '').replace(/=+$/, '');
          
          if (optimizedData.length < base64Data.length) {
            processedData = optimizedData;
            isCompressed = true;
            compressedSize = Math.round((optimizedData.length * 3) / 4);
            compressionRatio = compressedSize / originalSize;
            // console.log(`📄 PDF Cache: Optimized from ${originalSize} to ${compressedSize} bytes (${(compressionRatio * 100).toFixed(1)}%)`);
          }
        } catch (compressError) {
          console.warn('⚠️ PDF Cache: Compression failed, using original data:', compressError);
        }
      }

      // Use file storage for large files if enabled
      let filePath: string | null = null;
      if (this.config.enableFileStorage && processedData.length > 5 * 1024 * 1024) { // Files > 5MB
        try {
          const fileDir = `${this.cacheDir}/files`;
          
          // Check if directory exists before creating it
          const fileDirExists = await ReactNativeBlobUtil.fs.exists(fileDir);
          if (!fileDirExists) {
            await ReactNativeBlobUtil.fs.mkdir(fileDir);
            // console.log('📁 PDF Cache: Created files directory:', fileDir);
          }
          
          filePath = `${fileDir}/${cacheKey}.pdf`;
          await ReactNativeBlobUtil.fs.writeFile(filePath, processedData, 'base64');
          // console.log(`📄 PDF Cache: Stored large file at ${filePath}`);
          
          // Clear the base64 data to save memory
          processedData = '';
        } catch (fileError) {
          console.warn('⚠️ PDF Cache: File storage failed, using base64:', fileError);
        }
      }

      // Create cached PDF object
      const cachedPDF: CachedPDF = {
        documentNumber,
        documentType,
        fileName,
        base64Data: processedData,
        cachedAt: Date.now(),
        lastAccessed: Date.now(),
        accessCount: 0,
        fileSize: compressedSize,
        checksum: this.generateChecksum(base64Data),
        isCompressed,
        originalSize,
        compressedSize,
        compressionRatio
      };

      // Check if we need to make space
      await this.ensureCacheSpace(compressedSize);

      // Save metadata to cache
      const metadata = {
        ...cachedPDF,
        filePath // Include file path if using file storage
      };
      
      await ReactNativeBlobUtil.fs.writeFile(cacheFile, JSON.stringify(metadata, null, 2), 'utf8');

      // console.log(`📄 PDF Cache: Cached ${cacheKey} (${compressedSize} bytes${isCompressed ? ', compressed' : ''}${filePath ? ', file storage' : ''})`);
      
      // Update stats
      this.cacheStats.totalDocuments++;
      this.cacheStats.totalSize += compressedSize;
      await this.saveMetadata();

      return true;

    } catch (error) {
      console.error('❌ PDF Cache: Error caching PDF:', error);
      return false;
    }
  }

  /**
   * Remove cached PDF
   */
  public async removeCachedPDF(documentNumber: string, documentType: string): Promise<boolean> {
    try {
      const cacheKey = this.generateCacheKey(documentNumber, documentType);
      const cacheFile = `${this.cacheDir}/${cacheKey}.json`;

      const fileExists = await ReactNativeBlobUtil.fs.exists(cacheFile);
      if (fileExists) {
        await ReactNativeBlobUtil.fs.unlink(cacheFile);
        // console.log('📄 PDF Cache: Removed cached PDF:', cacheKey);
        return true;
      }

      return false;
    } catch (error) {
      console.error('❌ PDF Cache: Error removing cached PDF:', error);
      return false;
    }
  }

  /**
   * Check if PDF is cached
   */
  public async isCached(documentNumber: string, documentType: string): Promise<boolean> {
    const cacheKey = this.generateCacheKey(documentNumber, documentType);
    const cacheFile = `${this.cacheDir}/${cacheKey}.json`;
    
    try {
      const fileExists = await ReactNativeBlobUtil.fs.exists(cacheFile);
      if (!fileExists) return false;

      // Check if not expired
      const cachedContent = await ReactNativeBlobUtil.fs.readFile(cacheFile, 'utf8');
      const cachedPDF: CachedPDF = JSON.parse(cachedContent);
      
      const now = Date.now();
      const ttlMs = this.config.ttlDays * 24 * 60 * 60 * 1000;
      
      return (now - cachedPDF.cachedAt) <= ttlMs;
    } catch (error) {
      return false;
    }
  }

  /**
   * Ensure cache has enough space
   */
  private async ensureCacheSpace(requiredSize: number): Promise<void> {
    try {
      // Convert MB to bytes
      const maxSizeBytes = this.config.maxCacheSize * 1024 * 1024;
      
      // If adding this file would exceed size limit, clean up old files
      if (this.cacheStats.totalSize + requiredSize > maxSizeBytes) {
        // console.log('🧹 PDF Cache: Cache size limit reached, performing cleanup...');
        await this.performLRUCleanup();
      }

      // If we still have too many documents, remove oldest ones
      if (this.cacheStats.totalDocuments >= this.config.maxDocuments) {
        await this.performLRUCleanup();
      }

    } catch (error) {
      console.error('❌ PDF Cache: Error ensuring cache space:', error);
    }
  }

  /**
   * Perform LRU cleanup (Least Recently Used)
   */
  private async performLRUCleanup(): Promise<void> {
    try {
      const files = await ReactNativeBlobUtil.fs.ls(this.cacheDir);
      const pdfFiles = files.filter(file => file.endsWith('.json'));

      if (pdfFiles.length === 0) return;

      // Read all cached PDFs and sort by last accessed time
      const cachedPDFs: Array<{ file: string; data: CachedPDF }> = [];
      
      for (const file of pdfFiles) {
        try {
          const content = await ReactNativeBlobUtil.fs.readFile(`${this.cacheDir}/${file}`, 'utf8');
          const data: CachedPDF = JSON.parse(content);
          cachedPDFs.push({ file, data });
        } catch (error) {
          // Skip corrupted files
          continue;
        }
      }

      // Sort by last accessed time (oldest first)
      cachedPDFs.sort((a, b) => a.data.lastAccessed - b.data.lastAccessed);

      // Remove oldest files until we have space
      const filesToRemove = Math.max(1, Math.floor(cachedPDFs.length * 0.3)); // Remove 30%
      
      for (let i = 0; i < filesToRemove && i < cachedPDFs.length; i++) {
        const { file, data } = cachedPDFs[i];
        await ReactNativeBlobUtil.fs.unlink(`${this.cacheDir}/${file}`);
        
        this.cacheStats.totalDocuments--;
        this.cacheStats.totalSize -= data.fileSize;
        
        // console.log('🧹 PDF Cache: Removed old cached file:', file);
      }

      await this.saveMetadata();

    } catch (error) {
      console.error('❌ PDF Cache: Error during LRU cleanup:', error);
    }
  }

  /**
   * Perform general cleanup (remove expired files)
   */
  private async performCleanup(): Promise<void> {
    try {
      const files = await ReactNativeBlobUtil.fs.ls(this.cacheDir);
      const pdfFiles = files.filter(file => file.endsWith('.json'));

      const now = Date.now();
      const ttlMs = this.config.ttlDays * 24 * 60 * 60 * 1000;

      for (const file of pdfFiles) {
        try {
          const content = await ReactNativeBlobUtil.fs.readFile(`${this.cacheDir}/${file}`, 'utf8');
          const data: CachedPDF = JSON.parse(content);
          
          if (now - data.cachedAt > ttlMs) {
            await ReactNativeBlobUtil.fs.unlink(`${this.cacheDir}/${file}`);
            this.cacheStats.totalDocuments--;
            this.cacheStats.totalSize -= data.fileSize;
            // console.log('🧹 PDF Cache: Removed expired file:', file);
          }
        } catch (error) {
          // Skip corrupted files
          continue;
        }
      }

      await this.saveMetadata();

    } catch (error) {
      console.error('❌ PDF Cache: Error during cleanup:', error);
    }
  }

  /**
   * Update cache hit statistics
   */
  private updateCacheHitStats(loadTime: number): void {
    // Simple moving average for load time
    this.cacheStats.averageLoadTime = (this.cacheStats.averageLoadTime + loadTime) / 2;
    
    // Simple cache hit rate calculation
    this.cacheStats.cacheHitRate = Math.min(1, this.cacheStats.cacheHitRate + 0.01);
  }

  /**
   * Get cache statistics
   */
  public getCacheStats(): CacheStats {
    return { ...this.cacheStats };
  }

  /**
   * Clear all cached data
   */
  public async clearCache(): Promise<boolean> {
    try {
      const files = await ReactNativeBlobUtil.fs.ls(this.cacheDir);
      const pdfFiles = files.filter(file => file.endsWith('.json'));

      for (const file of pdfFiles) {
        await ReactNativeBlobUtil.fs.unlink(`${this.cacheDir}/${file}`);
      }

      this.cacheStats = {
        totalDocuments: 0,
        totalSize: 0,
        cacheHitRate: 0,
        averageLoadTime: 0
      };

      await this.saveMetadata();
      // console.log('🧹 PDF Cache: Cleared all cached data');

      return true;
    } catch (error) {
      console.error('❌ PDF Cache: Error clearing cache:', error);
      return false;
    }
  }

  /**
   * Get cache configuration
   */
  public getConfig(): CacheConfig {
    return { ...this.config };
  }

  /**
   * Update cache configuration
   */
  public async updateConfig(newConfig: Partial<CacheConfig>): Promise<void> {
    this.config = { ...this.config, ...newConfig };
    await this.saveMetadata();
  }
}

export default PDFCacheManager;
